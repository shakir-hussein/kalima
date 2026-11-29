// Writes the GitHub Pages data URL into www/config.js (used by CI builds)
const fs = require('fs');
const url = (process.env.UPDATE_URL || '').toLowerCase();
const f = 'www/config.js';
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/updateUrl:\s*"[^"]*"/, `updateUrl: "${url}"`));
console.log('updateUrl =', url);
