const INK="253,235,213";const SAYS={move:{title:"Move",fine:"The frame follows your hand, a beat behind. Stop, and it settles.",coarse:"Drag the picture and the frame goes with your thumb, one for one. Tap somewhere else and it travels there."},ring:{title:"Zoom",coarseTitle:"Turn",fine:"The + and − beside the picture close the view in, 1.00× to 6.00×, cut from a bigger negative than you are shown. The up and down arrows do the same.",coarse:"Sweep the ring beside the shutter and the view closes in, 1.00× to 6.00×, cut from a bigger negative than you are shown. A tap on the arc steps one notch."},roll:{title:"Four frames",fine:"That is the roll — four, across five scenes. These four were the rehearsal; the real ones start now.",coarse:"That is the roll — four, across five scenes. These four were the rehearsal; the real ones start now."},press:{title:"Press",fine:"One press, one frame. Keep it down and the shutter stays open — the reading slows as it does.",coarse:"The shutter is the disc at the bottom right, not the picture. One press, one frame — hold it and the shutter stays open, or tap it twice to latch it open."}};const COARSE=()=>typeof matchMedia==="function"&&matchMedia("(pointer: coarse)").matches;function says(k,coarse){const s=SAYS[k];if(!s)return{title:"",sub:""};const c=coarse===void 0?COARSE():coarse;return{title:c&&s.coarseTitle||s.title,sub:c?s.coarse:s.fine}}const NS="http://www.w3.org/2000/svg";const ART_ROLL=`
<!--  THE STRIP HANGS.  Its plate in the HOW panel is 117 x 194 - taller
      than it is wide, because it matches the preview beside it - and a
      strip lying across that box fills a third of it and reads as a small
      thing in a big frame.  Standing up it fills the plate, and film hangs
      to dry anyway; the bench in the scene behind has prints on a line. -->
<g id="g_roll" opacity="0">
  <path d="M20 2 V98 M80 2 V98"/>
  <g id="g_sprock"></g>
  <rect id="f0" x="32" y="4"    width="36" height="21.1" fill="#FFF8EC" fill-opacity="0"/>
  <rect id="f1" x="32" y="27.6" width="36" height="21.1" fill="#FFF8EC" fill-opacity="0"/>
  <rect id="f2" x="32" y="51.2" width="36" height="21.1" fill="#FFF8EC" fill-opacity="0"/>
  <rect id="f3" x="32" y="74.8" width="36" height="21.1" fill="#FFF8EC" fill-opacity="0"/>
  <g stroke="none" fill="rgb(INKV)"
     font-family="Archivo, system-ui, sans-serif" font-weight="500"
     font-size="13" text-anchor="middle" letter-spacing="0">
    <text id="n0" x="50" y="19.2" fill-opacity=".34">1</text>
    <text id="n1" x="50" y="42.8" fill-opacity=".34">2</text>
    <text id="n2" x="50" y="66.4" fill-opacity=".34">3</text>
    <text id="n3" x="50" y="90.0" fill-opacity=".34">4</text>
  </g>
</g>
`;const SHELL=`
  <rect x="21" y="4" width="58" height="92" rx="8"/>
  <rect x="25.5" y="9" width="48" height="52" rx="2"/>
  <path d="M26 77 H47" opacity=".55"/>
  <path d="M26 77 V82.5 M32 77 V80.5 M38 77 V80.5 M44 77 V80.5 M47 77 V82.5" opacity=".55"/>`;const ART_COARSE=`
<g id="g_body" opacity="0">
  ${SHELL}
  <circle cx="64" cy="80" r="8"/>
  <g id="g_bodyMove">
    <rect x="36" y="25" width="28" height="20" rx="1.5"/>
    <g id="g_trailL" opacity="0">
      <path d="M33.5 31 H31.5"/><path d="M33.5 35 H30.5"/><path d="M33.5 39 H31.5"/>
    </g>
    <g id="g_trailR" opacity="0">
      <path d="M66.5 31 H68.5"/><path d="M66.5 35 H69.5"/><path d="M66.5 39 H68.5"/>
    </g>
    <g id="g_trailT" opacity="0">
      <path d="M43 22.5 V20.5"/><path d="M50 22.5 V19.5"/><path d="M57 22.5 V20.5"/>
    </g>
    <g id="g_trailB" opacity="0">
      <path d="M43 47.5 V49.5"/><path d="M50 47.5 V50.5"/><path d="M57 47.5 V49.5"/>
    </g>
  </g>
</g>

<g id="g_ring" opacity="0">
  ${SHELL}
  <circle cx="64" cy="80" r="8"/>
  <path d="M48.5 79 A15.5 15.5 0 0 1 71.75 65.58" opacity=".45"/>
  <path d="M51.5 79 A12.5 12.5 0 0 1 70.25 68.17" opacity=".45"/>
  <g clip-path="url(#CLIP)"><g id="g_tick"></g></g>
  <g id="g_ends"></g>
</g>

<g id="g_press" opacity="0">
  ${SHELL}
  <g id="g_down">
    <circle cx="64" cy="80" r="8"/>
    <circle id="g_lb" cx="64" cy="80" r="8"
      stroke="none" fill="rgb(INKV)" fill-opacity="0"/>
  </g>
  <path id="g_arrow" d="M64 62 V70 M58.5 65 L64 70.5 L69.5 65"/>
</g>

<!--  A back has no second button.  The same idea is a drag across the
      screen, so the FRAME travels and the body does not -- which is what
      this camera's back does for everything else too.                -->
<g id="g_turn" opacity="0">
  ${SHELL}
  <circle cx="64" cy="80" r="8"/>
  <path d="M30 68 H69" opacity=".34"/>
  <path d="M34.5 64 L30 68 L34.5 72" opacity=".34"/>
  <path d="M64.5 64 L69 68 L64.5 72" opacity=".34"/>
  <g id="g_turnMove">
    <rect x="36" y="25" width="28" height="20" rx="1.5"/>
    <path id="g_rb" d="M36 25 h28 v20 h-28 Z"
      stroke="none" fill="rgb(INKV)" fill-opacity="0"/>
  </g>
</g>

<!--  ── WALK: A THUMB GOING UP THE BACK (2026-09-23, mobile0923 m-bench) ──
      The touch manual's first card.  On a phone the walk into the camera and
      through the roll is a vertical swipe on the back, below the picture
      (camera-module.js: the thumb forwarder and SWIPE), so the drawing is the
      same back with a track up its left side and a fingertip travelling up
      it, the way TURN's frame travels its rail.  Only how.js asks for it;
      the finder's teaching card never does.                            -->
<g id="g_walk" opacity="0">
  ${SHELL}
  <circle cx="64" cy="80" r="8"/>
  <path d="M33 93 V66" opacity=".34"/>
  <path d="M28.5 70.5 L33 66 L37.5 70.5" opacity=".34"/>
  <g id="g_walkTip"><circle cx="33" cy="90" r="3.4" stroke="none" fill="rgb(INKV)" fill-opacity=".85"/></g>
</g>
${ART_ROLL}
`;const ART=`
<g id="g_body" opacity="0">
  <rect x="28" y="12" width="44" height="76" rx="22"/>
  <path d="M28 46 H72"/>
  <path d="M50 12 V26"/>
  <rect x="44.5" y="26" width="11" height="18" rx="5.5"/>
  <g id="g_trailL" opacity="0">
    <path d="M25 38 H21.5"/><path d="M25 50 H20.5"/><path d="M25 62 H21.5"/>
  </g>
  <g id="g_trailR" opacity="0">
    <path d="M75 38 H78.5"/><path d="M75 50 H79.5"/><path d="M75 62 H78.5"/>
  </g>
  <g id="g_trailT" opacity="0">
    <path d="M38 9 V4"/><path d="M50 7 V2"/><path d="M62 9 V4"/>
  </g>
  <g id="g_trailB" opacity="0">
    <path d="M38 91 V96"/><path d="M50 93 V98"/><path d="M62 91 V96"/>
  </g>
</g>

<!--  ── THE ZOOM IS TWO BUTTONS NOW, NOT THE WHEEL ────────────────────
      The wheel moves through the scenes; the zoom moved to a pair beside
      the picture.  Drawing a scrolling wheel here would point at a control
      that does something else.

      The pair, and between them the travel: a mark that stands where the
      zoom stands, wide at the bottom and closed at the top, so the card
      still DOES the gesture rather than depicting it.  It is driven by the
      same number the old wheel was.                                    -->
<g id="g_ring" opacity="0">
  <g id="g_zin">
    <circle cx="50" cy="24" r="13"/>
    <path d="M50 17 V31 M43 24 H57"/>
    <circle cx="50" cy="24" r="16" fill="#fff" fill-opacity="0" stroke="none"/>
  </g>
  <g id="g_zout">
    <circle cx="50" cy="76" r="13"/>
    <path d="M43 76 H57"/>
    <circle cx="50" cy="76" r="16" fill="#fff" fill-opacity="0" stroke="none"/>
  </g>
  <path d="M50 40 V60" opacity=".28"/>
  <path d="M44 40 H56" opacity=".28"/>
  <path d="M44 60 H56" opacity=".28"/>
  <g id="g_tick"><path d="M42 60 H58"/></g>
</g>

<g id="g_press" opacity="0">
  <g id="g_down">
    <rect x="28" y="12" width="44" height="76" rx="22"/>
    <path d="M28 46 H72"/>
    <path d="M50 12 V26"/>
    <rect x="44.5" y="26" width="11" height="18" rx="5.5"/>
    <path id="g_lb" d="M28 34 A22 22 0 0 1 50 12 V46 H28 Z"
      stroke="none" fill="rgb(INKV)" fill-opacity="0"/>
  </g>
  <path id="g_arrow" d="M39 0 V9 M33.5 4 L39 9.5 L44.5 4"/>
</g>

<!--  ── TURN: THE OTHER BUTTON, AND THE PULL ──────────────────────────
      PRESS fills the LEFT half of the top and drops an arrow into it.
      This one fills the RIGHT half -- the same arc mirrored -- and pulls
      the whole mouse sideways, because that is the difference between
      the two gestures and the drawing has to be able to say it without a
      word.  The button stays lit the whole way: it is held, not tapped.

      The rail underneath is what a drag runs along, and it does not move
      with the mouse; a track that travels with the thing on it is not a
      track.                                                          -->
<g id="g_turn" opacity="0">
  <path d="M23 95 H77" opacity=".34"/>
  <path d="M28.5 90.5 L23 95 L28.5 99.5" opacity=".34"/>
  <path d="M71.5 90.5 L77 95 L71.5 99.5" opacity=".34"/>
  <g id="g_turnMove">
    <rect x="28" y="12" width="44" height="76" rx="22"/>
    <path d="M28 46 H72"/>
    <path d="M50 12 V26"/>
    <rect x="44.5" y="26" width="11" height="18" rx="5.5"/>
    <path id="g_rb" d="M50 12 A22 22 0 0 1 72 34 V46 H50 Z"
      stroke="none" fill="rgb(INKV)" fill-opacity="0"/>
  </g>
</g>

${ART_ROLL}
`;let seq=0;function makeHand(opts={}){const ink=opts.ink||INK;const coarse=opts.coarse===void 0?COARSE():opts.coarse;const clip="hand_wheel_"+ ++seq;const el=document.createElementNS(NS,"svg");el.setAttribute("viewBox","0 0 100 100");el.setAttribute("fill","none");el.setAttribute("stroke","rgb("+ink+")");el.setAttribute("stroke-width",String(opts.weight||1.2));el.setAttribute("stroke-linecap","round");el.setAttribute("stroke-linejoin","round");el.setAttribute("vector-effect","non-scaling-stroke");const hole=coarse?'<path d="M48.5 79 A15.5 15.5 0 0 1 71.75 65.58 L70.25 68.17 A12.5 12.5 0 0 0 51.5 79 Z"/>':'<rect x="44.5" y="26" width="11" height="18" rx="5.5"/>';el.innerHTML='<defs><clipPath id="'+clip+'">'+hole+"</clipPath></defs>"+(coarse?ART_COARSE:ART).split("INKV").join(ink).split("CLIP").join(clip);const sp=el.querySelector("#g_sprock");for(let i=0;i<11;i++){for(const x of[21.5,73.5]){const r=document.createElementNS(NS,"rect");r.setAttribute("x",String(x));r.setAttribute("y",(3+i*8.65).toFixed(2));r.setAttribute("width","5");r.setAttribute("height","6");r.setAttribute("rx","1.4");sp.appendChild(r)}}if(coarse){const CX=64,CY=80,R0=12.5,R1=15.5;const at=(r,deg)=>[CX+r*Math.cos(deg*Math.PI/180),CY+r*Math.sin(deg*Math.PI/180)];const put=(host,d)=>{const e=document.createElementNS(NS,"path");e.setAttribute("d",d);host.appendChild(e);return e};const tk=el.querySelector("#g_tick");for(let i=0;i<30;i++){const a=at(R0,i*12),b2=at(R1,i*12);put(tk,"M"+a[0].toFixed(2)+" "+a[1].toFixed(2)+" L"+b2[0].toFixed(2)+" "+b2[1].toFixed(2))}const ends=el.querySelector("#g_ends");for(const[deg,sign]of[[178,-1],[302,1]]){const tip=at((R0+R1)/2,deg+sign*5);const l=at(R1+.4,deg),r=at(R0-.4,deg);put(ends,"M"+l[0].toFixed(2)+" "+l[1].toFixed(2)+" L"+tip[0].toFixed(2)+" "+tip[1].toFixed(2)+" L"+r[0].toFixed(2)+" "+r[1].toFixed(2))}}const q=id=>el.querySelector("#"+id);const g={body:q("g_body"),ring:q("g_ring"),press:q("g_press"),roll:q("g_roll"),turn:q("g_turn")};const walk=q("g_walk"),walkTip=q("g_walkTip");if(walk)g.walk=walk;const trail={L:q("g_trailL"),R:q("g_trailR"),T:q("g_trailT"),B:q("g_trailB")};const tick=q("g_tick"),down=q("g_down"),lb=q("g_lb"),arrow=q("g_arrow");const turnMove=q("g_turnMove"),rb=q("g_rb");const zin=q("g_zin"),zout=q("g_zout");let lit=0,litAt=-1e9,litNew=false;if(zin&&zout){for(const[node,dir]of[[zin,1],[zout,-1]]){node.style.pointerEvents="none";node.style.cursor="pointer";node.addEventListener("pointerdown",e=>{if(kind!=="ring")return;e.preventDefault();e.stopPropagation();lit=dir;litNew=true;if(opts.onZoom)opts.onZoom(dir)})}}const mover=q("g_bodyMove")||q("g_body");const cell=[0,1,2,3].map(i=>({box:q("f"+i),num:q("n"+i)}));let kind=null;return{el,fit(ar){el.setAttribute("viewBox",(50-50*ar).toFixed(2)+" 0 "+(100*ar).toFixed(2)+" 100")},show(k){kind=k;for(const n of Object.keys(g))g[n].setAttribute("opacity",k===n?"1":"0");const live=k==="ring"?"auto":"none";if(zin)zin.style.pointerEvents=live;if(zout)zout.style.pointerEvents=live},get kind(){return kind},frame(clock,st){st=st||{};const a=clock*2.8;const mvx=-Math.sin(a),mvy=Math.cos(a);mover.setAttribute("transform","translate("+(Math.cos(a)*6).toFixed(2)+" "+(Math.sin(a)*4).toFixed(2)+")");if(turnMove){turnMove.setAttribute("transform","translate("+(Math.sin(clock*1.15)*8).toFixed(2)+" 0)")}if(rb)rb.setAttribute("fill-opacity",kind==="turn"?".42":"0");if(walkTip&&kind==="walk"){const u=(clock%1.6+1.6)%1.6/1.6;const k=Math.min(1,u/.55),up=1-(1-k)*(1-k);walkTip.setAttribute("transform","translate(0 "+(-up*22).toFixed(2)+")");walkTip.setAttribute("opacity",(u<.55?1:Math.max(0,1-(u-.55)/.2)).toFixed(3))}const tr=v=>Math.max(0,Math.min(1,v*1.15)).toFixed(2);trail.L.setAttribute("opacity",tr(mvx));trail.R.setAttribute("opacity",tr(-mvx));trail.T.setAttribute("opacity",tr(mvy));trail.B.setAttribute("opacity",tr(-mvy));const max=st.max||6;const roll=st.spun?-(Math.log(Math.max(1,st.zoom||1))/Math.log(max))*48:clock*6;if(coarse){tick.setAttribute("transform","rotate("+((roll*2%12+12)%12).toFixed(2)+" 64 80)")}else{if(litNew){litAt=clock;litNew=false}const held=Math.max(0,1-(clock-litAt)/.26);if(zin)zin.setAttribute("opacity",(lit>0?1:.52+.48*(1-held)).toFixed(3));if(zout)zout.setAttribute("opacity",(lit<0?1:.52+.48*(1-held)).toFixed(3));if(held<=0)lit=0;const u=st.spun?Math.min(1,Math.max(0,Math.log(Math.max(1,st.zoom||1))/Math.log(max))):(Math.sin(clock*1.1)*.5+.5)*.85;tick.setAttribute("transform","translate(0 "+(-u*20).toFixed(2)+")")}down.setAttribute("transform","translate(0 "+(st.press?2.4:0)+")");const beat=Math.abs(Math.sin(clock*1.9));lb.setAttribute("fill-opacity",st.press?"0.34":(.05+beat*.15).toFixed(3));arrow.setAttribute("opacity",st.press?"0":(.4+beat*.55).toFixed(2));arrow.setAttribute("transform","translate(0 "+(beat*2.2).toFixed(2)+")");for(let i=0;i<4;i++){const u=((clock-i*.62)%3.6+3.6)%3.6;const lv=u<.09?u/.09:u<1.6?Math.exp(-(u-.09)/.35):0;cell[i].box.setAttribute("fill-opacity",(lv*.55).toFixed(3));cell[i].num.setAttribute("fill-opacity",(.34+lv*.62).toFixed(3))}}}}export{COARSE,INK,SAYS,makeHand,says};
