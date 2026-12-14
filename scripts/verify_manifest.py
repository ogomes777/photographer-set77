#!/usr/bin/env python3
from pathlib import Path
import hashlib,json,sys
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'MANIFEST.json').read_text(encoding='utf-8'))
errors=[]
for entry in manifest['files']:
 p=root/entry['path']
 if not p.is_file(): errors.append('MISSING '+entry['path']);continue
 with p.open('rb') as f: sha=hashlib.file_digest(f,'sha256').hexdigest()
 if p.stat().st_size!=entry['bytes'] or sha!=entry['sha256']: errors.append('MISMATCH '+entry['path'])
print('\n'.join(errors) if errors else f"OK: {len(manifest['files'])} arquivos, hashes conferidos")
sys.exit(bool(errors))
