const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const root = __dirname;

(async () => {
  let html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
  const ids = [...new Set([...html.matchAll(/\{\{IMG:([^}]+)\}\}/g)].map(m => m[1]))];
  const images = {};
  for (const id of ids) {
    const source = path.join(root, 'assets', `${id}.jpg`);
    const data = await sharp(source).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    images[id] = { bytes: data.length, source };
    html = html.replaceAll(`{{IMG:${id}}}`, `data:image/jpeg;base64,${data.toString('base64')}`);
  }
  fs.writeFileSync(path.join(root, 'index.html'), html);
  await sharp(path.join(root, 'assets/post15-photo456239068.jpg')).rotate().resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 84 }).toFile(path.join(root, 'og.jpg'));
  const result = { builtAt: new Date().toISOString(), htmlBytes: Buffer.byteLength(html), images, unresolvedTokens: html.includes('{{IMG:') };
  fs.writeFileSync(path.join(root, 'build-result.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ htmlBytes: result.htmlBytes, images: ids.length, unresolvedTokens: result.unresolvedTokens }, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
