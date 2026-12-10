// Joins mockup-src/* into a single shareable mockup.html
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'mockup-src');
const files = fs.readdirSync(dir).filter(f => /^\d/.test(f)).sort();
const out = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
fs.writeFileSync(path.join(__dirname, 'mockup.html'), out);
fs.writeFileSync(path.join(__dirname, 'index.html'), out); // GitHub Pages entry point
console.log('mockup.html + index.html built from', files.length, 'parts,', out.length, 'chars');
