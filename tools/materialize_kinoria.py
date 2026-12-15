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
