"""Apply SET77 presentation to a build, keeping the verified source snapshot intact."""
from pathlib import Path
import base64,html,json,re,shutil
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent/'dist'
COPY=json.loads((HERE/'copy.json').read_text())
PAGES=json.loads((HERE/'pages.json').read_text())
CSSCOLORS={'#6EAB72':'#ED1838','#6eab72':'#ed1838','#5AD060':'#ed1838','#FFCDAC':'#ed1838','#E8E2D6':'#F5F5F5','#e8e2d6':'#f5f5f5','#CFC7BC':'#CCCCCC','#F2EDE4':'#F5F5F5','#CAC1AF':'#BBBBBB'}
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
  if p.name.startswith('heroui-'):s=s.replace('x.setAttribute("fill","#FFFFFF")','x.setAttribute("fill","#ED1838")')
 elif p.suffix=='.html':
  s=s.replace('<html lang="en">','<html lang="pt-BR">')
  s=re.sub(r'<title>[\s\S]*?</title>','<title>PHOTOGRAPHER 7 — Pedro Masson | SET77 LABS</title>',s,flags=re.I)
  s=re.sub(r'(<meta[^>]+(?:property|name)=["\x27](?:og:title|twitter:title)["\x27][^>]+content=)["\x27][^"\x27]*["\x27]',r'\1"PHOTOGRAPHER 7 — SET77 LABS"',s,flags=re.I)
  s=re.sub(r'(>\s*)KINORIA(\s*<)',r'\1PHOTOGRAPHER 7\2',s)
  s=s.replace('</head>','<link rel="stylesheet" href="/set77/theme.css"><script type="module" src="/set77/runtime.js"></script></head>')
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
nav='<a href="/">PHOTOGRAPHER 7 <em>/ SET77 LABS</em></a><a href="/orcamento">PRÓXIMO FRAME ↗</a>'
footer='<footer class="set-page-footer"><span>AUTORIA · SET77 LABS · RAMON GOMES · PEDRO MASSON</span><span>FOTÓGRAFO · PEDRO MASSON</span></footer>'
services=[('Retratos','Sessões individuais e de família, em estúdio ou locação.'),('Eventos','Pessoas, encontros e histórias que acontecem ao vivo.'),('Marcas','Fotografia de produto, espaço e equipe para comunicação.'),('Editorial','Projetos autorais e narrativas visuais sob medida.')]
for route,page in PAGES.items():
 esc=html.escape
 cards=''
 if page.get('services'):cards='<div class="set-grid">'+''.join(f'<article class="set-card"><small>0{i+1}</small><h2>{t}</h2><p>{b}</p></article>' for i,(t,b) in enumerate(services))+'</div>'
 if page.get('credits'):cards='<div class="set-grid">'+''.join(f'<article class="set-card"><small>{t}</small><h2>{b}</h2></article>' for t,b in [('Autoria','SET77 LABS'),('Na autoria','Ramon Gomes · Pedro Masson'),('Fotógrafo','Pedro Masson')])+'</div><p class="set-note">Base técnica e mídias de estudo preservadas na captura de desenvolvimento. Os créditos de origem estão registrados no manifesto do projeto.</p>'
 poster='<div class="set-poster">'+page['poster']+'</div>' if page.get('poster') else ''
 body='<p class="body">'+esc(page['body'])+'</p>' if page.get('body') else ''
 actions=f'<a class="set-action primary" href="{esc(page["href"])}">{esc(page["cta"])} <span>↗</span></a>'
 if page.get('secondary'):actions+=f'<a class="set-action" href="{page["secondaryHref"]}">{page["secondary"]} <span>↗</span></a>'
 doc=f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(page["label"])} — PHOTOGRAPHER 7 | SET77 LABS</title><meta name="description" content="{esc(page["lead"])}"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/set77/theme.css"><script type="module" src="/set77/runtime.js"></script></head><body class="set-page"><header class="set-page-header">{nav}</header><main><p class="set-eyebrow">{page["n"]} / {esc(page["label"])}</p><h1>{esc(page["title"])}</h1><p class="lead">{esc(page["lead"])}</p>{body}{poster}{cards}<div class="set-actions">{actions}</div></main>{footer}</body></html>'
 (ROOT/(route+'.html')).write_text(doc)
# Give the host's About room the photographer page while retaining the host navigation.
shutil.copyfile(ROOT/'pedro-masson.html',ROOT/'about/bench.html')
# These routes share the honest, explicitly unconfigured private-gallery surface.
for alias in ['resgatar','eventos']:
 shutil.copyfile(ROOT/'minhas-fotos.html',ROOT/(alias+'.html'))
(ROOT/'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#080808"/><path d="M16 17h34L30 49H17l20-23H16z" fill="#ed1838"/></svg>')
print(f'SET77 identity applied to {count} files and {len(PAGES)+2} commercial pages')
