const topLevel=window.top===window;
if(topLevel){
 const links=[['01','O olhar','/details'],['02','A luz','/luz'],['03','O instante','/instante'],['04','Manifesto','/manifesto'],['05','A câmera','/camera'],['06','O ritual','/shot'],['07','A parede','/archive'],['08','Trabalhos','/trabalhos'],['09','A história','/historia'],['10','Pedro Masson','/pedro-masson'],['11','Seu registro','/minhas-fotos'],['12','Próximo frame','/orcamento'],['13','SET77 LABS','/creditos']];
 const mount=()=>{
  if(document.querySelector('.set-signature'))return;
  const signature=document.createElement('div');signature.className='set-signature';signature.innerHTML='<span>Autoria · SET77 LABS</span><button class="set-menu-open" type="button" aria-haspopup="dialog"><i></i>EXPLORAR</button>';
  const menu=document.createElement('dialog');menu.className='set-menu';menu.setAttribute('aria-label','PHOTOGRAPHER 7 — capítulos');
  menu.innerHTML='<header><div>PHOTOGRAPHER 7 <span>/ SET77 LABS</span></div><button class="set-menu-close" type="button" aria-label="Fechar menu">×</button></header><nav>'+links.map(([n,t,u])=>`<a href="${u}"><small>${n}</small>${t}</a>`).join('')+'</nav><footer>Fotógrafo · Pedro Masson<br>Autoria · SET77 LABS · Ramon Gomes · Pedro Masson</footer>';
  document.body.append(signature,menu);let previousFocus;
  signature.querySelector('button').addEventListener('click',()=>{previousFocus=document.activeElement;menu.showModal();});
  menu.querySelector('.set-menu-close').addEventListener('click',()=>menu.close());menu.addEventListener('close',()=>previousFocus?.focus());
  document.documentElement.lang='pt-BR';document.title='PHOTOGRAPHER 7 — Pedro Masson | SET77 LABS';
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount,{once:true}):mount();
}

fetch('/set77/copy.json').then(r=>r.json()).then(dictionary=>{
 Object.assign(dictionary,{ONE:'UM',STROKE:'GESTO',FRAME:'QUADRO'});
 const translateNode=node=>{
  if(node.nodeType!==Node.TEXT_NODE||!node.parentElement||node.parentElement.closest('script,style,textarea,input'))return;
  const raw=node.nodeValue,trim=raw.trim();if(!trim)return;
  let value=dictionary[trim]??trim.replace(/KINORIA|Kinoria/g,'SET77 LABS');
  if(value!==trim)node.nodeValue=raw.replace(trim,value);
 };
 const scan=node=>{if(node.nodeType===Node.TEXT_NODE){translateNode(node);return;}const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walk.nextNode())translateNode(walk.currentNode);};
 scan(document.body);
 new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')translateNode(r.target);else for(const node of r.addedNodes)scan(node);}}).observe(document.body,{childList:true,subtree:true,characterData:true});
}).catch(()=>{});
