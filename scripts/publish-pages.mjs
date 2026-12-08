// Copies the single-file build to docs/index.html so GitHub Pages (branch master, folder /docs) serves the live mockup.
// Media (the hero video and photos) stays as separate files next to it, so the page itself stays small.
import { copyFileSync, cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
copyFileSync("dist/index.html", "docs/index.html");
if (existsSync("docs/media")) rmSync("docs/media", { recursive: true });
if (existsSync("dist/media")) cpSync("dist/media", "docs/media", { recursive: true });
writeFileSync("docs/.nojekyll", ""); // serve files as-is, no Jekyll processing
console.log("Published dist/index.html and media to docs/");
