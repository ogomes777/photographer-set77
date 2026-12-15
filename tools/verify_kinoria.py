"""Verify captured bytes and complete frame-table coverage without a GPU."""
import hashlib,json,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]/'lab/kinoria'
m=json.loads((ROOT/'capture-manifest.json').read_text())
errors=[]
for r in m['resources']:
 p=ROOT/('index.html' if r['path']=='/' else r['path'].lstrip('/'))
 if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=r['sha256']:errors.append(str(p))
tables=[]
for p in [*ROOT.rglob('frames.json'), *ROOT.rglob('matte.json')]:
 d=json.loads(p.read_text());expected=[]
 for f in d.get('frames',[]):
  if isinstance(f,str):expected.append(f+'.webp')
  elif isinstance(f,dict):
   expected += [v for v in f.values() if isinstance(v,str) and v.endswith('.webp')]
   if isinstance(f.get('n'),str):expected.append(f['n']+'.webp')
 missing=[f for f in expected if not (p.parent/f).is_file()]
 tables.append({'table':str(p.relative_to(ROOT)),'expected':len(expected),'missing':missing})
report={'captured_resources':len(m['resources']),'captured_bytes':sum(r['bytes'] for r in m['resources']),'hash_errors':errors,'frame_tables':tables,'unresolved_candidates':len(m['failures']),'visual_parity':'Preview opening, SHOT film selection and desktop/mobile Details rendered in browser. Full shooting/development cycle remains unverified.'}
(ROOT/'verification.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
raise SystemExit(bool(errors or any(t['missing'] for t in tables)))
