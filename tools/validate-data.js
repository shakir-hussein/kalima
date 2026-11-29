// يتحقق من صحة ملفات الكلمات ويرفع رقم الإصدار للحزم التي تغيّرت
// Validates data packs and bumps the version of any pack whose content changed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', 'www', 'data');
const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const hashFile = path.join(__dirname, '.hashes.json');
const hashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
let ok = true;
for (const p of man.packs) {
  const raw = fs.readFileSync(path.join(dir, p.file), 'utf8');
  let data; try { data = JSON.parse(raw); } catch (e) { console.error('❌ JSON error in', p.file, e.message); ok = false; continue; }
  const items = Array.isArray(data) ? data : data.items;
  if (!Array.isArray(items)) { console.error('❌ no items in', p.file); ok = false; continue; }
  if (items[0] && 'w' in items[0]) {
    const bad = items.filter(x => !x.w || !x.m || !x.t);
    if (bad.length) { console.error('❌', p.file, 'entries missing w/m/t:', bad.slice(0, 5)); ok = false; }
  }
  p.count = items.length;
  const h = crypto.createHash('sha1').update(raw).digest('hex');
  if (hashes[p.id] && hashes[p.id] !== h) { p.version++; console.log('⬆️ ', p.id, '→ v' + p.version); }
  hashes[p.id] = h;
  console.log('✓', p.id, p.count, 'items, v' + p.version);
}
man.updated = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(man, null, 1));
fs.writeFileSync(hashFile, JSON.stringify(hashes, null, 1));
process.exit(ok ? 0 : 1);
