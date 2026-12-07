// Copies the single-file build to docs/index.html so GitHub Pages (branch master, folder /docs) serves the live mockup.
import { copyFileSync, writeFileSync } from "node:fs";
copyFileSync("dist/index.html", "docs/index.html");
writeFileSync("docs/.nojekyll", ""); // serve files as-is, no Jekyll processing
console.log("Published dist/index.html to docs/index.html");
