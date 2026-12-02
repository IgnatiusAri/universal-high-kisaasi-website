// Copies SITE_URL and SCHOOL_EMAIL from js/config.js into the files
// that search engines and link previews read without running
// JavaScript: the HTML <head> tags, the structured data, the form
// fallback action, sitemap.xml, robots.txt and admin/config.yml.
//
// Usage (from the project folder, Node.js 18 or newer):
//     node scripts/apply-config.mjs
//
// Safe to run again after any change: it finds the values currently
// in the files (placeholders or an older address) and replaces them.

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");

const config = read("js/config.js");
const setting = (name) => {
  const match = config.match(new RegExp(`const ${name} = "([^"]*)"`));
  if (!match) throw new Error(`${name} not found in js/config.js`);
  return match[1];
};

const siteUrl = setting("SITE_URL").replace(/\/+$/, "");
const email = setting("SCHOOL_EMAIL");

if (!/^https:\/\/[^\s"]+$/.test(siteUrl)) {
  throw new Error(`SITE_URL must look like https://example.org or https://user.github.io/repo (got "${siteUrl}")`);
}

// Current values, read from the home page
const index = read("index.html");
const currentUrl = index.match(/<link rel="canonical" href="(https:\/\/[^"]+?)\/?"/)?.[1];
const currentEmail = index.match(/"email": "([^"]+)"/)?.[1];
if (!currentUrl || !currentEmail) throw new Error("Could not find the current URL or email in index.html");

const files = [
  "index.html", "about.html", "services.html", "gallery.html", "contact.html",
  "sitemap.xml", "robots.txt", "admin/config.yml"
];

let changed = 0;
for (const file of files) {
  const before = read(file);
  const after = before.split(currentUrl).join(siteUrl).split(currentEmail).join(email);
  if (after !== before) {
    writeFileSync(join(root, file), after);
    changed++;
    console.log(`updated  ${file}`);
  }
}

console.log(changed ? `\nDone: ${changed} file(s) updated.` : "Nothing to change.");
if (/REPLACE_WITH/.test(siteUrl + email)) {
  console.log("Note: js/config.js still contains REPLACE_WITH placeholders.");
}
