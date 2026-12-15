import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
const source = new URL('../lab/kinoria/', import.meta.url);
const output = new URL('../dist/', import.meta.url);
if (!existsSync(new URL('capture-manifest.json', source))) throw new Error('Capture manifest missing. Run capture first.');
const manifest = JSON.parse(readFileSync(new URL('capture-manifest.json', source), 'utf8'));
if (!manifest.resources.length) throw new Error('Empty capture');
rmSync(output, { recursive: true, force: true }); mkdirSync(output);
cpSync(source, output, { recursive: true });
console.log(`Built captured Kinoria client with ${manifest.resources.length} resources. See capture-manifest.json for scope and gaps.`);

execFileSync("python3", [new URL("../brand/apply_brand.py", import.meta.url).pathname], {stdio:"inherit"});
