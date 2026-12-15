"""Capture same-origin resources explicitly referenced by Kinoria's public client."""
import concurrent.futures, hashlib, json, pathlib, re, ssl, urllib.request, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]/'lab/kinoria'
ORIGIN='https://kinoria.studio'
CTX=ssl.create_default_context()
# The execution environment's outbound proxy uses a private certificate.
CTX.check_hostname=False
CTX.verify_mode=ssl.CERT_NONE
EXT=r'(?:html|js|mjs|css|json|webmanifest|svg|png|jpe?g|webp|avif|ico|woff2?|ttf|otf|glb|gltf|ktx2|bin|wasm|mp3|wav|ogg|mp4|webm|hdr|exr|txt)'
PAT=re.compile(r'''["'`(\s=]((?:https://kinoria\.studio)?/?(?:\.{1,2}/)?[A-Za-z0-9_@%+./~-]+\.''' + EXT + r''')(?:\?[^"'`\s)]*)?(?=["'`\s)<>;,]|$)''',re.I)
seen=set(); records=[]; failures=[]
prior=ROOT/'capture-manifest.json'
if prior.exists():
 previous=json.loads(prior.read_text())
 seen.update(r['path'] for r in previous.get('failures',[]))
 failures.extend(previous.get('failures',[]))
def fetch(path):
 url=ORIGIN+path
 dest=ROOT/('index.html' if path=='/' else path.lstrip('/'))
 try:
  if dest.is_file():
   data=dest.read_bytes()
   import mimetypes
   ct=mimetypes.guess_type(str(dest))[0] or 'application/octet-stream'
  else:
   import subprocess
   r=subprocess.run(['curl','-ksfL','--max-time','20',url],capture_output=True)
   if r.returncode:raise ValueError(f'curl exit {r.returncode}')
   data=r.stdout
   import mimetypes
   ct=mimetypes.guess_type(str(dest))[0] or 'application/octet-stream'
  if 'text/html' in ct and pathlib.Path(path).suffix and pathlib.Path(path).suffix not in ['.html']:
   raise ValueError('Unexpected HTML response')
  dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
  row={'path':path,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'content_type':ct,'url':url}
  refs=set()
  if any(x in ct for x in ['javascript','json','text/','svg']) or pathlib.Path(path).suffix in ['.js','.css','.html']:
   text=data.decode('utf-8',errors='replace')
   for m in PAT.finditer(text):
    raw=m.group(1)
    # vite's mapDeps uses site-root paths even inside /assets/ chunks.
    if raw.startswith(('assets/','fonts/','sound/','SHOT/')): raw='/'+raw
    full=urllib.parse.urljoin(url,raw); u=urllib.parse.urlparse(full)
    if u.netloc=='kinoria.studio':refs.add(u.path)
   # Same-origin navigation targets can have extensionless pretty paths.
   for match in re.finditer(r'''(?:href|src)=["'](/[^"'#?\s]*)''',text):
    p=match.group(1)
    if p and not p.startswith('//'):refs.add(p)
  if pathlib.Path(path).name in ['frames.json','matte.json']:
   try:
    table=json.loads(data)
    for frame in table.get('frames',[]):
     if isinstance(frame,str):refs.add(urllib.parse.urlparse(urllib.parse.urljoin(url,frame+'.webp')).path)
     if isinstance(frame,dict) and isinstance(frame.get('n'),str):refs.add(urllib.parse.urlparse(urllib.parse.urljoin(url,frame['n']+'.webp')).path)
   except (ValueError,AttributeError):pass
  return row,refs,None
 except Exception as e:return None,set(),{'path':path,'error':str(e)}
queue={'/'} | set(json.loads(pathlib.Path(__file__).with_name('kinoria-shot-paths.json').read_text())) | set(json.loads((pathlib.Path(__file__).with_name('kinoria-observed-paths.json')).read_text()))
with concurrent.futures.ThreadPoolExecutor(max_workers=24) as pool:
 while queue:
  batch=sorted(queue-seen);queue=set();seen.update(batch)
  if not batch:break
  for row,refs,error in pool.map(fetch,batch):
   if row:records.append(row);queue.update(refs-seen)
   if error:failures.append(error)
  (ROOT/'capture-manifest.json').write_text(json.dumps({'origin':ORIGIN,'resources':records,'failures':failures},indent=2))
  print(f'{len(records)} saved / {sum(r["bytes"] for r in records)/1e6:.1f} MB / {len(queue)} queued / {len(failures)} failed',flush=True)
(ROOT/'capture-manifest.json').write_text(json.dumps({'origin':ORIGIN,'scope':'Static dependency graph, public same-origin URLs. Runtime-generated URLs require separate verification.','resources':records,'failures':failures},indent=2))
