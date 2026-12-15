"""Observe an openly accessible reference in a fresh Chromium session. No body dumps, cookies or credentials."""
import argparse, json, time
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
from playwright.sync_api import sync_playwright

def clean_url(value):
    u=urlsplit(value)
    if u.scheme not in ('http','https'): return u.scheme or 'other'
    return urlunsplit((u.scheme,(u.hostname or '')+(f':{u.port}' if u.port else ''),u.path,'',''))

def main():
    p=argparse.ArgumentParser();p.add_argument('--url',default='https://kinoria.studio/');p.add_argument('--out',default='captures/session');p.add_argument('--seconds',type=int,default=120);p.add_argument('--width',type=int,default=1440);p.add_argument('--height',type=int,default=900);p.add_argument('--headless',action='store_true');p.add_argument('--chromium');p.add_argument('--fixture',action='store_true',help='Run a local synthetic smoke test, not a live audit');p.add_argument('--video',action='store_true',help='Optional local research recording; do not redistribute without permission');a=p.parse_args()
    if not 1<=a.seconds<=600: p.error('seconds must be 1–600')
    if urlsplit(a.url).scheme not in ('http','https'): p.error('HTTP(S) only')
    out=Path(a.out);out.mkdir(parents=True,exist_ok=True);responses=[];errors=[];samples=[];start=time.monotonic();status='not started'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=a.headless, executable_path=a.chromium)
        ctx=browser.new_context(viewport={'width':a.width,'height':a.height},device_scale_factor=1, **({'record_video_dir':str(out/'video'),'record_video_size':{'width':a.width,'height':a.height}} if a.video else {}))
        page=ctx.new_page();cdp=ctx.new_cdp_session(page);cdp.send('Performance.enable')
        if a.fixture:
            a.url='https://fixture.invalid/'
            page.route('**/*', lambda route: route.fulfill(status=200,content_type='text/html',body='<html><body><h1>Fixture</h1><canvas width=12 height=12></canvas></body></html>'))
        page.on('response',lambda r: responses.append({'t':round(time.monotonic()-start,3),'url':clean_url(r.url),'type':r.request.resource_type,'status':r.status,'mime':r.headers.get('content-type','').split(';')[0]}))
        page.on('requestfailed',lambda r: errors.append({'url':clean_url(r.url),'failure':r.failure}))
        try:
            page.goto(a.url,wait_until='domcontentloaded',timeout=30000);status='navigation completed; graphics require visual confirmation'
            print('Navegue manualmente na janela. Não faça login nem introduza dados pessoais. Feche a janela para encerrar.',flush=True)
            end=time.monotonic()+a.seconds
            while time.monotonic()<end and not page.is_closed():
                try:
                    result=page.evaluate('''() => {const all=[...document.querySelectorAll('*')];const visible=all.filter(e=>e.getClientRects().length).slice(0,1500);const styleCounts={};for(const e of visible){const s=getComputedStyle(e);const k=[s.fontFamily,s.fontSize,s.fontWeight,s.color].join(' | ');styleCounts[k]=(styleCounts[k]||0)+1;}return {scrollY:window.scrollY,viewport:[innerWidth,innerHeight],tags:all.reduce((o,e)=>(o[e.localName]=(o[e.localName]||0)+1,o),{}),styles:styleCounts,canvas:[...document.querySelectorAll('canvas')].map(e=>({width:e.width,height:e.height})),animations:document.getAnimations().slice(0,100).map(a=>({state:a.playState,timing:a.effect?.getTiming()})),resourceTiming:performance.getEntriesByType('resource').length};}''')
                    samples.append({'t':round(time.monotonic()-start,3),'url':clean_url(page.url),'observed':result,'performance':cdp.send('Performance.getMetrics')['metrics']})
                    page.wait_for_timeout(2000)
                except Exception as ex: errors.append({'stage':'sampling','error':type(ex).__name__});break
        except Exception as ex: status='navigation failed';errors.append({'stage':'navigation','error':type(ex).__name__})
        finally:
            ctx.close();browser.close()
    (out/'audit.json').write_text(json.dumps({'status':status,'target':clean_url(a.url),'responses':responses,'samples':samples,'errors':errors,'limitations':'No response bodies, headers with secrets, source bundles or private data collected. Canvas count does not establish WebGL engine. Recording FPS is not render FPS.'},indent=2),encoding='utf-8')
    print(status, '—',out/'audit.json')
if __name__=='__main__':main()
