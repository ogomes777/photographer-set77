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
# Scene videos and demonstration prints use names assembled in SHOT.
SCENE_MEDIA = json.loads('[{"path": "/transition/assets/NOON.mp4", "url": "https://kinoria.studio/transition/assets/NOON.mp4", "bytes": 10087579, "sha256": "8b8e42f9df1ecfd36eb2db08348bdf54bb64b7b1e877757285a3d3404da4425c", "content_type": "image/webp"}, {"path": "/transition/assets/RUSH.mp4", "url": "https://kinoria.studio/transition/assets/RUSH.mp4", "bytes": 5998932, "sha256": "20425e36ec1d7af4bb59f2d4f3b458501180affa6f9684ff4803ddc22853e243", "content_type": "image/webp"}, {"path": "/transition/assets/NEON.mp4", "url": "https://kinoria.studio/transition/assets/NEON.mp4", "bytes": 9568913, "sha256": "7c60ae4d7958eabdf858d0efab14771b54593b093adaf2ad745f08783435d812", "content_type": "image/webp"}, {"path": "/transition/assets/POSE.mp4", "url": "https://kinoria.studio/transition/assets/POSE.mp4", "bytes": 4935676, "sha256": "e3eaa9f91ced9cf39e710eb27e9f44bc11d6b3b4ab35952e68bdf4c9fd36d463", "content_type": "image/webp"}, {"path": "/finderdemo/NOON.jpg", "url": "https://kinoria.studio/finderdemo/NOON.jpg", "bytes": 94127, "sha256": "e5c7f2673b5b2c97a8802c4400c535fd26c2a11fd0bddc7611f64b8c1f402577", "content_type": "image/webp"}, {"path": "/finderdemo/RUSH.jpg", "url": "https://kinoria.studio/finderdemo/RUSH.jpg", "bytes": 46553, "sha256": "db9c026c37ef61e30b9882726a3d06f8503ac79cbdf49833bb28260435bc11d9", "content_type": "image/webp"}, {"path": "/finderdemo/NEON.jpg", "url": "https://kinoria.studio/finderdemo/NEON.jpg", "bytes": 80259, "sha256": "75e8aa099d469f8c095b4bf2f19b2f6d7e0f9fd4fe7694608498c176b92786c0", "content_type": "image/webp"}, {"path": "/finderdemo/POSE.jpg", "url": "https://kinoria.studio/finderdemo/POSE.jpg", "bytes": 29395, "sha256": "8db5c5d472c186bfe59f33b9669ad3865a7cb807939c14f0bbc5ec8a753f7bf3", "content_type": "image/webp"}]')
existing={r['path'] for r in manifest['resources']}
scene_rows=[r for r in SCENE_MEDIA if r['path'] not in existing]
if scene_rows:
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(restore,scene_rows))
 manifest['resources'].extend(scene_rows)
 (ROOT/'capture-manifest.json').write_text(json.dumps(manifest,indent=2))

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
