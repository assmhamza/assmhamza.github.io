// Versioned asset filenames for GitHub Pages.
// The CDN ignores query strings, so `app.css?v=X` is the same cached object as
// `app.css`. Every build writes new PATHS instead: app.<build>.css / app.<build>.js,
// and points index.html at them. Old paths stay in place for stale pages.
//
//   node build-assets.mjs f140        # copy current app.css/app.js to f140 names + rewrite index.html
import {readFileSync, writeFileSync} from 'node:fs';

const build = process.argv[2];
if (!build) { console.error('usage: node build-assets.mjs <build-id>  e.g. f140'); process.exit(1); }

const css = readFileSync('app.css', 'utf8');
let js = readFileSync('app.js', 'utf8');
let html = readFileSync('index.html', 'utf8');

const cssName = `app.${build}.css`;
const jsName = `app.${build}.js`;

// keep BUILD constant in sync
js = js.replace(/BUILD\s*=\s*'[^']*'/, `BUILD='${build}'`);
writeFileSync(cssName, css);
writeFileSync(jsName, js);
writeFileSync('version.json', JSON.stringify({v: build}));

// point index.html at the versioned paths (handles both ?v= tokens and previous build names)
const before = html;
html = html
  .replace(/app(?:\.[A-Za-z0-9._-]+)?\.css(\?v=[A-Za-z0-9._-]+)?/g, cssName)
  .replace(/app(?:\.[A-Za-z0-9._-]+)?\.js(\?v=[A-Za-z0-9._-]+)?/g, jsName);
if (html === before) { console.error('index.html had no app.css/app.js reference'); process.exit(1); }

// critical frame CSS travels inside the HTML, so the fix and the document are one object
const PIN = '<style id="framepin">.appframe{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0!important;inset:0!important;transform:none!important;pointer-events:none}</style>';
html = html.replace(/<style id="framepin">[\s\S]*?<\/style>/, '');
const link = html.match(/<link[^>]*app\.[A-Za-z0-9._-]+\.css[^>]*>/);
if (!link) { console.error('no stylesheet link found'); process.exit(1); }
html = html.slice(0, link.index + link[0].length) + PIN + html.slice(link.index + link[0].length);
writeFileSync('index.html', html);

console.log(`wrote ${cssName} (${css.length}B), ${jsName} (${js.length}B), version.json ${build}`);
