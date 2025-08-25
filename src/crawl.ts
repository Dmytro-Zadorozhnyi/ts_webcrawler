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

export async function getHTML(url: string): Promise<void>{
    try {
        const response = await fetch(url);
        if(!response.ok){
            console.log(`Error: ${response.status} ${response.statusText} on ${url}`);
            return;
        }
        if (!response.headers.get('content-type')?.includes('text/html')){
            console.log(`${url} is not HTML`);
            return;
        }
        const htmlBody = await response.text();
        console.log(htmlBody);
    } catch (error) {
        console.error(`Error fetching ${url}: ${error}`);
        return;
    }
}