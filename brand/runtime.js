if(window.top===window){
 const mount=()=>{
  const button=document.createElement('button');button.className='set-menu-open';button.type='button';button.setAttribute('aria-label','Abrir menu');button.setAttribute('aria-haspopup','dialog');button.innerHTML='<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M3 6h6l3-4h8l3 4h6v18H3z"/><circle cx="16" cy="15" r="6"/></svg>';
  const menu=document.createElement('dialog');menu.className='set-menu';menu.setAttribute('aria-label','Menu');menu.innerHTML='<header><span>PHOTOGRAPHER 7</span><button type="button" aria-label="Fechar menu">×</button></header><nav>'+[['O olhar','/details'],['O ritual','/shot'],['Acervo','/archive'],['Sobre','/about']].map(([t,u])=>`<a href="${u}">${t}</a>`).join('')+'</nav><footer>Autoria — SET77 LABS · Ramon Gomes · Pedro Masson<br>Fotógrafo — Pedro Masson</footer>';
  const sound=document.createElement('button');sound.type='button';sound.className='set-sound';sound.textContent='SOM';sound.setAttribute('aria-label','Ativar som');
  const sync=()=>{const a=window.__ksnd;sound.setAttribute('aria-pressed',String(!!a?.enabled));sound.setAttribute('aria-label',a?.enabled?'Desligar som':'Ativar som');};
  sound.addEventListener('click',()=>{const a=window.__ksnd;if(!a)return;if(a.ctx?.state!=='running'){a.setEnabled(true);a.unlock();}else a.toggle();sync();});
  document.body.append(button,menu,sound);button.addEventListener('click',()=>menu.showModal());menu.querySelector('button').addEventListener('click',()=>menu.close());
  document.addEventListener('wheel',e=>{if(menu.open){e.stopImmediatePropagation();return;}const audio=window.__ksnd;audio?.unlock();const hero=document.querySelector('.hx');if(hero&&getComputedStyle(hero).opacity>.5&&Math.abs(e.deltaY)>3)audio?.play('dry_tick');},{capture:true,passive:true});
  document.documentElement.lang='pt-BR';sync();
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount,{once:true}):mount();
}

// Bounded passes avoid observing every animation frame across the document.
const translateVisible=()=>fetch('/set77/copy.json').then(r=>r.json()).then(d=>{
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walk.nextNode()){
  const n=walk.currentNode;if(n.parentElement?.closest('script,style'))continue;
  const t=n.nodeValue.trim();const v=d[t];if(v)n.nodeValue=n.nodeValue.replace(t,v);
 }
}).catch(()=>{});
for(const delay of [800,3000,10000])setTimeout(translateVisible,delay);
