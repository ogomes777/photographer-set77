const o=new URLSearchParams(location.search).get("oneface")!=="0",r="/fonts/Archivo/Archivo-Variable.woff2",n="kn-face",c=e=>`@font-face{font-family:"${e}";
  src:url("${r}") format("woff2");
  font-weight:100 900;font-stretch:62% 125%;font-display:block}`;function f(e){return o?"":c(e)}function a(e){if(o)try{if(document.getElementById(n))return;const t=document.createElement("style");t.id=n,t.textContent=c(e),document.head.insertBefore(t,document.head.firstChild)}catch{}}export{a as e,f};
