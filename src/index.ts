import { argv } from "node:process";
import { normalizeURL, crawlSiteAsync, printReport } from "./crawl";
async function main(){
    if(argv.length < 3){
        console.log("No website provided");
        process.exit(1);
    }
    if(argv.length > 3){
        console.log("Too many command line arguments");
        process.exit(1);
    }
    const inputURL = argv[2];
    if(!inputURL){
        console.log("No URL provided");
        process.exit(1);
    }
    const normalizedURL = normalizeURL(inputURL);
    console.log(`Starting crawl of ${normalizedURL}...`);
    const pages = await crawlSiteAsync(inputURL, 10);
    printReport(pages, inputURL);
}

main();