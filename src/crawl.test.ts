import { normalizeURL, getURLsFromHTML } from "./crawl";
import { test, expect } from "vitest";

test("normalizeURL https", () => {
    const input = "https://blog.boot.dev/path";
    const actual = normalizeURL(input);
    const expected = "blog.boot.dev/path";
    expect(actual).toEqual(expected);
});

test("normalizeURL http", () => {
    const input = "http://blog.boot.dev/path";
    const actual = normalizeURL(input);
    const expected = "blog.boot.dev/path";
    expect(actual).toEqual(expected);
});

test("normalizeURL trailing slash", () => {
    const input = "https://blog.boot.dev/path/";
    const actual = normalizeURL(input);
    const expected = "blog.boot.dev/path";
    expect(actual).toEqual(expected);
});

test("getURLsFromHTML", () => {
    const inputHTML = `
    <html>
    <body>
    <a href="https://blog.boot.dev/path">
    <a href="https://blog.boot.dev/path2">
    </body>
    </html>
    `;
    const inputBaseURL = "https://blog.boot.dev";
    const actual = getURLsFromHTML(inputHTML, inputBaseURL);
    const expected = ["https://blog.boot.dev/path", "https://blog.boot.dev/path2"];
    expect(actual).toEqual(expected);
});

test("getURLsFromHTML relative", () => {
    const inputHTML = `
    <html>
    <body>
    <a href="/path">
    </body>
    </html>
    `;
    const inputBaseURL = "https://blog.boot.dev";
    const actual = getURLsFromHTML(inputHTML, inputBaseURL);
    const expected = ["https://blog.boot.dev/path"];
    expect(actual).toEqual(expected);
});

test("getURLsFromHTML combined", () => {
    const inputHTML = `
    <html>
    <body>
    <a href="/path">
    <a href="https://blog.boot.dev/path2">
    </body>
    </html>
    `;
    const inputBaseURL = "https://blog.boot.dev";
    const actual = getURLsFromHTML(inputHTML, inputBaseURL);
    const expected = ["https://blog.boot.dev/path", "https://blog.boot.dev/path2"];
    expect(actual).toEqual(expected);
});