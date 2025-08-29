import { parse } from 'node:url';
import { JSDOM } from 'jsdom'
import pLimit, { LimitFunction } from 'p-limit';

class ConcurrentCrawler {
    private limit: LimitFunction;
    private pages: Record<string, number>;
    private baseURL: string;
    private currentURL: string;

    constructor(baseURL: string, maxConcurrentRequests: number = 10){
        this.limit = pLimit(maxConcurrentRequests);
        this.pages = {};
        this.baseURL = baseURL;
        this.currentURL = baseURL;
    }

    private addPageVisit(normalizedUrl: string): boolean{
        if (this.pages[normalizedUrl] > 0){
            this.pages[normalizedUrl]++;
            return true;
        }
        this.pages[normalizedUrl] = 1;
        return false;
    }

    private async getHTML(url: string): Promise<string>{
        return await this.limit(async () => {
            try {
                const response = await fetch(url);
                if(!response.ok){
                    console.log(`Error: ${response.status} ${response.statusText} on ${url}`);
                    return '';
                }
                if (!response.headers.get('content-type')?.includes('text/html')){
                    console.log(`${url} is not HTML`);
                    return '';
                }
                const htmlBody = await response.text();
                return htmlBody;
            } catch (error) {
                console.error(`Error fetching ${url}: ${error}`);
                return '';
            }
        });
    }

    private async crawlPage(currentURL: string): Promise<void>{
        const baseURLObj = new URL(this.baseURL);
        const currentURLObj = new URL(currentURL);
        if(baseURLObj.hostname !== currentURLObj.hostname){
            return;
        }
        const normalizedCurrentURL = normalizeURL(currentURL);
        const isVisited = this.addPageVisit(normalizedCurrentURL);
        if(isVisited){
            return;
        }

        console.log(`Crawling ${currentURL}`);
        
        try {
            const htmlBody = await this.getHTML(currentURL);
            const nextURLs = getURLsFromHTML(htmlBody, this.baseURL);
            let nextURLsPromises = [];
            for(const nextURL of nextURLs){
                nextURLsPromises.push(this.crawlPage(nextURL));
            }
            await Promise.all(nextURLsPromises);

        } catch (error) {
            console.error(`Error fetching ${currentURL}: ${error}`);
        }

        return;
    }

    public async crawl(): Promise<Record<string, number>>{
        await this.crawlPage(this.baseURL);
        return this.pages;
    }
}

export function normalizeURL(urlString: string): string{
    const url = parse(urlString);
    let hostPath = `${url.hostname}${url.pathname}`;
    if(hostPath.length > 0 && hostPath.slice(-1) === '/'){
        hostPath = hostPath.slice(0, -1);
    }
    return hostPath;
}

export function getURLsFromHTML(htmlBody: string, baseURL: string): string[]{
    const urls: string[] = [];
    const dom = new JSDOM(htmlBody);
    const aElements = dom.window.document.querySelectorAll('a');
    for(const aElement of aElements){
        if(aElement.href.slice(0, 1) === '/'){
            let urlObj = new URL(baseURL);
            urlObj.pathname = aElement.href;
            urls.push(urlObj.toString());
        } else {
            let urlObj = new URL(aElement.href);
            urls.push(urlObj.toString());
        }
    }
    return urls;
}

export async function getHTML(url: string): Promise<string> {
    try {
        const response = await fetch(url);
        if(!response.ok){
            console.log(`Error: ${response.status} ${response.statusText} on ${url}`);
            return '';
        }
        if (!response.headers.get('content-type')?.includes('text/html')){
            console.log(`${url} is not HTML`);
            return '';
        }
        const htmlBody = await response.text();
        return htmlBody;
    } catch (error) {
        console.error(`Error fetching ${url}: ${error}`);
        return '';
    }
}

export async function crawlPage(baseURL: string, currentURL: string, pages: Record<string, number> = {}): Promise<Record<string, number>>{
    const baseURLObj = new URL(baseURL);
    const currentURLObj = new URL(currentURL);
    if(baseURLObj.hostname !== currentURLObj.hostname){
        return pages;
    }
    const normalizedCurrentURL = normalizeURL(currentURL);
    if(pages[normalizedCurrentURL] > 0){
        pages[normalizedCurrentURL]++;
        return pages;
    } 
    pages[normalizedCurrentURL] = 1;

    console.log(`Crawling ${currentURL}`);
    
    try {
        const htmlBody = await getHTML(currentURL);
        const nextURLs = getURLsFromHTML(htmlBody, baseURL);
        for(const nextURL of nextURLs){
            pages = await crawlPage(baseURL, nextURL, pages);
        }
    } catch (error) {
        console.error(`Error fetching ${currentURL}: ${error}`);
    }

    return pages;
}

export async function crawlSiteAsync(baseURL: string, maxConcurrentRequests: number = 10): Promise<Record<string, number>>{
    const crawler = new ConcurrentCrawler(baseURL, maxConcurrentRequests);
    return await crawler.crawl();
}

export function printReport(pages: Record<string, number>, baseURL: string): void{
    console.log('==========');
    console.log(`REPORT for ${baseURL}`);
    console.log('==========');
    const sortedPages = Object.entries(pages).sort((a, b) => b[1] - a[1]);
    for(const [url, count] of sortedPages){
        console.log(`Found ${count} internal links to ${url}`);
    }
}