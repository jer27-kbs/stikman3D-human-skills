import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const id = process.argv[2] ?? '';
if (!/^[a-z0-9][a-z0-9_-]*$/i.test(id)) throw Error('usage: npm run develop <episode-id>');
const path = 'production/' + id + '.md';
mkdirSync('production',{recursive:true});
try {
  writeFileSync(path,readFileSync(new URL('../production.md',import.meta.url),'utf8').replaceAll('<id>',id),{flag:'wx'});
  console.log('Started ' + path);
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
  console.log('Resume ' + path + ' (kept intact)');
}
