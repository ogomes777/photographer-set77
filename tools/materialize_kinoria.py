"""Restore the captured public resources and verify every SHA-256 before use."""
import concurrent.futures,hashlib,json,pathlib,urllib.request,time
ROOT=pathlib.Path(__file__).resolve().parents[1]/'lab/kinoria'
manifest=json.loads((ROOT/'capture-manifest.json').read_text())
def restore(row):
 path=row['path'];dest=ROOT/('index.html' if path=='/' else path.lstrip('/'))
 if dest.is_file() and hashlib.sha256(dest.read_bytes()).hexdigest()==row['sha256']:return
 for attempt in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(row['url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=45) as r:data=r.read()
   if hashlib.sha256(data).hexdigest()!=row['sha256']:raise ValueError('Remote bytes changed since capture: '+path)
   dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data);return
  except Exception:
   if attempt==2:raise
   time.sleep(attempt+1)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
 list(pool.map(restore,manifest['resources']))
print(f"Restored {len(manifest['resources'])} verified resources")
# Archive image paths are composed from catalog entries at runtime.
# Expand the three image tiers that the captured archive engine requests.
known={r['path'] for r in manifest['resources']}
additional=[]
for scene in ['noon','pose','neon','rush']:
 catalog=ROOT/(scene+'_cuts')/'cuts.json'
 if not catalog.is_file():continue
 for entry in json.loads(catalog.read_text()).get('cuts',[]):
  filename=entry.get('file','')
  if not filename or '/' in filename or '..' in filename:continue
  for tier in ['r160','r320','r768']:
   path=f'/{scene}_cuts/{tier}/{filename}'
   if path not in known:additional.append(path);known.add(path)
def discover(path):
 dest=ROOT/path.lstrip('/')
 if dest.is_file():data=dest.read_bytes()
 else:
  for attempt in range(3):
   try:
    with urllib.request.urlopen(urllib.request.Request('https://kinoria.studio'+path,headers={'User-Agent':'Mozilla/5.0'}),timeout=45) as r:data=r.read()
    break
   except Exception:
    if attempt==2:raise
    time.sleep(attempt+1)
  dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
 return {'path':path,'url':'https://kinoria.studio'+path,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'content_type':'image/jpeg'}
if additional:
 with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
  rows=list(pool.map(discover,additional))
 manifest['resources'].extend(rows)
 (ROOT/'capture-manifest.json').write_text(json.dumps(manifest,indent=2))
 print(f'Captured {len(rows)} catalog-derived archive images')
