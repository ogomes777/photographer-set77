"""Apply SET77 presentation to a build, keeping the verified source snapshot intact."""
from pathlib import Path
import base64,html,json,re,shutil,struct
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent/'dist'
COPY=json.loads((HERE/'copy.json').read_text())

CSSCOLORS={'#6EAB72':'#ED1838','#6eab72':'#ed1838','#5AD060':'#ed1838','#FFCDAC':'#ed1838','#E8E2D6':'#F5F5F5','#e8e2d6':'#f5f5f5','#CFC7BC':'#CCCCCC','#F2EDE4':'#F5F5F5','#CAC1AF':'#BBBBBB','#FFDFCD':'#FF0033','#CB9476':'#FF3355'}
count=0
for p in ROOT.rglob('*'):
 if p.suffix not in ['.js','.html','.css','.svg','.webmanifest']:continue
 s=p.read_text(errors='strict');old=s
 if p.suffix=='.js':
  def token(m):
   try:v=json.loads(m.group())
   except ValueError:return m.group()
   # Preserve asset paths, storage keys, exports and engine identifiers.
   new=COPY.get(v,v)
   if not re.search(r'(?:https?://|/assets/|/models/|/SHOT/|/FILM/|\.js(?:\?|$))',new):
    new=new.replace('KINORIA','SET77 LABS').replace('Kinoria','PHOTOGRAPHER 7')
   return json.dumps(new,ensure_ascii=False) if new!=v else m.group()
  s=re.sub(r'"(?:\\.|[^"\\])*"',token,s)
  for a,b in CSSCOLORS.items():s=s.replace(a,b)
  if p.name.startswith('flow_test-'):
   s=s.replace('col *= 1.0 - ma * uMarkAmt;', 'col = mix(col, vec3(1.0, 0.03, 0.16), ma * clamp(uMarkAmt * 0.85, 0.0, 1.0));')
  if 'sound' in p.name:
   s=s.replace('["pointerdown","keydown","touchend"]','["pointerdown","keydown","touchend","wheel"]')
  if p.parent.name=='assets' and p.parent.parent.name=='about':
   s=s.replace('>ABOUT<i','>SOBRE<i').replace('>KINORIA<i','>SET77 LABS<i')
   s=re.sub(r'i\("#footer \.f-rmid",`[^`]*`\)', 'i("#footer .f-rmid",`Luz real. Pessoas reais. Tempo real.`)',s)
   s=re.sub(r'i\("#footer \.fq-l",`[^`]*`\)', 'i("#footer .fq-l",`Cada imagem começa com um olhar. Fotografia autoral da SET77 LABS.`)',s)
   s=s.replace('bench_props_small_1k_webp.glb','bench_props_small_webp.glb')
   s=s.replace('Built to make every frame matter.','Luz real. Pessoas reais. Tempo real.').replace('ABOUT SET77 LABS','SOBRE SET77 LABS').replace('SELECT A PRINT','ESCOLHA UM QUADRO').replace('EST. 2026 / SEOUL / MECHANICAL CAMERA','SET77 LABS / PEDRO MASSON / FOTOGRAFIA AUTORAL')
  if p.name.startswith('heroui-'):s=s.replace('x.setAttribute("fill","#FFFFFF")','x.setAttribute("fill","#FF0033")')
 elif p.suffix=='.html':
  s=s.replace('<html lang="en">','<html lang="pt-BR" translate="no" class="notranslate">')
  s=re.sub(r'<title>[\s\S]*?</title>','<title>PHOTOGRAPHER 7 — Pedro Masson | SET77 LABS</title>',s,flags=re.I)
  s=re.sub(r'(<meta[^>]+(?:property|name)=["\x27](?:og:title|twitter:title)["\x27][^>]+content=)["\x27][^"\x27]*["\x27]',r'\1"PHOTOGRAPHER 7 — SET77 LABS"',s,flags=re.I)
  s=re.sub(r'(>\s*)KINORIA(\s*<)',r'\1PHOTOGRAPHER 7\2',s)
  s=s.replace('</head>','<link rel="stylesheet" href="/set77/theme.css"><script type="module" src="/set77/runtime.js"></script></head>')
  if '/set77/theme.css' not in s:
   s=re.sub(r'(<html[^>]*>)',r'\1<link rel="stylesheet" href="/set77/theme.css"><script type="module" src="/set77/runtime.js"></script>',s,count=1)
  # The embedded loader's canvas readout also contains a textual brand.
  s=s.replace('>KINORIA</text>','>PHOTOGRAPHER 7</text>')
 elif p.suffix=='.css':
  for a,b in CSSCOLORS.items():s=s.replace(a,b)
 if s!=old:p.write_text(s);count+=1
# Replace the seven detail descriptions while preserving image keys and module exports.
detail_keys=['lens','finder','shutter','lever','chamber','body','roll']
titles=['Tudo começa com a luz.','O instante não volta.','Um olhar. Infinitas histórias.','Cada história tem seu ritmo.','Fotografia que acontece.','Pedro Masson.','Vamos criar o próximo frame?']
bodies=['Antes de existir uma imagem, existe o caminho que a luz percorre. Vidro, diafragma, foco.','O enquadramento escolhe o que permanece. O resto acontece em uma fração de segundo.','Luz real, pessoas reais, tempo real. O resto é edição honesta.','Retratos, eventos, marcas e editorial. Um olhar para cada história.','Antes de disparar, Pedro olha. O resultado nasce de cada escolha.','Fotografia autoral. Pessoas, eventos e marcas, com luz controlada e presença discreta.','Conte o que você está imaginando. A próxima história pode começar aqui.']
rows=[dict(key=k,mark=['LUZ','OLHAR','INSTANTE','HISTÓRIA','IMAGEM','MASSON','PRÓXIMO'][i],label=['A LUZ','O OLHAR','O INSTANTE','A HISTÓRIA','FOTOGRAFIA','O FOTÓGRAFO','PRÓXIMO FRAME'][i],title=titles[i],accent='',body=bodies[i],bodyShort=bodies[i],caption='PHOTOGRAPHER 7 / SET77 LABS',blurb=bodies[i],chips=['LUZ','OLHAR','TEMPO']) for i,k in enumerate(detail_keys)]
for p in ROOT.glob('assets/details_copy-*.js'):
 p.write_text('const o='+json.dumps(rows,ensure_ascii=False)+';const a="SET77 LABS",n="VAMOS CRIAR O PRÓXIMO FRAME?";export{a as A,n as B,o as S};')
# Outlined SVG avoids font-dependent rasterization inside the WebGL hero.
shutil.copyfile(HERE/'wordmark.svg',ROOT/'assets/kinoria/wordmark.svg')
for name,data in json.loads((HERE/'wordmarks.json').read_text()).items():
 p=ROOT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(base64.b64decode(data))
assets=ROOT/'set77';assets.mkdir(exist_ok=True)
for name in ['theme.css','runtime.js','copy.json']:shutil.copyfile(HERE/name,assets/name)
# Keep the native About iframe and its scene-ready handshake.
for name in ['about-copy-plain.md','about-copy.md','about-copy-v1.md']:
 shutil.copyfile(HERE/'about.md',ROOT/'about'/name)
p=ROOT/'about/bench.html';s=p.read_text()
contents={'f-lab':'AUTORIA','f-name':'SET77 LABS · Ramon Gomes · Pedro Masson','f-role':'FOTÓGRAFO<br>Pedro Masson','f-avail':'DISPONÍVEL PARA PROJETOS','f-spec':'Fotografia / Direção criativa / Narrativas visuais<br>PHOTOGRAPHER 7 — SET77 LABS','f-rbig':'PHOTOGRAPHER 7 — SET77 LABS','f-solo':'RAMON GOMES · PEDRO MASSON','f-rmid':'Luz real. Pessoas reais. Tempo real.','f-seoul':'© 2026 SET77 LABS','fq-l':'Cada imagem começa com um olhar. Fotografia autoral da SET77 LABS.','fq-r':'Retratos, eventos e marcas. Vamos criar o próximo frame?'}
for cls,value in contents.items():
 s=re.sub(r'(<div class="[^"]*\b'+cls+r'"[^>]*>)[\s\S]*?(</div>)',lambda m:m[1]+value+m[2],s)
s=re.sub(r'<div class="t f-cts">[\s\S]*?</div>','<div class="t f-cts"><a href="https://www.instagram.com/pedromassonn/" target="_top">@PEDROMASSONN ↗</a></div>',s)
s=re.sub(r'<svg class="fmark"[\s\S]*?</svg>','<svg class="fmark" viewBox="0 0 600 90" role="img" aria-label="SET77 LABS"><text x="0" y="76" textLength="595" lengthAdjust="spacingAndGlyphs" fill="#ff0033" font-family="Archivo,Arial,sans-serif" font-weight="900" font-size="85">SET77 LABS</text></svg>',s)
p.write_text(s)
(ROOT/'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#080808"/><path d="M16 17h34L30 49H17l20-23H16z" fill="#ed1838"/></svg>')
print(f'SET77 identity applied to {count} files; native About preserved')

# Generate brand-owned film labels without modifying the captured source files.
labels=json.loads((HERE/'labels.json').read_text())
for name,data in labels.items():
 if name.startswith('__'):continue
 p=ROOT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(base64.b64decode(data))
for p in ROOT.rglob('*.glb'):
 if 'film_cartridge' not in p.name:continue
 raw=p.read_bytes();length=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+length]);start=28+length;binary=bytearray(raw[start:])
 changed=False
 for img in doc.get('images',[]):
  if 'label' not in img.get('name','') or 'basecolor' not in img.get('name',''):continue
  data=base64.b64decode(labels['__film_embedded__']);binary.extend(b'\0'*((-len(binary))%4));view=doc['bufferViews'][img['bufferView']];view.update(byteOffset=len(binary),byteLength=len(data));binary.extend(data);img['mimeType']='image/webp';changed=True
 if changed:
  binary.extend(b'\0'*((-len(binary))%4));doc['buffers'][0]['byteLength']=len(binary);j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
  p.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary)
