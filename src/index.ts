import { argv } from "node:process";
import { normalizeURL, crawlPage } from "./crawl";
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
    const pages = await crawlPage(inputURL, inputURL);
    console.log(pages);
}

main();