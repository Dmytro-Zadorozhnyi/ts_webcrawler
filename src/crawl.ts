import { parse } from 'node:url';
import { JSDOM } from 'jsdom'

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