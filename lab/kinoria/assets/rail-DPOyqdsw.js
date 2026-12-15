const en=[{n:"01",t:"DETAILS"},{n:"02",t:"SHOT",steps:4},{n:"03",t:"ARCHIVE"},{n:"04",t:"ABOUT"}],x={width:40,size:13,weight:500,track:".14em",shut:118,open:206,fill:"#CAC1AF",ground:"#0B0B0B",dim:"#CFC7BC",ink:"#F2EDE4",foot:52,go:["/intro.html","/bench/film_bench.html?from=exposed&at=1","/bench/film_bench.html?from=exposed&at=1&room=archive","/bench/film_bench.html?from=exposed&at=1&room=about"],home:"/intro.html",gauge:{fill:5600,least:280,land:200,give:12e3,ask:380}},Ye=x.gauge;function T(D){const j=U=>{try{const C=new URLSearchParams(U||"").get(D);return C===null?void 0:C}catch{return}},A=U=>{try{const C=U.performance.getEntriesByType("navigation")[0];return C?new URL(C.name).search:""}catch{return""}};if(typeof location>"u")return;let p=j(location.search);if(p!==void 0||(p=j(A(window)),p!==void 0))return p;try{if(parent!==window&&(p=j(parent.location.search),p!==void 0||(p=j(A(parent)),p!==void 0)))return p}catch{}try{if(top!==window&&top!==parent&&(p=j(top.location.search),p!==void 0||(p=j(A(top)),p!==void 0)))return p}catch{}}const Pt=T("railgo")!=="0",He=T("railv1")==="1",bt=T("raildrag")==="1",_e=T("dzrailprog")!=="0"&&!He,tn=65,Ft=T("dzbarink")==="1",je=T("railhome")!=="0",$t=T("railhomefast")!=="0",Tr=T("raildetailsfast")!=="0",zr=T("dzmnavmock")!=="0",ze=T("loader")!=="0",ne=T("loader")==="1",rn=T("dzloadfoot")!=="0",rt=T("loadfree")!=="0",Ar=T("loadseam")!=="0",nn=T("loadsee")!=="0",Mr=T("dzrailshot")!=="0",Lr=T("dzcarry")!=="0",qt=T("dzhomerail")!=="0",Sr=T("dzdetailsrail")!=="0",on=T("dzlandloader")!=="0",Ir=T("dzdetailsstart")!=="0",Bt=T("dzm")!=="0"&&T("dzmrail")!=="0",an=T("dzmmenuland")!=="0",Or=T("dzinvisguard")!=="0",sn=T("dzsndscope")!=="0",ln=T("dzresp")!=="0"&&T("dzresprail")!=="0";function Rr(){if(!ln||typeof innerWidth!="number")return 1;const D=Math.min(innerWidth/1920,innerHeight/911);return D>1?Math.min(3,D):1}const cn=T("dzmenuside")!=="0",dn="(max-width: 500px), (max-height: 500px)",Nr=nn&&!ne?.999:1,nt=!ne&&T("dzloadwire")!=="0",hn=nt&&T("dzloadstory")!=="0",Dr=nt&&T("dzloadboat")!=="0",pn=(()=>{const D=parseFloat(T("loadtinx"));return Number.isFinite(D)?D:380})(),un=(()=>{const D=parseFloat(T("loadboatk"));return Number.isFinite(D)&&D>0?D:.75})(),Ie=T("dzloadstill")!=="0",S={after:300,fade:200,out:260,give:3e4,cycle:1200,claim:1500,early:120},Wt=`
/*  TWO GROUNDS, ONE RAIL.
 *
 *  The dark values are the default because most of the site is one lamp in a
 *  dark room.  But the film bench is daylight on a cream pegboard, and on
 *  that ground light type and a warm off-white ink both simply vanish -- so
 *  the scene that sits on it adds .kr-light and the four colours swap.
 *
 *  Note this puts us back where the reference actually is: elimar is a dark
 *  block on a white page, which is the QUIET direction.  The dark variant is
 *  the one that had to be talked down.                                   */
.kr-rail{--kr-fg:${x.ink};--kr-lab:${x.dim};--kr-ink:${x.fill};
  --kr-on:${x.ground};--kr-line:rgba(242,237,228,.16);
  --kr-edge:rgba(242,237,228,.10);--kr-dot:#5a5a5a;
  --kr-scrim:rgba(11,11,11,.86);
  --kr-shut:${x.shut}px;--kr-open:${x.open}px;--kr-size:${x.size}px;
  position:fixed;left:0;top:0;bottom:0;width:${x.width}px;z-index:60;
  transition:background .18s ease;
  pointer-events:none;font-family:"Archivo",system-ui,sans-serif;
  border-right:1px solid var(--kr-edge)}
/*  #2A251E rather than black: the bench is warm and a neutral black block on
 *  it reads as a hole.  #4A423A for the resting label, which is the same
 *  step down from the bench that ${x.dim} is up from the dark ground.  */
.kr-rail.kr-light{--kr-fg:#2A251E;--kr-lab:#4A423A;--kr-ink:#2A251E;
  --kr-on:var(--kwo-f0eae0, #F2EDE4);--kr-line:rgba(42,37,30,.22);
  --kr-edge:rgba(42,37,30,.14);--kr-dot:#8d8477;
  --kr-scrim:rgba(240,234,224,.88)}
.kr-rail[hidden]{display:none}
/*  ROTATED, NOT STACKED.  Measured off the mockup: the I glyphs there are
 *  3px horizontal runs, which is a stem lying on its side.  Clockwise, so
 *  the text reads top to bottom -- the direction the page scrolls, and what
 *  the reference does (its transform reads matrix(0,1,-1,0,...), = +90). */
.kr-v{writing-mode:vertical-rl;text-orientation:mixed;white-space:nowrap}
/*  THE WORDMARK IS A CONTROL NOW, SO IT LOOKS LIKE ONE.
 *
 *  NO BACKTICKS ANYWHERE IN THIS SHEET, INCLUDING IN HERE.  The whole
 *  stylesheet is one template literal, so a backtick in a comment ENDS THE
 *  STRING -- the rules above the break survive, everything under them
 *  silently does not, and the file stops parsing.  The header thirty lines
 *  up warns about exactly this and I still typed a pair while writing this
 *  block; the four-second check that caught it is
 *      node -e "import('file:///.../src/rail.js').catch(e=>...)"
 *  and it is worth running before every save of this file, because the
 *  five servers that read it read it the moment it is written.
 *
 *  pointer-events, because the rail itself is set to none and only .kr-slot
 *  ever turned it back on.  Without that one declaration the anchor below
 *  is unclickable and every symptom points at the handler, not the layer.
 *
 *  The padding IS the hit area, and the 12px top is its compensation.
 *  Rotated 14px type is about 14px wide -- a target nobody can hit
 *  sideways -- so 6px/8px takes the box to ~30px inside the 40px rail, and
 *  the top comes down by the same 6 so THE LETTERS DO NOT MOVE.  This is a
 *  new box around the old wordmark, not a new wordmark.
 *
 *  THE CURSOR IS THE WHOLE HOVER STATE, and that is a decision.  The four
 *  slots under this have no hover rule either -- cursor:pointer and nothing
 *  else -- and a wordmark that lights up when nothing beside it does reads
 *  as a different kind of control.  A hover underline was built and thrown
 *  away for a second reason as well: in vertical-rl Chrome put it down the
 *  RIGHT of the glyphs on the bench and down the LEFT on the intro, from
 *  the same declaration, so the walk had two of them.  Pinning that with
 *  text-underline-position would have been fixing a decoration the rail
 *  did not want.  Brightening is not on the table either: --kr-fg is
 *  already the brightest thing here, so there is nothing above it to go to.
 *
 *  And the focus ring is drawn here rather than left to the browser, whose
 *  own is a black-on-white double ring -- on #0B0B0B its black half is the
 *  page.  --kr-ink is legible on both grounds because .kr-light swaps it.
 *
 *  The hover and focus rules are scoped to .kr-rail so that a host page's
 *  own a:hover -- one class more specific than a bare .kr-wm -- cannot
 *  repaint the site's wordmark on six different pages.                  */
.kr-wm{position:absolute;top:12px;left:50%;transform:translateX(-50%);
  padding:6px 8px;
  font-size:14px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;
  color:var(--kr-fg);text-decoration:none;pointer-events:auto;cursor:pointer}
.kr-rail .kr-wm:hover,.kr-rail .kr-wm:focus-visible{color:var(--kr-fg);
  text-decoration:none}
.kr-rail .kr-wm:focus-visible{outline:2px solid var(--kr-ink);outline-offset:1px}
.kr-list{position:absolute;left:0;right:0;bottom:${x.foot}px;
  border-top:1px solid var(--kr-line)}
/*  ── THE SOUND TOGGLE (2026-09-26 evening, the site's sound -- sound.js) ──
 *  Always on the rail, in the empty foot under the column: four short bars that breathe while the sound is on and
 *  stand still, dimmed, when it is off.  Its state is the reader's choice, kept (localStorage kinoria.sound); a press
 *  here is also the gesture that lets the page make sound at all.  On a phone the same toggle stands in the bar
 *  beside the pill.  (The off state was four flat dots at first -- on the phone bar it read as a "more" button, so
 *  the still bars keep an equaliser's uneven heights: a sound control, resting.)                                  */
.kr-snd{position:absolute;left:0;bottom:6px;width:40px;height:40px;box-sizing:border-box;margin:0;padding:0;
  display:flex;align-items:center;justify-content:center;background:transparent;border:0;cursor:pointer;
  pointer-events:auto;color:var(--kr-fg);-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
.kr-snd[hidden],.kr-sndb[hidden]{display:none!important}
.kr-rail .kr-snd:focus-visible{outline:2px solid var(--kr-ink);outline-offset:-4px}
.kr-sb{display:flex;align-items:center;gap:2px;height:12px}
.kr-sb i{display:block;width:2px;height:100%;background:currentColor;border-radius:1px;opacity:.85;
  transform-origin:50% 50%;transform:scaleY(var(--kr-sbh,.4));transition:transform .35s ease,opacity .35s ease}
.kr-sb i:nth-child(1){--kr-sbh:.38}
.kr-sb i:nth-child(2){--kr-sbh:.8}
.kr-sb i:nth-child(3){--kr-sbh:.55}
.kr-sb i:nth-child(4){--kr-sbh:.3}
.kr-snd[aria-pressed="true"] .kr-sb i,.kr-sndb[aria-pressed="true"] .kr-sb i{animation:kr-sb 1.6s ease-in-out infinite}
.kr-sb i:nth-child(2){animation-delay:-.4s!important}
.kr-sb i:nth-child(3){animation-delay:-.9s!important}
.kr-sb i:nth-child(4){animation-delay:-1.3s!important}
.kr-snd[aria-pressed="false"] .kr-sb i,.kr-sndb[aria-pressed="false"] .kr-sb i{opacity:.55}
@keyframes kr-sb{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(.95)}}
@media (prefers-reduced-motion:reduce){
  .kr-snd[aria-pressed="true"] .kr-sb i,.kr-sndb[aria-pressed="true"] .kr-sb i{animation:none;transform:scaleY(.7)}
}
.kr-dots{display:block;margin:0 auto 20px;color:var(--kr-dot);font-size:11px;
  letter-spacing:.3em;text-align:center}
/*  display:block, and it is not decoration.  The slot is an <a> so that a
 *  keyboard reaches it, and height does not apply to an inline box -- the
 *  first cut measured every slot at 0.                                  */
.kr-slot{display:block;text-decoration:none;
  position:relative;height:var(--kr-shut);overflow:hidden;
  pointer-events:auto;cursor:pointer;
  border-bottom:1px solid var(--kr-line);
  transition:height .45s cubic-bezier(.22,.61,.36,1)}
/*  AND THIS ONE RULE IS THE WHOLE OPEN/COLLAPSE MECHANIC.
 *
 *  It is scoped to .kr-v1 now, which the rail only wears under ?railv1=1.
 *  Without it every slot stands at --kr-shut and the height transition above
 *  never fires, because nothing ever changes a height.  Everything else that
 *  served the mechanic is gone or scoped with it: the word that waited for
 *  its section to open (.kr-t), the step ticks that only appeared in the open
 *  slot, and arm()'s "the section you were in closes".                   */
.kr-rail.kr-v1 .kr-slot.on,.kr-rail.kr-v1 .kr-slot.kr-busy{height:var(--kr-open)}
/*  THE SLOT BEING WAITED ON IS THE ONLY LIVE THING ON THE PAGE.
 *
 *  A jump to the About is up to 5.5 s of a room building behind a black
 *  veil, and for that whole time the only moving pixel the reader has is
 *  this one.  So the ink's own edge gets a hairline while it is filling --
 *  the same ink, at full strength, one pixel of it -- and the rest of the
 *  rail steps back so the eye is not asked to choose.                  */
/*  AND IT GETS A GROUND FOR THOSE SECONDS, WHICH IS NOT DECORATION.
 *
 *  The rail is transparent by design -- it is furniture over whatever scene
 *  is running.  That holds while it is only type, and it does not hold for
 *  a gauge: the one jump long enough to need one is 04, and what fills that
 *  wait is the About's ARRIVAL FILM, which is a lit darkroom in warm orange.
 *  Measured by looking: at 36% and 57% full the pour is there in the DOM and
 *  invisible on the screen, and so are three of the four labels.  Pale ink
 *  on a pale moving picture is not a gauge.
 *
 *  So the rail lays its own ground down while it is waiting, and takes it
 *  away again -- 180 ms, the same length as the dimming, so the two read as
 *  one gesture.  It is the page's own ground colour, not a grey card.   */
.kr-rail.kr-going{background:var(--kr-scrim)}
/*  THE WORDMARK STEPS BACK WITH THE REST OF IT.  It is a fifth control on
 *  this layer now, and "the rest of the rail steps back so the eye is not
 *  asked to choose" is not true of a rail with one thing still at full
 *  strength -- least of all the brightest thing on it.                  */
.kr-rail.kr-going .kr-slot:not(.kr-busy),.kr-rail.kr-going .kr-wm{
  opacity:.42;transition:opacity .2s ease}
.kr-slot.kr-busy .kr-pour{box-shadow:0 1px 0 0 var(--kr-ink)}
.kr-slot.kr-busy{cursor:progress}
/*  ---- V2: THE INK'S EDGE IS THE HANDLE, SO IT IS DRAWN AS AN EDGE ------
 *
 *  "그 게이지가 그쪽까지 차고" -- the ink is the reading position now, and
 *  the owner's second complaint about the first build was that they could
 *  not tell there was anything to grab even KNOWING there was.  So the edge
 *  gets a cap: one pixel of the PAPER WHITE at the bottom of the pour, which
 *  is the brightest line on the rail and the only horizontal thing on a
 *  column of vertical type.  It is the same gesture ORYZO's own handle makes
 *  (measured off the owner's clip: a flat cream bar, ~19% of the track, at
 *  the window edge, no rounding) reduced to our grammar -- we fill rather
 *  than float a thumb, so what they have as a bar we have as a lip.
 *
 *  It rides .on, which is the slot holding the edge: a full slot behind the
 *  reader has no edge in it and a slot ahead has none either.  At k = 0 the
 *  pour is 0px tall and the shadow still draws, which is correct -- the
 *  reader is at the top of that section and the line says so.
 *
 *  NO TOOLTIP, NO LABEL, NO HUD.  The cursor and this line are the entire
 *  affordance, on purpose.                                              */
.kr-rail:not(.kr-v1) .kr-slot.on .kr-pour{box-shadow:0 1px 0 0 var(--kr-fg)}
/*  THE INK CARRIES THE INVERTED LABEL AS A CHILD, and that is not a detail.
 *  Clipping the second copy with a percentage clips it against ITS OWN box,
 *  while the ink's height is a percentage of the SLOT -- two rulers for one
 *  edge, and between them a band that is inked but whose letters have not
 *  flipped.  Nothing computes the boundary here: the ink is a box with
 *  overflow hidden and the edge that cuts the letters is its own edge.  */
.kr-pour{position:absolute;left:0;right:0;top:0;height:0;overflow:hidden;
  background:var(--kr-ink)}
/*  The step boundaries live ABOVE the ink, not inside it, so a tick stays
 *  visible on both sides of the pour -- inside it they would be swallowed
 *  the moment the ink passed them, which is exactly when they matter.  */
.kr-steps{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;
  opacity:0;transition:opacity .3s ease .1s}
.kr-slot.on .kr-steps{opacity:1}
/*  CLEAR OF THE TEXT.  The label is 13px of type centred in a 40px rail, so
 *  it occupies roughly 34%..66% -- a tick drawn across the full width lands
 *  on the letters and reads as a strikethrough.  A short mark at the left
 *  edge divides the ink without touching the word.                     */
.kr-steps i{position:absolute;left:10%;right:70%;height:1px;
  background:var(--kr-lab);opacity:.55}
.kr-lab{position:absolute;top:11px;left:50%;transform:translateX(-50%);
  font-size:var(--kr-size);font-weight:${x.weight};letter-spacing:${x.track};
  text-transform:uppercase;color:var(--kr-lab)}
/*  THE WORD DOES NOT WAIT FOR ITS SECTION ANY MORE.
 *
 *  This was opacity 0 until the slot opened, so three quarters of the
 *  navigation was numbers -- 01, 02, 03, 04 -- and the only way to learn
 *  what 04 was, was to arrive there.  The owner asked for the word beside
 *  the number and he is right: a menu whose items are numbered but not
 *  named is a menu you have to have read before.
 *
 *  The number keeps a little more ink than the word, so the list still
 *  READS as an index rather than as four titles down the edge.         */
.kr-lab .kr-n{opacity:1}
.kr-lab .kr-t{opacity:.78;transition:opacity .26s ease .04s}
.kr-slot.on .kr-lab .kr-t,.kr-slot.kr-busy .kr-lab .kr-t{opacity:1}
.kr-over{color:var(--kr-on)}
.kr-pour .kr-over .kr-t{opacity:1}
/*  ---- HELD: THE RAIL BECOMES A RULER --------------------------------
 *
 *  "마우스로 잡고 빠르게 그 구간으로 스캔해서 가는 거."
 *
 *  A scrubber needs a track whose geometry does not move under the hand.
 *  The list does not have one: the section you are in is 206px and the other
 *  three are 118, so the moment the pour crosses a boundary every box below
 *  it slides by 88px and the reader is suddenly holding a different section.
 *  So while it is held all four are the same height -- the rail reads as a
 *  ruler for exactly as long as it is one -- and every position is measured
 *  off the real boxes rather than computed, so this rule and the mapping
 *  cannot drift apart.
 *
 *  The ground comes down (the same scrim the gauge uses, so held and waiting
 *  are one family), the labels all come up to full because any of them may
 *  be the one being chosen, and a hairline marks the scrub head at the
 *  pointer.  No transition anywhere: this is direct manipulation and the
 *  only correct latency for it is none.                                  */
/*  THE WHOLE COLUMN IS THE TRACK, not the four anchors.  .kr-rail is
 *  pointer-events:none by design (it is furniture over a scene) and only the
 *  slots ever turned it back on, so a hand that grabbed the rail two pixels
 *  above 01 -- in the dots -- was grabbing the page behind it.  Measured:
 *  the first pointerdown of every drag went through and the drag never
 *  started.  The list box IS the menu; it may have the pointer.         */
.kr-list{touch-action:none;user-select:none;-webkit-user-select:none}
.kr-rail.kr-scan .kr-list{pointer-events:auto}
/*  AND THE SLOTS ARE LINKS, WHICH CHROME OFFERS TO DRAG.
 *  Press on an anchor and move, and the browser starts its own link drag --
 *  which fires pointercancel, which ended every scan on its first pixel.
 *  Measured: the drag worked when it started in the dots and never when it
 *  started on a word, and the difference was this and nothing else.     */
.kr-rail a{-webkit-user-drag:none}
.kr-rail.kr-drag{background:var(--kr-scrim)}
.kr-rail.kr-drag .kr-slot{height:var(--kr-shut);transition:none;cursor:grabbing}
.kr-rail.kr-drag .kr-lab .kr-t{opacity:1;transition:none}
.kr-rail.kr-drag .kr-steps{opacity:1;transition:none}
.kr-rail.kr-drag .kr-wm{opacity:.42}
.kr-rail.kr-scan .kr-slot{cursor:grab}
.kr-rail.kr-scan .kr-slot:active{cursor:grabbing}
.kr-mark{position:absolute;left:0;right:0;height:1px;background:var(--kr-fg);
  opacity:0;pointer-events:none;transform:translateY(-50%)}
.kr-rail.kr-drag .kr-mark{opacity:.9}
.kr-rail .kr-slot:focus-visible{outline:2px solid var(--kr-ink);outline-offset:-3px}
@media (prefers-reduced-motion:reduce){
  .kr-slot,.kr-lab .kr-t{transition:none}
}
/*  ---- THE WAIT (RAIL_LOADER) -----------------------------------------
 *
 *  Under the rail and over everything else.  z 58: the rooms are 55/56, the
 *  veil 54, the rail 60.  The box is centred in the part of the window the
 *  rail does not cover -- 50% plus half the rail -- so the frame sits where
 *  the rooms centre their own pictures.
 *
 *  visibility follows opacity out, so a loader that has left takes no hit
 *  test and no paint; pointer-events only while it is up, so a press in the
 *  wait lands on the wait and not on a half-built page under it.        */
#kr-load{position:fixed;top:0;right:0;bottom:0;left:0;z-index:58;
  background:${x.ground};opacity:0;visibility:hidden;pointer-events:none;
  transition:opacity .26s ease,visibility 0s linear .26s;cursor:progress;
  font-family:"Archivo",system-ui,sans-serif;-webkit-font-smoothing:antialiased;
  /*  (LOAD_STILL, 2026-09-28) its own line and size, not the page's: the bench's body set a different line-height,
      the caption's box grew, and the centred gate stood 2 px lower on the next page than on the one pressed        */
  font-size:16px;line-height:1.2;letter-spacing:normal}
#kr-load.kl-on{opacity:1;visibility:visible;pointer-events:auto;
  transition:opacity .2s ease}
/*  LOAD_SEE: a hair under 1, so the compositor culls nothing under the
 *  wait -- a room in another process arriving under it (see LOAD_SEE). */
#kr-load.kl-on.kl-see{opacity:.999}
/*  the same fade-in as the transition above, as an animation, so a page
 *  opened mid-fade can start it part of the way through (LOAD_FREE).    */
@keyframes kl-in{from{opacity:0}to{opacity:1}}
/*  ---- THE FIRST BUILD (?loader=1), kept exactly --------------------- */
#kr-load.kl-v1 .kl-box{position:absolute;left:calc(50% + ${x.width/2}px);top:50%;
  width:clamp(180px,16vw,420px);transform:translate(-50%,-50%)}
#kr-load.kl-v1 .kl-frame{position:relative;aspect-ratio:3/2;
  border:1px solid rgba(242,237,228,.24)}
#kr-load.kl-v1 .kl-adv{position:absolute;left:-1px;right:-1px;bottom:-1px;height:1px;
  background:${x.fill};transform-origin:0 50%;transform:scaleX(0);
  animation:kl-adv .9s cubic-bezier(.45,0,.2,1) infinite}
@keyframes kl-adv{0%{transform:scaleX(0);opacity:1}72%{transform:scaleX(1);opacity:1}
  100%{transform:scaleX(1);opacity:0}}
#kr-load.kl-v1 .kl-cap{display:flex;align-items:baseline;margin-top:14px;
  font-size:11px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;
  color:${x.dim};white-space:nowrap}
#kr-load.kl-v1 .kl-n{margin-right:.9em}
#kr-load.kl-v1 .kl-t{opacity:.78}
#kr-load.kl-v1 .kl-c{margin-left:auto;color:${x.ink};letter-spacing:.14em;
  font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){
  #kr-load.kl-v1 .kl-adv{animation:none;transform:scaleX(1);opacity:.5}
}
/*  ---- THE GATE AND THE FILM (the second build, the default) ------------
 *
 *  Everything is in the negative's millimetres: --kl-m is one of them, the
 *  gate is 36 of them wide and 24 high, the film 35 high.  So the holes sit
 *  where they sit on a real strip -- 1.5 mm off the picture, 2 mm tall, 2
 *  mm of rebate outside them -- and the whole thing scales as one object.
 *  21 vw: 403 px at 1920, 538 px at 2560 (was 307 / 410).               */
#kr-load:not(.kl-v1){--kl-w:clamp(230px,21vw,660px);--kl-m:calc(var(--kl-w) / 36)}
#kr-load:not(.kl-v1) .kl-box{position:absolute;left:calc(50% + ${x.width/2}px);top:50%;
  width:var(--kl-w);transform:translate(-50%,-50%)}
#kr-load:not(.kl-v1) .kl-film{position:relative;padding:calc(5.5 * var(--kl-m)) 0}
/*  THE GATE.  It stands still; the film moves.  3:2, one hairline.      */
#kr-load:not(.kl-v1) .kl-frame{position:relative;aspect-ratio:3/2;
  border:1px solid rgba(242,237,228,.24)}
/*  THE REBATES.  Each is a window 4 mm tall that runs two holes past the
 *  gate on either side and fades out there -- a strip, not a box of holes. */
#kr-load:not(.kl-v1) .kl-rb{position:absolute;left:calc(-9.5 * var(--kl-m));
  right:calc(-9.5 * var(--kl-m));height:calc(4 * var(--kl-m));overflow:hidden;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);
  mask-image:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
#kr-load:not(.kl-v1) .kl-rb.kl-top{top:0}
#kr-load:not(.kl-v1) .kl-rb.kl-bot{bottom:0}
/*  THE FILM.  One frame of it longer than its window, KS holes at 4.75 mm,
 *  and pulled down one frame (38 mm = 8 holes) per cycle: a hold, then the
 *  claw.  The pattern repeats every hole, so the end of a pull IS the start
 *  of the next one and the loop has no seam.  Transform only -- it runs on
 *  the compositor while a room's boot holds the main thread.            */
#kr-load:not(.kl-v1) .kl-run{position:absolute;left:0;top:0;height:100%;
  width:calc(100% + 38 * var(--kl-m));
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 475 200' preserveAspectRatio='none'%3E%3Crect x='97.5' width='280' height='200' rx='50' fill='rgb(242,237,228)' fill-opacity='.13'/%3E%3C/svg%3E")
    0 0/calc(4.75 * var(--kl-m)) calc(2 * var(--kl-m)) repeat-x;
  animation:kl-pull ${S.cycle}ms infinite;will-change:transform}
#kr-load:not(.kl-v1) .kl-top .kl-run{background-position-y:100%}
/*  and only while it is up: a loader that has left does not keep a film
 *  running on the compositor for the rest of the page's life.           */
#kr-load:not(.kl-v1):not(.kl-live) .kl-run{animation:none}
@keyframes kl-pull{0%,58%{transform:translate3d(0,0,0);animation-timing-function:cubic-bezier(.6,0,.25,1)}
  100%{transform:translate3d(calc(-38 * var(--kl-m)),0,0)}}
/*  THE WIRE STORY (LOAD_WIRE): one frame of film either side of the gate, faded out toward its ends, under the
 *  gate's hairline and the rebates.                                                                        */
#kr-load:not(.kl-v1) .kl-wire{position:absolute;left:calc(-40 * var(--kl-m));
  top:0;width:calc(100% + 80 * var(--kl-m));height:100%;pointer-events:none;
  -webkit-mask-image:linear-gradient(90deg,transparent 4%,#000 30%,#000 70%,transparent 96%);
  mask-image:linear-gradient(90deg,transparent 4%,#000 30%,#000 70%,transparent 96%)}
/*  THE EDGE PRINT.  The frame counter, where a film carries its own: in
 *  the rebate under the lower holes, small and dim.  A plain numeral, so
 *  it is not a second "03" beside the caption.                          */
/*  THE PAPER BOAT (LOAD_BOAT): a dark ground with two soft lights, its grain a layer of its own that steps a few
 *  pixels with each pull, the caption over the film, and the wire canvas unmasked -- the tin floats outside the
 *  gate on the right and has to be seen whole.                                                                 */
/*  (2026-09-27 밤, 오너: "로딩 배경 더 어둡게, 노이즈 더 약하게") -- #121212 -> #0a0a0a, 빛 덩이 2/3, 입자 .62 -> .36  */
#kr-load.kl-boat{background:radial-gradient(ellipse 55% 45% at 32% 40%,rgba(255,255,255,.022),transparent 70%),
  radial-gradient(ellipse 42% 36% at 76% 24%,rgba(255,255,255,.018),transparent 72%),
  radial-gradient(ellipse 70% 55% at 78% 100%,rgba(0,0,0,.55),transparent 70%),#0a0a0a}
${rn?"#kr-load,#kr-load.kl-boat{background:#040302}":""}
#kr-load.kl-boat::after{content:"";position:absolute;inset:-24px;pointer-events:none;z-index:2;
  background:var(--kl-soft,none);mix-blend-mode:soft-light;opacity:.36;
  transform:translate3d(calc(-1 * var(--kl-gx,0px)),var(--kl-gy,0px),0);transition:transform .42s cubic-bezier(.6,0,.25,1)}
#kr-load.kl-boat:not(.kl-v1) .kl-wire{-webkit-mask-image:none;mask-image:none}
#kr-load.kl-boat:not(.kl-v1) .kl-box{display:flex;flex-direction:column}
#kr-load.kl-boat:not(.kl-v1) .kl-cap{order:-1;justify-content:center;margin:0 0 calc(.2 * var(--kl-m));
  font-size:clamp(14px,1.1vw,26px);font-weight:700;letter-spacing:.3em;color:var(--kwo-d9d3c9, #F2EDE4)}
#kr-load:not(.kl-v1) .kl-c{position:absolute;left:0;bottom:0;height:calc(2 * var(--kl-m));
  display:flex;align-items:center;font-size:max(9px,calc(1.02 * var(--kl-m)));
  font-weight:500;letter-spacing:.1em;color:rgba(242,237,228,.4);
  font-variant-numeric:tabular-nums;line-height:1}
/*  THE CAPTION IS THE RAIL'S TYPE.  Its number and its word, the same caps
 *  and the wordmark's tracking, and it grows with the gate.             */
#kr-load:not(.kl-v1) .kl-cap{display:flex;align-items:baseline;
  margin-top:calc(1.6 * var(--kl-m));
  font-size:clamp(11px,.6vw,16px);font-weight:500;letter-spacing:.22em;
  text-transform:uppercase;color:${x.dim};white-space:nowrap}
#kr-load:not(.kl-v1) .kl-n{margin-right:.9em}
#kr-load:not(.kl-v1) .kl-t{opacity:.78}
@media (prefers-reduced-motion:reduce){
  #kr-load:not(.kl-v1) .kl-run{animation:none}
}
/*  a rail laid down already pressed (a page opened by a jump) is drawn in
 *  its pressed state from its first frame -- no transition INTO it.     */
.kr-rail.kr-now,.kr-rail.kr-now *{transition:none!important}
/*  ---- THE TOP BAR AND ITS OVERLAY (RAIL_BAR, phones only) ---------------
 *
 *  Scoped twice.  The phone shape, min(W, H) <= 500 (the mobile contract),
 *  and .kr-m, which the rail wears only once it has built a bar.  Outside
 *  both, the two new boxes do not render and nothing else is touched.
 *
 *  On a phone the rail's own box goes to nothing -- no column, no rule down
 *  the edge, no scrim when a jump is waiting -- and stays the root the bar
 *  and the overlay hang from, so everything that already shows, hides, fades,
 *  pins and holds the rail (heroui, seam, benchroom, film_bench's still, the
 *  loader's railHold) does the same to the bar without being told.        */
.kr-bar,.kr-ov{display:none}
@media (max-width:500px),(max-height:500px){
  .kr-rail.kr-m{right:auto;bottom:auto;width:0;height:0;border-right:0;background:transparent}
  /*  HIDDEN, NOT display:none.  benchroom.js hands the screen from the
   *  intro's rail to the bench's only when the bench's four slots MEASURE
   *  (8 px or more, one of them inked -- roomRailUp); with no boxes that
   *  never passed and both navigations stood for its 10 s give-up, the
   *  intro's on top taking the taps (measured, 390x844).  So the column
   *  keeps its geometry -- above the top edge now, since the rail's box is
   *  0 tall -- and is neither drawn, hit nor focusable.                    */
  .kr-rail.kr-m .kr-wm,.kr-rail.kr-m .kr-list{visibility:hidden}
  .kr-rail.kr-m .kr-bar{display:flex}
  .kr-rail.kr-m .kr-ov{display:block}
  /*  the loader centres on the whole window: there is no column to clear  */
  #kr-load.kl-m .kl-box{left:50%}
}
/*  THE BAR.  Across the top, 48 px under the safe area, the page's own dark
 *  a hair short of solid and one hairline under it -- the rail's edge, laid
 *  down.  No backdrop-filter: a blur over a GL canvas is a pass a phone pays
 *  for every frame.  Always the dark palette: it is the site's chrome, not
 *  something that changes with the scene under it.  Safe-area aware; a
 *  frame's env() is 0, so the bench copies the top window's in (safeArea). */
.kr-bar{position:fixed;z-index:3;left:0;right:0;top:0;box-sizing:border-box;
  height:calc(48px + var(--kr-sat,env(safe-area-inset-top,0px)));
  padding:var(--kr-sat,env(safe-area-inset-top,0px))
    calc(8px + var(--kr-sar,env(safe-area-inset-right,0px))) 0
    calc(8px + var(--kr-sal,env(safe-area-inset-left,0px)));
  justify-content:space-between;align-items:stretch;
  background:rgba(11,11,11,.96);border-bottom:1px solid rgba(242,237,228,.10);color:${x.ink};
  font-family:"Archivo",system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;
  pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased}
/*  the two controls are the bar's full height, so both are 47 px targets;
 *  the 10 px of padding put the type 18 px in from each edge              */
.kr-rail .kr-bw,.kr-rail .kr-bm{display:flex;align-items:center;box-sizing:border-box;height:100%;margin:0;
  padding:0 10px;border:0;background:transparent;color:${x.ink};text-decoration:none;
  font-family:inherit;text-transform:uppercase;cursor:pointer;
  -webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
.kr-rail .kr-bw:hover,.kr-rail .kr-bm:hover{color:${x.ink};text-decoration:none}
.kr-rail .kr-bw:focus-visible,.kr-rail .kr-bm:focus-visible{outline:2px solid ${x.fill};outline-offset:-6px}
/*  KINORIA: the wordmark's own size, weight and tracking (.kr-wm)          */
.kr-rail .kr-bw{font-size:14px;font-weight:600;letter-spacing:.22em}
.kr-rail .kr-bm{font-size:12px;font-weight:500}
/*  ALL FIVE LABELS IN ONE CELL, ONE SHOWN: the cell is as wide as the widest,
 *  so the right side never moves under the thumb -- not between chapters,
 *  and not when it turns into CLOSE.  Right-aligned, against the mark.     */
.kr-pc{display:grid;justify-items:end;letter-spacing:.14em;margin-right:-.14em}
.kr-pc>span{grid-area:1/1;visibility:hidden}
.kr-pc>span.on{visibility:visible}
.kr-pc .kr-pt{opacity:.78}
/*  two hairlines: the menu.  They cross into an X when it is open.         */
.kr-pg{position:relative;flex:0 0 auto;width:15px;height:10px;margin-left:14px}
.kr-pg i{position:absolute;left:0;right:0;height:1.5px;background:${x.ink};transition:transform .2s ease,top .2s ease}
.kr-pg i:first-child{top:1.5px}
.kr-pg i:last-child{top:7px}
.kr-bar[data-i="-1"] .kr-pc{display:none}
/*  OPEN: no band (barBuild, kr-clear) -- the bar's words and marks carry their own shadow over whatever is under them,
 *  and the hairline goes with the band; the chapter's ink stays, it is the gauge.                                  */
.kr-bar.kr-clear{background:transparent;border-bottom-color:transparent}
.kr-bar.kr-clear .kr-bw,.kr-bar.kr-clear .kr-bm{text-shadow:0 1px 2px rgba(0,0,0,.6),0 0 14px rgba(0,0,0,.45)}
.kr-bar.kr-clear .kr-pg i{box-shadow:0 1px 2px rgba(0,0,0,.55)}
/*  THE INK, ON THE BAR'S OWN HAIRLINE.  The rail's v2 column laid on its
 *  side: the whole stack, behind the reader full, the chapter they are in
 *  to its fraction -- one edge that moves on through the walk and never
 *  jumps back to the start of a chapter (see ONE INK COLUMN, NOT FOUR).    */
.kr-bk{position:absolute;left:0;right:0;bottom:-1px;height:1px;overflow:hidden;pointer-events:none}
.kr-bk i{position:absolute;left:0;top:0;bottom:0;width:100%;background:${x.fill};
  transform-origin:0 50%;transform:scaleX(0)}
/*  (BAR_INK, 2026-09-28) and on the phone it is not drawn at all: absolutely placed, so nothing moves with it  */
.kr-bar.kr-noink .kr-bk{display:none}
/*  OPEN: the right side is the way out                                    */
.kr-rail.kr-open .kr-pc>span.on{visibility:hidden}
.kr-rail.kr-open .kr-pc>span.kr-px{visibility:visible}
.kr-rail.kr-open .kr-pg i:first-child{top:4.25px;transform:rotate(45deg)}
.kr-rail.kr-open .kr-pg i:last-child{top:4.25px;transform:rotate(-45deg)}
/*  THE OVERLAY.  The page's ground, a hair short of opaque (LOAD_SEE: an
 *  opaque full-screen layer lets the compositor cull a cross-origin room
 *  under it; .965 was tried and the hero's white type read through it).
 *  It owns every touch and wheel while it is up -- touch-action none, and
 *  the events stop here (THE MENU'S TOUCHES, in barBuild) -- and a tap on
 *  its empty ground closes it.                                             */
.kr-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2;
  background:rgba(11,11,11,.996);color:${x.ink};
  opacity:0;visibility:hidden;pointer-events:none;
  transition:opacity .16s ease,visibility 0s linear .16s;
  touch-action:none;overscroll-behavior:contain;-webkit-tap-highlight-color:transparent;
  font-family:"Archivo",system-ui,sans-serif;-webkit-font-smoothing:antialiased;
  user-select:none;-webkit-user-select:none}
.kr-rail.kr-m.kr-open .kr-ov{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .2s ease}
/*  an open menu outranks the scene's fade: the reader opened it          */
:root .kr-rail.kr-m.kr-open{opacity:1!important}
/*  THE LIST SITS LOW, as the rail's does, where the thumb is.  KINORIA --
 *  home, the wordmark's job -- is its first line, the four chapters under
 *  it, each one number and one word, the number where the rail puts it.   */
.kr-ol{position:absolute;margin:0;padding:0;list-style:none;
  left:calc(20px + var(--kr-sal,env(safe-area-inset-left,0px)));
  right:calc(20px + var(--kr-sar,env(safe-area-inset-right,0px)));
  bottom:calc(26px + var(--kr-sab,env(safe-area-inset-bottom,0px)));
  border-top:1px solid rgba(242,237,228,.16)}
.kr-ol li{margin:0;padding:0}
.kr-oi{position:relative;display:flex;align-items:center;min-height:92px;box-sizing:border-box;
  padding:14px 0;text-decoration:none;color:inherit;cursor:pointer;
  border-bottom:1px solid rgba(242,237,228,.16);-webkit-tap-highlight-color:transparent}
.kr-rail .kr-oi:focus-visible{outline:2px solid ${x.fill};outline-offset:-2px}
.kr-on{flex:0 0 48px;align-self:flex-start;padding-top:5px;
  font-size:12px;font-weight:500;letter-spacing:.22em;color:${x.dim}}
.kr-ot{flex:1 1 auto;font-size:clamp(34px,12vw,52px);font-weight:700;line-height:1;
  letter-spacing:.01em;text-transform:uppercase;opacity:.62}
.kr-oi.on .kr-ot{opacity:1}
/*  the one you are in: the site's point colour, the dark-ground value    */
.kr-od{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#6EAB72;visibility:hidden}
.kr-oi.on .kr-od{visibility:visible}
/*  the ink: the rail's column, laid down the list -- behind you full, the
 *  chapter you are in filled to where you are, the rest empty             */
.kr-ob{position:absolute;left:0;right:0;bottom:-1px;height:1px;overflow:hidden;pointer-events:none}
.kr-ob i{position:absolute;left:0;top:0;bottom:0;width:100%;background:${x.fill};
  transform-origin:0 50%;transform:scaleX(0)}
/*  HOME: the wordmark where the numbers stand, and what it does on the
 *  right -- a line of its own, not a fifth chapter                        */
.kr-oi.kr-oh{min-height:68px}
.kr-oi.kr-oh .kr-ot{font-size:clamp(20px,6vw,26px);font-weight:600;letter-spacing:.22em;opacity:1}
.kr-oi.kr-oh .kr-on{order:2;flex:0 0 auto;align-self:center;padding-top:0;margin-right:-.22em}
/*  LYING DOWN (390 tall): two columns, KINORIA across both.  Usable, not
 *  designed -- the contract asks nothing more of a phone on its side.     */
@media (max-height:500px) and (min-width:501px){
  .kr-ol{display:grid;grid-template-columns:1fr 1fr;column-gap:28px;bottom:calc(14px + var(--kr-sab,env(safe-area-inset-bottom,0px)))}
  .kr-ol li.kr-ohl{grid-column:1/-1}
  .kr-oi{min-height:74px;padding:10px 0}
  .kr-oi.kr-oh{min-height:52px}
  .kr-ot{font-size:clamp(26px,7.4vh,34px)}
  .kr-oi.kr-oh .kr-ot{font-size:18px}
}
/*  -- THE MENU FROM THE RIGHT (kr-side, MENU_SIDE; 2026-09-26 afternoon, oryzo.ai's phone menu in the site's colours) --
 *  THE PILL: a dot and MENU in a dashed hairline on the bar's right, solid paper with CLOSE while the menu is up --
 *  both words in one cell, so the pill does not change width under the thumb.  Their cream is the site's paper
 *  #F2EDE4, their brown the ground #0B0B0B, and their neutral dot the site's point green.  A breath of the ground
 *  inside the dashes: the bar has no band (kr-clear) and the pill stands on whatever scene is under it.          */
.kr-rail.kr-side .kr-bm{padding:0 8px}
.kr-bright{display:flex;align-items:stretch;height:100%}
/*  (2026-09-29 밤, the parity audit) scoped to the phone shape like every other .kr-m rule: outside it, a window once
 *  narrowed to a phone and widened again kept the column's sound toggle hidden for good (.kr-m is never taken off).
 *  ?dzsndscope=0 = unscoped, as before.  */
${sn?"@media (max-width:500px),(max-height:500px){.kr-rail.kr-m .kr-snd{display:none}}":".kr-rail.kr-m .kr-snd{display:none}"}
.kr-sndb{display:flex;align-items:center;justify-content:center;height:100%;box-sizing:border-box;margin:0;padding:0 2px 0 8px;
  background:transparent;border:0;cursor:pointer;color:${x.ink};-webkit-appearance:none;appearance:none;
  -webkit-tap-highlight-color:transparent}
.kr-sndb .kr-sbw{display:flex;align-items:center;justify-content:center;width:30px;height:30px;box-sizing:border-box;
  border-radius:50%;border:1px dashed rgba(242,237,228,.8);background:rgba(11,11,11,.22)}
.kr-rail.kr-side.kr-open .kr-sndb{opacity:.3;pointer-events:none}
.kr-pp{display:inline-flex;align-items:center;column-gap:7px;height:30px;box-sizing:border-box;
  padding:0 13px 0 12px;border-radius:15px;border:1px dashed rgba(242,237,228,.8);background:rgba(11,11,11,.22);
  font-size:11px;font-weight:600;letter-spacing:.12em;line-height:1;
  transition:background-color .18s ease,border-color .18s ease,color .18s ease}
.kr-pd{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:#6EAB72}
.kr-pw{display:grid;justify-items:start;margin-right:-.12em}
.kr-pw>span{grid-area:1/1}
.kr-pw .kr-pk{visibility:hidden}
.kr-rail.kr-side.kr-open .kr-bar .kr-bm{text-shadow:none}
.kr-rail.kr-side.kr-open .kr-pp{background:${x.ink};border:1px solid ${x.ink};color:#0B0B0B}
.kr-rail.kr-side.kr-open .kr-pw .kr-pm{visibility:hidden}
.kr-rail.kr-side.kr-open .kr-pw .kr-pk{visibility:visible}
/*  the wordmark goes under the dimming with the page; a tap there is a tap outside (barBuild)                    */
.kr-rail.kr-side .kr-bw{transition:opacity .3s ease}
.kr-rail.kr-side.kr-open .kr-bw{opacity:.3}
/*  THE GROUND: the page dimmed, not hidden -- the reader sees where they will be put back                         */
.kr-rail.kr-side .kr-ov{background:rgba(11,11,11,.62);transition:opacity .3s ease .06s,visibility 0s linear .38s}
.kr-rail.kr-side.kr-m.kr-open .kr-ov{transition:opacity .28s ease}
/*  THE PANEL: 72% of the width from the right, the ground a hair short of solid (LOAD_SEE's .996 -- the hero's
 *  white type must not read through it).  In on an ease-out cubic of .46 s -- theirs, measured off the video: 45% of
 *  the way at 0.1 s, 76% at 0.2, 94% at 0.3 -- out on a short ease-in; the words ride in with it on a slower ease,
 *  so they arrive a beat after the panel's edge.                                                                   */
.kr-sp{position:absolute;top:0;right:0;bottom:0;width:min(72vw,420px);box-sizing:border-box;display:flex;flex-direction:column;
  padding:calc(48px + var(--kr-sat,env(safe-area-inset-top,0px))) calc(22px + var(--kr-sar,env(safe-area-inset-right,0px)))
    calc(26px + var(--kr-sab,env(safe-area-inset-bottom,0px))) 26px;
  background:rgba(11,11,11,.996);transform:translate3d(100%,0,0);transition:transform .3s cubic-bezier(.32,0,.67,0)}
.kr-rail.kr-m.kr-open .kr-sp{transform:none;transition:transform .46s cubic-bezier(.33,1,.68,1)}
.kr-rail.kr-side .kr-ol,.kr-sf{transform:translate3d(40px,0,0);transition:transform .3s cubic-bezier(.32,0,.67,0)}
.kr-rail.kr-side.kr-m.kr-open .kr-ol,.kr-rail.kr-m.kr-open .kr-sf{transform:none;transition:transform .62s cubic-bezier(.33,1,.68,1)}
/*  THE WORDS: the way in and the four chapters, one big word each, all in the paper; the one you are in is
 *  underlined in dashes, as theirs is.  No numbers, no dot, no ink here -- the bar's hairline still carries the ink.  */
.kr-rail.kr-side .kr-ol{position:static;flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;
  margin:0 0 7vh;border-top:0}
.kr-rail.kr-side .kr-oi,.kr-rail.kr-side .kr-oi.kr-oh{display:flex;min-height:0;padding:3px 0 8px;border-bottom:0}
.kr-rail.kr-side .kr-on,.kr-rail.kr-side .kr-od,.kr-rail.kr-side .kr-ob{display:none}
.kr-rail.kr-side .kr-ot,.kr-rail.kr-side .kr-oi.kr-oh .kr-ot{flex:0 0 auto;padding-bottom:5px;
  font-size:clamp(24px,min(9.4vw,6.8vh),40px);font-weight:700;line-height:1.02;letter-spacing:.005em;opacity:1;
  background:repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px) 0 100%/0 1px no-repeat}
.kr-rail.kr-side .kr-oi.on .kr-ot{background-size:100% 1px}
/*  THE FOOT: who to write to, as theirs has -- the About's own address                                          */
.kr-sf{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-start;row-gap:6px;
  font-size:10.5px;font-weight:500;letter-spacing:.14em;color:rgba(207,199,188,.62)}
.kr-rail .kr-sf a{color:${x.ink};font-size:14px;font-weight:600;letter-spacing:.04em;text-decoration:none;
  -webkit-tap-highlight-color:transparent}
.kr-rail .kr-sf a:focus-visible{outline:2px solid ${x.fill};outline-offset:3px}
${zr?`
.kr-rail.kr-side .kr-sp{--kr-nv:calc(min(72vw, 420px) / 259.2);--kr-nvh:calc(100svh / 642);padding-left:calc(34.4 * var(--kr-nv))}
.kr-rail.kr-side .kr-sp::before{content:"";position:absolute;left:calc(7.2 * var(--kr-nv));top:calc(53.33 * var(--kr-nvh));bottom:0;
  width:calc(10 * var(--kr-nv));pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='22.667' viewBox='0 0 10 22.667'%3E%3Crect width='10' height='14.333' rx='1' fill='%23111010'/%3E%3C/svg%3E") 0 0/calc(10 * var(--kr-nv)) calc(22.667 * var(--kr-nv)) repeat-y}
.kr-rail.kr-side .kr-sq{flex:0 0 auto;margin:calc(23.6 * var(--kr-nvh)) 0 0 calc(2.3 * var(--kr-nv));padding:0;color:#847F79;font-weight:700;
  font-size:calc(25.5 * var(--kr-nv));line-height:1.11;letter-spacing:-.0065em}
.kr-rail.kr-side .kr-ol{justify-content:flex-start;margin:calc(99.2 * var(--kr-nvh)) 0 0}
`:""}
${an?`
/*  (2026-09-29 밤, the parity and interruption audits) A PHONE ON ITS SIDE (300-390 tall with the browser's bar): the
 *  headline, its gap and five 24 px lines ran past the foot and ABOUT could not be reached -- the panel does not scroll
 *  (its touchmove is cancelled).  Everything takes the height's share there; upright nothing changes.
 *  ?dzmmenuland=0 = as before.  */
@media (max-height:500px) and (min-width:501px){
  .kr-rail.kr-side .kr-sq{font-size:min(calc(25.5 * var(--kr-nv)), 6.8vh);margin-top:2vh}
  .kr-rail.kr-side .kr-ol{margin-top:3vh}
  .kr-rail.kr-side .kr-oi,.kr-rail.kr-side .kr-oi.kr-oh{padding:1px 0 4px}
  .kr-rail.kr-side .kr-ot,.kr-rail.kr-side .kr-oi.kr-oh .kr-ot{font-size:min(clamp(24px,min(9.4vw,6.8vh),40px), 6.2vh);padding-bottom:3px}
  .kr-sf{row-gap:3px}
}`:""}
@media (prefers-reduced-motion:reduce){
  .kr-ov,.kr-rail.kr-m.kr-open .kr-ov,.kr-pg i{transition:none}
  .kr-rail.kr-side .kr-ov,.kr-sp,.kr-rail.kr-side .kr-ol,.kr-sf,.kr-pp,.kr-rail.kr-side .kr-bw{transition:none!important}
}
`,Ut="__kinoriaRail",Cr="__kinoriaRailSheet";function _r(D,j,A){try{const p=window.top,U=p.__kva;if(U)U.track(D,j,A);else{const C=p.__kvaQ||(p.__kvaQ=[]);C.length<40&&C.push([D,j,A])}}catch{}}function fn(D={}){const j=globalThis;if(j[Ut]&&!D.force)return j[Ut];const A=D.sections||en;if(!j[Cr]){const e=document.createElement("style");if(e.textContent=Wt,document.head.appendChild(e),!e.sheet||e.sheet.cssRules.length<12)throw new Error(`[rail] stylesheet came out with ${e.sheet?e.sheet.cssRules.length:0} rules`);j[Cr]=!0}const p=document.createElement("nav");p.className="kr-rail"+(He?" kr-v1":"")+(bt?" kr-scan":""),p.setAttribute("aria-label","KINORIA");const U=document.createElement("a");U.className="kr-wm kr-v",U.textContent=D.wordmark||"KINORIA",p.appendChild(U);const C=document.createElement("div");C.className="kr-list",C.insertAdjacentHTML("beforeend",'<div class="kr-dots kr-v">······</div>'),p.appendChild(C);const Hr=Kt("kr-snd");p.appendChild(Hr);function wt(){try{if(window.top!==window&&window.top.__ksnd)return window.top.__ksnd}catch{}return window.__ksnd||null}function Gt(){try{return localStorage.getItem("kinoria.sound")!=="off"}catch{return!0}}function Kt(e){const r=document.createElement("button");r.type="button",r.className=e,r.hidden=!0,r.innerHTML=e==="kr-sndb"?'<span class="kr-sbw"><span class="kr-sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>':'<span class="kr-sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';const n=()=>{const l=wt(),h=l&&"audible"in l?l.audible:Gt();r.setAttribute("aria-pressed",h?"true":"false"),r.setAttribute("aria-label",h?"Sound on":"Sound off"),r.title=h?"Sound on":"Sound off"};n();const t=l=>l.stopPropagation();for(const l of["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","dblclick"])r.addEventListener(l,t);r.addEventListener("click",l=>{if(l.preventDefault(),l.stopPropagation(),Or){let d=1;try{for(let u=r;u&&u.nodeType===1;u=u.parentElement){const L=getComputedStyle(u);if(L.display==="none"||L.visibility==="hidden"){d=0;break}d*=+L.opacity}}catch{}if(d<.35)return}const h=wt();if(h&&"audible"in h){const d=Date.now()-(h.unlockedAt||0)<900;h.audible&&!d?h.setEnabled(!1):h.setEnabled(!0,!0)}else if(h)h.toggle();else try{localStorage.setItem("kinoria.sound",Gt()?"off":"on")}catch{}n()}),addEventListener("storage",l=>{l.key==="kinoria.sound"&&n()});let o=0;const a=()=>{const l=wt();if(l){r.hidden=!1,n();try{l.onChange(()=>n())}catch{}return}++o<40&&setTimeout(a,400)};return a(),r}p.style.opacity=D.fade===void 0?"0":String(D.fade);const g={el:p,onJump:null};let s=null;const yt={5199:1,5207:1,5186:1,5300:1},Yt=()=>window.__kaddr?window.__kaddr.href:location.href,jt=e=>e&&window.__kaddr?window.__kaddr.pretty(e):e,Xe=e=>{window.__kaddr?window.__kaddr.go(e):location.href=e};function vt(e){let r=(D.go||x.go)[e];return r?(e===0&&Tr&&!/[?&]resume=/.test(r)&&(r+=(r.includes("?")?"&":"?")+"resume=details"),e===1&&Mr&&!D.go&&!/[?&]room=/.test(r)&&(r+=(r.includes("?")?"&":"?")+"room=shot"),(yt[location.port]?"http://127.0.0.1:5178":"")+r):null}const z=A.map((e,r)=>{const n=`<span class="kr-n">${e.n}</span><span class="kr-t"> ${e.t}</span>`,t=document.createElement("a");t.className="kr-slot",t.draggable=!1,t.href=D.href?D.href(e,r):jt(vt(r))||"#";const o=e.steps>1?'<div class="kr-steps">'+Array.from({length:e.steps-1},(a,l)=>`<i style="top:${((l+1)/e.steps*100).toFixed(3)}%"></i>`).join("")+"</div>":"";return t.innerHTML=`<div class="kr-lab kr-v">${n}</div><div class="kr-pour"><div class="kr-lab kr-v kr-over">${n}</div></div>`+o,t.addEventListener("click",a=>{a.preventDefault(),Re(r,e)}),C.appendChild(t),{el:t,pour:t.querySelector(".kr-pour")}});if(z.length&&(U.href=je&&qt?jt((yt[location.port]?"http://127.0.0.1:5178":"")+x.home+($t?"?resume=hero":"")):z[0].el.getAttribute("href"),U.addEventListener("click",e=>{e.preventDefault(),je?Ot():Re(0,A[0])})),je)for(const e of["pointerdown","pointerup","mousedown","mouseup","click","keydown"])p.addEventListener(e,r=>r.stopPropagation());if(T("dzrailblur")!=="0"){let e=!1;p.addEventListener("pointerdown",r=>{e=r.pointerType==="mouse"},!0),addEventListener("pointerup",()=>{e&&(e=!1,setTimeout(()=>{const r=document.activeElement;r&&r!==document.body&&p.contains(r)&&typeof r.blur=="function"&&r.blur()},0))},!0)}(D.mount||document.body).appendChild(p);const Pr=()=>z.reduce((e,r)=>{const n=r.el.querySelector(".kr-lab");return Math.max(e,n?n.getBoundingClientRect().height:0)},0);let xt=0,Xt=x.shut,Vt=1;function Fr(){if(xt=0,!z.length||!p.isConnected)return;const e=Rr();p.style.zoom=e>1?e.toFixed(4):"",p.style.setProperty("--kr-size",x.size+"px");const r=Math.max(220,innerHeight/e-x.foot-30-150);for(let n=0;n<2;n++){const t=Pr()/e;if(!t)return;const o=Math.ceil(t+20),a=Math.max(x.open,o+60),l=He?(A.length-1)*o+a:A.length*o;if(l<=r||n){Xt=o,Vt=e,p.style.setProperty("--kr-shut",o+"px"),p.style.setProperty("--kr-open",Math.min(a,Math.max(o+20,r-(A.length-1)*o))+"px");return}const h=Math.max(9,x.size*(r/l));p.style.setProperty("--kr-size",h.toFixed(2)+"px")}}const Ve=()=>{xt||(xt=requestAnimationFrame(Fr))};Ve(),addEventListener("resize",Ve);try{document.fonts&&document.fonts.ready.then(Ve),document.fonts&&document.fonts.addEventListener("loadingdone",Ve)}catch{}for(const e of[150,450,1200,3e3,6e3])setTimeout(Ve,e);let q=-2,ce=-1,te=null,me=null,Je=-1,Oe=0,Et=0,ot=!1,Tt=-1,At=0;const Jt=z.map(()=>({on:null,h:""})),Mt=()=>Math.max(1,Math.min(1e3,Math.round(Xt*Vt*(devicePixelRatio||1))));function Qt(e,r){const n=Mt();z.forEach((t,o)=>{const a=o===e,l=Jt[o];l.on!==a&&(l.on=a,t.el.classList.toggle("on",a),t.el.setAttribute("aria-current",a?"true":"false"));const h=o<e?1:a?r:0,d=`${(Math.round(h*n)/n*100).toFixed(3)}%`;l.h!==d&&(l.h=d,t.pour.style.height=d)}),s&&(s.i=e,s.k=r,s.bar&&ut(e,r))}function Zt(){Oe&&(cancelAnimationFrame(Oe),Oe=0)}function er(){const e=A.length,r=te>=Je&&te<=Je+1?Je:Math.max(0,Math.min(e-1,Math.floor(te)));Qt(r,Math.max(0,Math.min(1,te-r)))}function tr(e){if(Oe=0,me===null||te===null)return;const r=Math.max(0,Math.min(34,e-Et));Et=e;let n=te+(me-te)*(1-Math.exp(-r/tn));Math.abs(me-n)<.5/Mt()&&(n=me),te=n,er(),n!==me&&(Oe=requestAnimationFrame(tr))}function at(e,r){if(_e){if(e>=1&&te!==null&&te>=1){if(Je=e,me=e+r,Math.abs(me-te)<.5/Mt()){Zt(),te=me,er();return}Oe||(Et=performance.now(),Oe=requestAnimationFrame(tr));return}if(Zt(),te=e<0?null:e+r,me=te,Je=e,e>=1){Qt(e,r);return}for(const n of Jt)n.on=null,n.h=""}z.forEach((n,t)=>{const o=t===e;n.el.classList.toggle("on",o),n.el.setAttribute("aria-current",o?"true":"false");const a=He?o?r:0:t<e?1:o?r:0;n.pour.style.height=`${(a*100).toFixed(2)}%`}),s&&(s.i=e,s.k=r,s.bar&&ut(e,r))}g.at=(e,r=0)=>{const n=Math.max(-1,Math.min(A.length-1,e|0)),t=Math.max(0,Math.min(1,r));if(be>=0){Lt=[n,t];return}if(m){m.pend=[n,t],n===m.i&&(m.saw=!0);return}_e&&ot||n===q&&Math.abs(t-ce)<.002||(q=n,ce=t,at(n,t))},g.prog=(e,r=0)=>{if(!_e)return!1;const n=Math.max(-1,Math.min(A.length-1,e|0)),t=Math.max(0,Math.min(1,+r||0));return ot=!0,Tt=n,At=t,be>=0||m||(q=n,ce=t,at(n,t)),!0},g.ticks=(e,r)=>{const n=_e&&z[e|0];if(!n||!Array.isArray(r))return!1;let t=n.el.querySelector(".kr-steps");return t||(t=document.createElement("div"),t.className="kr-steps",n.el.appendChild(t)),t.innerHTML=r.filter(o=>o>0&&o<1).map(o=>`<i style="top:${(o*100).toFixed(3)}%"></i>`).join(""),!0},g.progState=()=>({on:_e,fed:ot,i:Tt,k:+At.toFixed(4),shown:te===null?null:+te.toFixed(4),target:me===null?null:+me.toFixed(4),easing:!!Oe,barInk:Ft});let m=null,be=-1,Lt=null;const rr=e=>.93*(1-Math.exp(-2.4*e/Ye.fill));function ye(e){if(!m)return;cancelAnimationFrame(m.raf),clearTimeout(m.ask),clearTimeout(m.give),clearTimeout(m.hold);const r=m.pend,n=m.i;m=null,p.classList.remove("kr-going"),z[n].el.classList.remove("kr-busy"),e!==!1&&(q=-2,_e&&ot?g.prog(Tt,At):g.at(r?r[0]:q,r?r[1]:0))}function nr(){if(!m)return;const e=Date.now()-m.t0;if(m.landing){const r=Math.min(1,(Date.now()-m.landing)/Ye.land),n=m.from+(1-m.from)*r;if(z[m.i].pour.style.height=`${(n*100).toFixed(2)}%`,r>=1){m.hold=setTimeout(()=>ye(),140);return}}else z[m.i].pour.style.height=`${(rr(e)*100).toFixed(2)}%`;m.raf=requestAnimationFrame(nr)}function it(e,r){m&&ye(!1);const n=!He;m={i:e,t0:Date.now(),raf:0,ask:0,give:0,hold:0,keep:n,pend:n?[e,Math.max(0,Math.min(1,r||0))]:q>=-1?[q,ce]:null,saw:!1,landing:0,from:0},p.classList.add("kr-going"),z.forEach((t,o)=>{const a=o===e;t.el.classList.toggle("kr-busy",a),n||(t.el.classList.toggle("on",a),t.el.setAttribute("aria-current",a?"true":"false"),t.pour.style.height="0.00%")}),n?(q=-2,at(m.pend[0],m.pend[1]),q=m.pend[0],ce=m.pend[1]):m.raf=requestAnimationFrame(nr),m.give=setTimeout(()=>ye(),Ye.give)}function or(){if(!m||m.landing)return!1;if(m.keep){const n=Math.max(0,Ye.least-(Date.now()-m.t0));return m.landing=Date.now(),m.hold=setTimeout(()=>ye(),n),!0}const e=Math.max(0,Ye.least-(Date.now()-m.t0)),r=()=>{!m||m.landing||(m.from=rr(Date.now()-m.t0),m.landing=Date.now())};return e?m.hold=setTimeout(r,e):r(),!0}let st;function Qe(){const e=[],r=new Set,n=t=>{try{const o=t&&t.__railRoute;o&&!r.has(o)&&(r.add(o),e.push(o))}catch{}};n(window);try{parent!==window&&n(parent)}catch{}try{top!==window&&top!==parent&&n(top)}catch{}return st===void 0&&(st=$r()),st&&e.push(st),e}function ar(e,r,n){if(!Pt)return!1;for(const t of Qe())if(typeof t.go=="function")try{if(t.go(e,r||0,!!n)===!0)return!0}catch(o){console.error("[rail] route.go threw",o)}return!1}function ir(e,r){if(!Pt)return!1;for(const n of Qe())if(typeof n.seek=="function")try{if(n.seek(e,r)===!0)return!0}catch(t){console.error("[rail] route.seek threw",t)}return!1}function $r(){const e=()=>{try{return window.__seam}catch{return null}};if(!e())return null;const r=o=>{const a=e();return a?(a.stmT_(1),a.detT_(Math.max(0,Math.min(1,o))),a.expT_(0),!0):!1},n=()=>{const o=e(),a=(()=>{try{return window.__baked}catch{return null}})();if(!o||!a)return!1;let l=null;try{l=o.state}catch{return!1}return a.printT<0&&!(a.preT>=0)&&!(l&&(l.released||l.room))},t=()=>{if(!(!je||!n()))try{const o=window.__baked.playGesture();o&&o.catch&&o.catch(a=>console.error("[rail] shutter",a))}catch(o){console.error("[rail] shutter threw",o)}};return{where:()=>e()?0:-1,home:()=>n(),seek:(o,a)=>o===0?r(a):!1,enter:o=>o===0?r(0):!1,go:(o,a)=>{if(o!==0)return!1;const l=e();return Tr&&l&&typeof l.startDetails=="function"&&!(a>0)?l.startDetails():(t(),r(a||0)),g.arrived(0),!0}}}function Re(e,r,n){if(se(),m&&m.i===e&&!m.routed)return;_r("menu_jump",{to:["details","shot","archive","about"][e]||String(e)}),i.i!==e&&(!ne&&i.on?mr(e,!0):g.drawn());const t=e===q;it(e,n);const o=(()=>{try{const u=window.top.__kaddr;return u&&u.on?u:null}catch{return null}})(),a=["details","shot","archive","about"][e];if(o&&a&&o.menu(a),ar(e,n)){m&&(m.routed=!0),o&&a&&!o.menuWrote()&&o.show(a);return}let l=!1;try{l=g.onJump?g.onJump(e,r)===!0:!1}catch(u){console.error("[rail] onJump threw",u)}if(l)return;if(t){or();return}const h=Yt();g.wait(e);const d=ze&&rt&&Ar&&!ne&&!!vt(e);d&&Ie&&!i.on&&(i.still=!0),d&&!i.on&&i.show&&(clearTimeout(i.show),i.show=setTimeout(()=>Ne(!1),Math.max(0,S.early-(Date.now()-m.t0)))),m.ask=setTimeout(()=>{if(!m||m.landing){It(),g.drawn(e);return}if(m.saw||Yt()!==h){It(),g.drawn(e);return}const u=vt(e);if(!u){It(),g.drawn(e),ye();return}if(o&&a&&window.top!==window)try{o.show(a)}catch{}if(!ze){Xe(We(u));return}if(d){i.on||Ne(!1),ur(()=>{lt(u,e),Xe(We(u))});return}if(rt&&!ne){i.on||Ne(!1),lt(u,e),Xe(We(u));return}Ne(!1),setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{lt(u,e),Xe(We(u))})),Math.max(0,i.full-performance.now()))},Ye.ask)}function qr(){const e=[];if(typeof location>"u")return e;const r=o=>{try{for(const a of new URLSearchParams(o||"").keys())a.slice(0,2)==="dz"&&!e.includes(a)&&e.push(a)}catch{}},n=o=>{try{const a=o.performance.getEntriesByType("navigation")[0];return a?new URL(a.name).search:""}catch{return""}},t=o=>{try{const a=o.performance.getEntriesByType("navigation")[0];return!a||new URL(a.name).pathname===o.location.pathname?o.location.search:""}catch{return""}};r(t(window)),r(n(window));try{parent!==window&&(r(t(parent)),r(n(parent)))}catch{}try{top!==window&&top!==parent&&(r(t(top)),r(n(top)))}catch{}return e}function We(e){const r=[],n=["loader","roomguard","roomrail","railhome","railhomefast","raildetailsfast","railaboutback","railorigin","loadwarm","loadxfade","loadfree","loadseam","loadsee","dzmemlo","dzoneroom","dzctx","dzbenchctx","dzerrui","dzbenchshrink","dzwindpark","dzfinderlate","dzdecode","dzarchaa","dztilefree","dzaboutlean","dzaboutpng","dzfinetone","dzreenter","lite","dzlite","dzliteflow","dzlitedpr","dzlitewarm","dzliteshot","dzlite4k","dzliteabout","dzliteprops","dzlitetins","dzfilmpng","dzm","dzmrail"];if(Lr)for(const t of qr())n.includes(t)||n.push(t);for(const t of n){const o=T(t);o!==void 0&&!new RegExp("[?&]"+t.replace(/[^\w]/g,"\\$&")+"=").test(e)&&r.push(encodeURIComponent(t)+"="+encodeURIComponent(o))}return r.length?e+(e.indexOf("?")<0?"?":"&")+r.join("&"):e}function lt(e,r){try{const n=new URL(e,location.href);if(Sr&&n.origin===location.origin&&/\/intro\.html$/.test(n.pathname)){St(n);return}}catch{}if(!(ne||!i.el))try{const n=performance.getEntriesByType("resource").map(o=>o.name).find(o=>/Archivo[^/]*\.woff2(\?|$)/.test(o))||"",t=new URL(e,location.href);if(t.origin!==location.origin||!/film_bench\.html$/.test(t.pathname))return;sessionStorage.setItem("kr-handover",JSON.stringify({t:Date.now(),to:t.pathname,i:r,n:i.n,base:i.base,cycle:S.cycle,css:Wt,font:n,html:p.outerHTML+i.el.outerHTML,...Ie&&i.still?{still:(()=>{try{const o=i.el.querySelector(".kl-wire");return o&&o.width?o.toDataURL("image/png"):""}catch{return""}})()}:{},...rt?{fin:Math.round(Date.now()+Math.max(0,i.full-performance.now())),fade:S.fade}:{}}))}catch{}}function St(e){try{const r=performance.getEntriesByType("resource").map(o=>o.name).find(o=>/Archivo[^/]*\.woff2(\?|$)/.test(o))||"",n=p.cloneNode(!0);n.classList.remove("kr-going","kr-drag","kr-now","kr-open"),n.style.removeProperty("opacity"),n.style.opacity="1",n.querySelectorAll(".kr-slot").forEach((o,a)=>{o.classList.remove("kr-busy"),o.classList.toggle("on",a===0),o.setAttribute("aria-current",a===0?"true":"false")}),n.querySelectorAll(".kr-pour").forEach(o=>{o.style.height="0.00%"});const t=n.querySelector(".kr-bar");if(t){t.dataset.i="0";const o=t.querySelector(".kr-bm");o&&o.setAttribute("aria-expanded","false"),t.querySelectorAll(".kr-pc > span").forEach((l,h)=>l.classList.toggle("on",h===0));const a=t.querySelector(".kr-bk i");a&&(a.style.transform="scaleX(0)")}sessionStorage.setItem("kr-handover-home",JSON.stringify({t:Date.now(),to:e.pathname,css:Wt,font:r,html:n.outerHTML,...Br(e)||{}}))}catch{}}function Br(e){if(!Ir||ne||!i.on||!i.el||i.i!==0||!/[?&]resume=details(&|$)/.test(e.search))return null;let r="";if(Ie&&i.still)try{const n=i.el.querySelector(".kl-wire");r=n&&n.width?n.toDataURL("image/png"):""}catch{r=""}return{load:i.el.outerHTML,i:0,base:i.base,cycle:S.cycle,still:r,...rt?{fin:Math.round(Date.now()+Math.max(0,i.full-performance.now())),fade:S.fade}:{}}}const i={el:null,i:-1,show:0,give:0,on:!1,full:0,n:1,prev:"",base:0,claim:0,claimed:!0,keep:null,past:0},sr=()=>((Math.floor(Date.now()/S.cycle)-i.base)%36+36)%36+1,ie={raf:0,geo:null,fetched:!1},ct=["cartridge","camera","hand","iris","print","ring"],Wr={cartridge:[.34,0,.74,0],camera:[.2,0,1,0],hand:[.18,1.25,1.22,0],iris:[0,0,.66,.35],print:[.5,0,.9,.55],ring:[.42,0,.98,0]};function Ur(){if(ie.geo)return ie.geo;const e={},r=[],n=(t,o)=>r.push(t[0],t[1],t[2],o[0],o[1],o[2]);{const h=(d,u)=>{const L=-.92+1.84*d/14,F=-.62+2*.62*u/10;return[L,F,.16*L*L+.04*F]};for(let d=0;d<=10;d++)for(let u=0;u<14;u++)n(h(u,d),h(u+1,d));for(let d=0;d<=14;d++)for(let u=0;u<10;u++)n(h(d,u),h(d,u+1));for(let d=0;d<14;d++)for(let u=0;u<10;u++)(d+u)%2===0&&n(h(d,u),h(d+1,u+1));e.print=new Float32Array(r),r.length=0}{for(let a=-1;a<=1;a++)for(let l=0;l<16;l++){const h=l/16*Math.PI*2+a*.19,d=h+Math.PI*2/16*.72,u=a*.34-.13,L=u+.26,F=(de,k)=>[Math.cos(de)*.9,k,Math.sin(de)*.9],xe=[F(h,u),F(d,u),F(d,L),F(h,L)];for(let de=0;de<4;de++)n(xe[de],xe[(de+1)%4])}e.ring=new Float32Array(r),r.length=0}if(ie.geo=e,!ie.fetched){ie.fetched=!0;for(const t of["cartridge","camera","hand"])fetch(`/assets/loader/${t}.json`).then(o=>o.ok?o.json():null).then(o=>{if(!o)return;const a=atob(o.data),l=new Int16Array(a.length/2),h=new Float32Array(l.length);for(let d=0;d<l.length;d++)l[d]=(a.charCodeAt(d*2)|a.charCodeAt(d*2+1)<<8)<<16>>16;for(let d=0;d<l.length;d++)h[d]=l[d]/32e3;e[t]=h}).catch(()=>{})}return e}function Gr(e){const r=[],n=(d,u)=>r.push(d[0],d[1],d[2],u[0],u[1],u[2]),a=Math.PI*2;for(const d of[.95,.95*.86])for(let u=0;u<48;u++){const L=u/48*a,F=(u+1)/48*a;n([Math.cos(L)*d,Math.sin(L)*d,0],[Math.cos(F)*d,Math.sin(F)*d,0])}const l=.12+.62*e,h=.9-.5*e;for(let d=0;d<6;d++){const u=d/6*a,L=u+a/6,F=[Math.cos(u+h)*l,Math.sin(u+h)*l,0],xe=[Math.cos(L+h)*l,Math.sin(L+h)*l,0];n(F,xe),n(F,[Math.cos(u)*.95*.86,Math.sin(u)*.95*.86,0])}return new Float32Array(r)}const lr=e=>{let r=e;for(let n=0;n<8;n++){const t=3*(1-r)*(1-r)*r*.6+3*(1-r)*r*r*.25+r*r*r-e,o=3*(1-r)*(1-r)*.6+6*(1-r)*r*(.25-.6)+3*r*r*(1-.25);if(Math.abs(t)<1e-5||!o)break;r=Math.min(1,Math.max(0,r-t/o))}return 3*(1-r)*r*r+r*r*r};function cr(e,r){const n=e.querySelector(".kl-wire");if(!n||ie.raf)return;const t=n.getContext("2d"),o=Ur(),a=[[],[],[]],l=(y,I,E,G,K,oe,N,f)=>{const X=Math.cos(K),ke=Math.sin(K),ae=Math.cos(oe),V=Math.sin(oe),J=Math.cos(N),Q=Math.sin(N),Z=3.2;a[0].length=a[1].length=a[2].length=0;for(let B=0;B<y.length;B+=6){let W=0;const O=[0,0,0,0];for(let re=0;re<2;re++){let De=y[B+re*3],w=y[B+re*3+1],H=y[B+re*3+2];const ue=De*J-w*Q,ge=De*Q+w*J;De=ue,w=ge;const ee=De*X+H*ke,v=-De*ke+H*X;De=ee,H=v;const c=w*ae-H*V,M=w*V+H*ae;w=c,H=M;const $=G*Z/(Z+H);O[re*2]=I+De*$,O[re*2+1]=E-w*$,W+=H}a[W<-.35?0:W<.45?1:2].push(O[0],O[1],O[2],O[3])}const Te=[1,.55,.22];for(let B=0;B<3;B++){const W=a[B];if(W.length){t.globalAlpha=f*Te[B],t.beginPath();for(let O=0;O<W.length;O+=4)t.moveTo(W[O],W[O+1]),t.lineTo(W[O+2],W[O+3]);t.stroke()}}},h=y=>y<=0?0:y>=1?1:y*y*(3-2*y),d=(y,I,E)=>h((y-I)/(E-I)),u=(y,I)=>{const E=S.cycle/1e3,G=(3+.58)*E,K=d(y,1.1*E,1.9*E)*(1-d(y,4.35*E,5.2*E)),oe=d(y,1.45*E,2*E)*(1-d(y,4.6*E,5.35*E)),N=d(y,2*E,3*E)*(1-d(y,3.9*E,4.8*E)),f=y>=G?Math.max(0,1-(y-G)/.55):0;return{up:K,hold:oe,lift:N,flash:f,T:I}},L=Math.PI*2,F=e.querySelector(".kl-bot .kl-run"),xe=()=>{if(window.__klFreeze)return window.__klFreeze;if(Ie&&i.still)return{n:0,ph:0};try{const I=F&&F.getAnimations?F.getAnimations()[0]:null,E=I&&I.currentTime!=null?+I.currentTime:NaN;if(Number.isFinite(E))return{n:Math.floor(E/S.cycle),ph:E%S.cycle/S.cycle}}catch{}const y=Date.now();return{n:Math.floor(y/S.cycle),ph:y%S.cycle/S.cycle}},de={lt:[-102.5,-2],tl:[-23.3,-47.5],tr:[25,-50],rt:[119.2,-2],br:[25,46.7],bl:[-23.3,44]},k=[[-1.7,-31.7],[-10,-30.3],[-12.5,-25.8],[-20,-24.2],[-28.3,-17.5],[-32,-10],[-32.5,-2],[-32,5.8],[-28.3,13.3],[-20,20],[-12.5,21.7],[-10,26.3],[-1.7,28]],Y={x:14.5,y:-2.5,r0:19,r1:10.5},_={pivotX:-12.7,pivotY:[-48,45],inb:19.7,outb:48.7,blade:[33,13],thF:-.594,thC:.62},Ke=[47,67,87,107,127],qe=(()=>{try{return new URLSearchParams(location.search).get("dzloadrings")==="1"}catch{return!1}})(),Ee=[[-180,-125,-73],[50,115,-92],[80,120,70],[-85,-45,97],[145,170,35],[65,75,115]];let vr=-1;const pe=(y,I,E)=>{t.globalAlpha=I*.09,t.lineWidth=E*2.6,t.beginPath(),y(),t.stroke(),t.globalAlpha=I,t.lineWidth=E,t.beginPath(),y(),t.stroke()},Be=(y,I,E)=>{t.globalAlpha=I,t.beginPath(),y(0,0),t.stroke(),t.globalAlpha=I*.45,t.beginPath(),y(.5*E,-.45*E),t.stroke()},Jr=(y,I,E,G,K)=>{t.roundRect?t.roundRect(y,I,E,G,K):t.rect(y,I,E,G)},Qr=(y,I)=>{const E=y/116,G=y/2,K=I/2,oe=36*E,N=24*E,f=oe/400,X=Ie?i.still?0:(performance.now()-(ie.t0||0))/1e3:performance.now()/1e3,ke=w=>G+w*f,ae=w=>K+w*f,{n:V,ph:J}=xe(),Q=J>=.58,Z=Q?lr((J-.58)/.42):0,Te=Q?1:h(J/.58),B=Q?_.thC+(_.thF-_.thC)*Z:_.thF+(_.thC-_.thF)*Te;if(Q&&vr!==V){vr=V;const w=(V*7919%13+13)%13;e.style.setProperty("--kl-gx",(w%5-2)*3+"px"),e.style.setProperty("--kl-gy",(w%3-1)*4+"px")}t.lineJoin="round",t.lineCap="round",t.strokeStyle="#f4f0e8",t.save(),t.beginPath(),t.rect(G-oe/2,K-N/2,oe,N),t.clip(),t.globalAlpha=1,t.fillStyle="#070707",t.fillRect(G-oe/2,K-N/2,oe,N);const W=f;{const w=W*un,H=b=>G+b*w,ue=b=>K+b*w,ge=Q?Math.sin(Math.PI*Z)*3.5:0,ee=Q?-5+5*Z:-5*Te,v=b=>H(b+ge),c=ue,M=[-1,1].map(b=>{const P=_.pivotX,fe=b<0?_.pivotY[0]:_.pivotY[1],le=Math.sin(B),he=b<0?-Math.cos(B):Math.cos(B);return{sgn:b,px:P,py:fe,ux:le,uy:he,hx:P-le*_.inb,hy:fe-he*_.inb,out:Math.atan2(he,le)}}),$=Q?h(Z/.3):J<.35?1-J/.35:0;if($>.01){const b=Q?Z*3:3+J/.35*7;for(const P of M){const fe=P.px+P.ux*(_.outb+8),le=P.py+P.uy*(_.outb+8),he=P.sgn,ft=[[25,P.out+he*.16,P.out+he*1.38,1],[35,P.out+he*.12,P.out+he*1.42,.75],[27,P.out-he*2.81,P.out-he*1.76,.85]];for(const[mt,kt,Ce,Le]of ft)pe(()=>t.arc(v(fe),c(le),(mt+b)*w,Math.min(kt,Ce),Math.max(kt,Ce)),$*.8*Le,Math.max(.8,1.5*w))}}const R=b=>[v(de[b][0]),c(de[b][1])];pe(()=>{t.moveTo(...R("lt")),t.quadraticCurveTo(v(-66),c(-31),...R("tl")),t.quadraticCurveTo(v(0),c(-51.5),...R("tr")),t.quadraticCurveTo(v(74),c(-28),...R("rt")),t.quadraticCurveTo(v(74),c(26),...R("br")),t.quadraticCurveTo(v(0),c(47.5),...R("bl")),t.quadraticCurveTo(v(-66),c(27),...R("lt"))},.96,Math.max(1,2.3*w)),pe(()=>{t.moveTo(...R("lt")),t.lineTo(...R("rt")),t.moveTo(v(-53.3),c(-2)),t.lineTo(...R("tl")),t.moveTo(v(-53.3),c(-2)),t.lineTo(...R("bl")),t.moveTo(...R("tr")),t.lineTo(v(55),c(-2)),t.lineTo(...R("br")),t.moveTo(...R("tr")),t.lineTo(v(14.2),c(-22.5)),t.moveTo(...R("br")),t.lineTo(v(14.2),c(18.3))},.94,Math.max(.9,1.9*w)),pe(()=>{t.moveTo(v(-53.3),c(-2)),t.lineTo(v(-38.3),c(-13.3)),t.moveTo(v(-53.3),c(-2)),t.lineTo(v(-38.3),c(10)),t.moveTo(v(55),c(-2)),t.lineTo(v(35),c(-8.3)),t.moveTo(v(55),c(-2)),t.lineTo(v(35),c(5))},.55,Math.max(.7,1.2*w));for(const b of M){const P=-b.uy,fe=b.ux,le=2.1,he=b.px+b.ux*(_.outb-_.blade[0]/2),ft=b.py+b.uy*(_.outb-_.blade[0]/2);pe(()=>{t.moveTo(v(b.hx+P*le),c(b.hy+fe*le)),t.lineTo(v(he+P*le),c(ft+fe*le)),t.moveTo(v(b.hx-P*le),c(b.hy-fe*le)),t.lineTo(v(he-P*le),c(ft-fe*le))},.96,Math.max(.8,1.4*w));const mt=_.blade[0],kt=_.blade[1]*(Q?1:.42);t.save(),t.translate(v(b.px+b.ux*_.outb),c(b.py+b.uy*_.outb)),t.rotate(b.out),pe(()=>{const Ce=-mt/2*w,Le=mt/2*w,Se=kt/2*w,Er=2.1*w,Ht=7*w,gt=Math.min(Se,4.5*w);t.moveTo(Ce,-Er),t.lineTo(Ce+Ht,-Se),t.lineTo(Le-gt,-Se),t.quadraticCurveTo(Le,-Se,Le,-Se+gt),t.lineTo(Le,Se-gt),t.quadraticCurveTo(Le,Se,Le-gt,Se),t.lineTo(Ce+Ht,Se),t.lineTo(Ce,Er),t.moveTo(Ce+Ht+2*w,0),t.lineTo(Le-4*w,0)},.96,Math.max(1,2*w)),t.restore()}t.globalAlpha=1,t.fillStyle="#050505",t.beginPath(),t.moveTo(v(k[0][0]+ee),c(k[0][1]));for(const b of k)t.lineTo(v(b[0]+ee),c(b[1]));t.lineTo(v(8+ee),c(28)),t.lineTo(v(8+ee),c(-31.7)),t.closePath(),t.fill(),t.beginPath(),t.arc(v(Y.x+ee*.5),c(Y.y),Y.r0*w,0,L),t.fill();const[we,Ae]=M;pe(()=>{t.moveTo(v(we.hx),c(we.hy));for(let b=1;b<k.length-1;b++)t.lineTo(v(k[b][0]+ee*(1-Math.abs(k[b][1])/40)),c(k[b][1]));t.lineTo(v(Ae.hx),c(Ae.hy))},.96,Math.max(1,2.3*w)),pe(()=>{t.moveTo(v(-3.3+ee),c(-11.7)),t.quadraticCurveTo(v(-9.5+ee),c(-2),v(-3.3+ee),c(7.5))},.9,Math.max(.9,1.8*w));for(const b of M)t.save(),t.translate(v(b.hx),c(b.hy)),t.rotate(b.out),pe(()=>Jr(-4.5*w,-3.6*w,9*w,7.2*w,2*w),.96,Math.max(1,2*w)),t.restore();const Me=Y.x+ee*.5;pe(()=>{t.arc(v(Me),c(Y.y),Y.r0*w,0,L)},.96,Math.max(1,2.4*w)),pe(()=>{t.arc(v(Me),c(Y.y),Y.r1*w,0,L)},.96,Math.max(1,2.4*w)),pe(()=>{t.moveTo(v(Me+13.5),c(Y.y-14)),t.lineTo(v(Me+16.5),c(Y.y-16.5))},.9,Math.max(1,2*w))}t.restore();const O=ke(pn),re=ae(1)+Math.sin(X*1.35)*.9*f;if(n.getBoundingClientRect().left+O+135*f<innerWidth&&innerWidth>=600){if(t.strokeStyle="#ece7de",!qe){const c=[[107,.26],[127,.17]];for(let M=0;M<c.length;M++){const $=1+.05*Math.sin(Math.PI*Z)+.012*Math.sin(X*.8+M),R=c[M][0]*f*$,we=R*.52,Ae=c[M][1];t.lineWidth=Math.max(.7,1*f);for(const Me of[-Math.PI/2,Math.PI/2])Be((b,P)=>t.ellipse(O+b,re+P,R,we,0,Me-Ae,Me+Ae),.42-M*.045,f)}}if(qe)for(let c=0;c<Ke.length;c++){const M=1+.05*Math.sin(Math.PI*Z)+.012*Math.sin(X*.8+c),$=Ke[c]*f*M,R=$*.52;t.lineWidth=Math.max(.7,1*f),t.setLineDash([(70+c*23)*f,(14+c%3*9)*f,(26+c*7)*f,(9+c*4)*f,(110-c*9)*f,(22+c%2*15)*f]),t.lineDashOffset=-((V+Z)*(9+c*3)+c*37)*f,Be((we,Ae)=>t.ellipse(O+we,re+Ae,$,R,0,0,L),.42-c*.045,f)}if(t.setLineDash([]),t.lineWidth=Math.max(.7,1.1*f),qe)for(let c=0;c<Ee.length;c++){const[M,$,R]=Ee[c],we=Math.sin(X*.5+c*1.7)*4;Be((Ae,Me)=>{for(let b=0;b<=12;b++){const P=O+(M+($-M)*(b/12)+we)*f+Ae,fe=re+(R+Math.sin(b*.55+X*.9+c)*1.1-(b>9?(b-9)*1.4:0))*f+Me;b?t.lineTo(P,fe):t.moveTo(P,fe)}},.42,f)}const w=Math.PI*(V+Z),H=27.5*f,ue=re-40*f,ge=re+42.5*f,ee=t.createLinearGradient(O-H,0,O+H,0);ee.addColorStop(0,"#0e0e0e"),ee.addColorStop(Math.min(.95,Math.max(.05,.62+.25*Math.sin(w))),"#272727"),ee.addColorStop(1,"#101010"),t.fillStyle=ee,t.globalAlpha=1,t.fillRect(O-H,ue,2*H,ge-ue),t.lineWidth=Math.max(.8,1.3*f),Be((c,M)=>{t.rect(O-H+c,ue+M,2*H,ge-ue)},.85,f),Be((c,M)=>{t.rect(O-H-1.5*f+c,ue-5*f+M,2*H+3*f,5.5*f)},.8,f),Be((c,M)=>{t.rect(O-11*f+c,ue-15*f+M,22*f,10*f)},.8,f),Be((c,M)=>{t.rect(O-H-1.5*f+c,ge-6*f+M,2*H+3*f,6.5*f)},.8,f),t.lineWidth=Math.max(.6,.9*f);for(let c=0;c<10;c++){const M=w+c/10*L,$=Math.cos(M);if($<.15)continue;t.globalAlpha=.5*$;const R=O+H*.94*Math.sin(M);t.beginPath(),t.moveTo(R,ge-3*f),t.lineTo(R+1.5*f,ge-3*f),t.stroke()}for(const c of[-.9,Math.PI-.9]){const M=w+c,$=Math.cos(M);if($<.1)continue;t.globalAlpha=.55*$;const R=O+H*Math.sin(M);t.beginPath(),t.moveTo(R,ue+6*f),t.lineTo(R,ge-10*f),t.stroke()}t.fillStyle=window.__kwOld?"#f4f0e8":"#F2EDE4",t.textAlign="center",t.textBaseline="middle",t.font=`500 ${(9.6*f).toFixed(2)}px Archivo, system-ui, sans-serif`;try{t.letterSpacing=(2.7*f).toFixed(2)+"px"}catch{}const v=ge-ue-16*f;for(const[c,M]of[["KINORIA",0],["ISO WAIT",Math.PI]]){const $=w+M-.55,R=Math.cos($);if(R<.04)continue;const we=Math.min(1,v/Math.max(1,t.measureText(c).width));t.save(),t.globalAlpha=.95*Math.min(1,R*1.6),t.translate(O+H*.9*Math.sin($),re+1.5*f),t.scale(R,we),t.rotate(-Math.PI/2),t.fillText(c,0,0),t.restore()}try{t.letterSpacing="0px"}catch{}}t.globalAlpha=1},Zr=(y,I,E,G)=>{const K=S.cycle*6/1e3,oe=(G/1e3%K+K)%K,N=u(oe,K),f=y/2,X=I/2,ke=E*.8,ae=36*(y/116),V=ae*(24/36);t.save(),t.beginPath(),t.rect(f-ae/2,X-V/2,ae,V),t.clip();const J=G/1e3*.6,Q=.32+L*Math.round((J-.32)/L),Z=J+(Q-J)*N.hold,Te=Math.sin(G/1e3*1.6)*.035*(1-N.hold),B=X-(Te+.02*N.hold-.26*N.lift)*ke,W=.22-.16*N.lift,O=X+(1.05+(1-N.up)*2.1-.22*N.lift)*ke;o.hand&&N.up>.001&&l(o.hand,f,O,ke*1.03,0,.9-.1*N.lift,0,.9*Math.min(1,N.up*1.6)),o.camera&&l(o.camera,f,B,ke,Z,W,0,.95),N.flash>.002&&(t.globalAlpha=.85*N.flash*N.flash,t.fillStyle="#fffaf0",t.fillRect(f-ae/2,X-V/2,ae,V),t.globalAlpha=1),t.restore()},xr=()=>{ie.raf=r&&n.clientWidth?0:requestAnimationFrame(xr);const y=n.clientWidth,I=n.clientHeight;if(!y||!I)return;const E=Math.min(2,window.devicePixelRatio||1);(n.width!==Math.round(y*E)||n.height!==Math.round(I*E))&&(n.width=Math.round(y*E),n.height=Math.round(I*E)),t.setTransform(E,0,0,E,0,0),t.clearRect(0,0,y,I),t.strokeStyle="#f2ede4",t.lineWidth=.75,t.lineJoin="round";const G=y/116,K=38*G,oe=10.5*G;if(Dr){Qr(y,I);return}if(hn){Zr(y,I,oe,Date.now());return}const N=Date.now(),f=Math.floor(N/S.cycle),X=N%S.cycle/S.cycle,ke=X<.58?0:lr((X-.58)/.42);for(let ae=-2;ae<=2;ae++){const V=f+ae,J=ct[(V%ct.length+ct.length)%ct.length],Q=y/2+(ae-ke)*K,Z=Math.abs(Q-y/2)/K,Te=Math.max(0,1-Z*.72)*.9;if(Te<.02)continue;let B=o[J];if(J==="iris"){const re=Math.max(0,1-Z*2);B=Gr(re*(.5-.5*Math.cos(X*Math.PI*2)))}if(!B)continue;const W=Wr[J],O=W[3]?W[3]*Math.sin(N/1e3*.9+V):N/1e3*.55+V*1.3;l(B,Q,I/2,oe*W[2],O,W[0],W[1],Te)}t.globalAlpha=1};ie.raf=requestAnimationFrame(xr)}function dr(){ie.raf&&(cancelAnimationFrame(ie.raf),ie.raf=0)}function Pe(e){const r=e?"s":"u";if(Pe[r])return Pe[r];try{const n=document.createElement("canvas");n.width=n.height=160;const t=n.getContext("2d"),o=t.createImageData(160,160);let a=e?2654435769:2246822507;const l=Ie?()=>{a=a+1831565813|0;let h=Math.imul(a^a>>>15,1|a);return h=h+Math.imul(h^h>>>7,61|h)^h,((h^h>>>14)>>>0)/4294967296}:Math.random;for(let h=0;h<o.data.length;h+=4){const d=e?128+(l()-.5)*150|0:l()*255|0;o.data[h]=o.data[h+1]=o.data[h+2]=d,o.data[h+3]=e?255:26}t.putImageData(o,0,0),Pe[r]=`url(${n.toDataURL()})`}catch{Pe[r]="none"}return Pe[r]}function hr(){if(i.el)return i.el;const e=document.createElement("div");if(e.id="kr-load",e.setAttribute("role","status"),Nr<1&&e.classList.add("kl-see"),ne){e.className="kl-v1",e.innerHTML='<div class="kl-box"><div class="kl-frame"><i class="kl-adv"></i></div><div class="kl-cap"><span class="kl-n"></span><span class="kl-t"></span><span class="kl-c">01</span></div></div>';const r=e.querySelector(".kl-c");e.querySelector(".kl-adv").addEventListener("animationiteration",()=>{i.n=i.n%36+1,r.textContent=String(i.n).padStart(2,"0")})}else{e.innerHTML='<div class="kl-box"><div class="kl-film">'+(nt?'<canvas class="kl-wire" aria-hidden="true"></canvas>':"")+'<div class="kl-rb kl-top"><i class="kl-run"></i></div><div class="kl-frame"></div><div class="kl-rb kl-bot"><i class="kl-run"></i></div><span class="kl-c">1</span></div><div class="kl-cap"><span class="kl-n"></span><span class="kl-t"></span></div></div>';const r=e.querySelector(".kl-c");Dr&&(e.classList.add("kl-boat"),e.style.setProperty("--kl-grain",Pe()),e.style.setProperty("--kl-soft",Pe(!0))),e.querySelector(".kl-bot .kl-run").addEventListener("animationiteration",()=>{i.n=sr(),r.textContent=String(i.n)})}for(const r of["pointerdown","pointerup","mousedown","mouseup","click","wheel","touchstart","touchmove"])e.addEventListener(r,n=>n.stopPropagation(),{passive:!0});return s&&s.bar&&e.classList.add("kl-m"),(document.body||document.documentElement).appendChild(e),i.el=e,e}function pr(e){if(e){if(p.style.getPropertyPriority("opacity")==="important")return;i.prev=p.style.opacity,p.style.setProperty("opacity","1","important")}else p.style.getPropertyPriority("opacity")==="important"&&(p.style.removeProperty("opacity"),i.prev&&(p.style.opacity=i.prev))}function Ne(e,r,n){clearTimeout(i.show),i.show=0;const t=hr();if(!i.on){if(i.on=!0,t.style.opacity="",t.style.animation="",ne)i.n=1,t.querySelector(".kl-c").textContent="01";else{i.base=typeof r=="number"?r:Math.floor(Date.now()/S.cycle),i.n=sr(),t.querySelector(".kl-c").textContent=String(i.n);const o=Ie&&!e&&i.still;if(o)t.classList.remove("kl-live");else{const a=Ie&&e?"0ms":-(Date.now()%S.cycle)+"ms";t.querySelectorAll(".kl-run").forEach(l=>{l.style.animationDelay=a}),t.classList.add("kl-live")}o||(i.still=!1),ie.t0=performance.now(),nt&&cr(t,o)}if(e){t.style.transition="none",t.classList.add("kl-on"),t.offsetWidth,t.style.transition="",i.full=performance.now();const o=typeof n=="number"?n-Date.now():0;if(rt&&!ne&&o>0&&o<S.fade){t.style.animation=`kl-in ${S.fade}ms ease ${-(S.fade-o)}ms`;const a=l=>{l.target===t&&l.animationName==="kl-in"&&(t.style.animation="",t.removeEventListener("animationend",a))};t.addEventListener("animationend",a),i.full=performance.now()+o}}else t.offsetWidth,t.classList.add("kl-on"),i.full=performance.now()+S.fade;if(t.dataset.on="1",pr(!0),i.past=0,Ar){const o=()=>{i.on&&(performance.now()>=i.full&&i.past++,i.past<2&&requestAnimationFrame(o))};requestAnimationFrame(o)}}}function It(){if(!i.still)return;i.still=!1;const e=i.el;!e||!i.on||ne||(e.querySelectorAll(".kl-run").forEach(r=>{r.style.animationDelay="0ms"}),e.classList.add("kl-live"),nt&&(dr(),ie.t0=performance.now(),cr(e,!1)))}function ur(e){const r=()=>{if(!i.on){e();return}const n=i.full-performance.now();if(n>0){setTimeout(r,n);return}if(i.past>=2){e();return}requestAnimationFrame(r)};r()}function fr(){const e=i.el;!e||e.style.opacity===""||(e.style.transition=`opacity ${S.fade}ms ease`,e.style.opacity="",setTimeout(()=>{e.style.opacity===""&&(e.style.transition="")},S.fade+20))}function mr(e,r){fr();const n=A[e],t=hr();t.querySelector(".kl-n").textContent=n?n.n:"",t.querySelector(".kl-t").textContent=n?n.t:"",t.setAttribute("aria-label","Loading "+(n?n.t:"")),i.i=e,clearTimeout(i.claim),i.claimed=!r,r&&(i.claim=setTimeout(()=>{i.i===e&&!i.claimed&&g.drawn(e)},S.claim))}g.wait=(e,r={})=>ze?(i.i!==e?mr(e,!1):fr(),i.claimed=!0,clearTimeout(i.claim),clearTimeout(i.give),i.give=setTimeout(()=>g.drawn(e),S.give),r.now?Ne(!0,r.base,r.fin):r.soon&&!ne&&!i.on?Ne(!1):!i.on&&!i.show&&(i.show=setTimeout(()=>Ne(!1),S.after)),!0):!1,g.drawn=e=>{if(e!==void 0&&i.i!==e)return!1;if(clearTimeout(i.show),i.show=0,clearTimeout(i.give),clearTimeout(i.claim),i.claimed=!0,i.i=-1,i.still=!1,!i.on)return!0;i.on=!1;const r=i.el;r.style.animation="";const n=r.style.opacity!=="";n&&(r.style.transition=`opacity ${S.out}ms linear,visibility 0s linear ${S.out}ms`,r.style.opacity="0"),r.classList.remove("kl-on"),r.dataset.on="";const t=()=>{if(!i.on){if(i.keep&&i.keep()){setTimeout(t,100);return}i.keep=null,pr(!1)}};return setTimeout(()=>{i.on||(r.classList.remove("kl-live"),dr(),n&&(r.style.opacity="",r.style.transition="")),t()},S.out),!0},g.lifting=(e,r,n=S.out)=>{if(!ze||i.i!==e)return!1;if(r=Math.max(0,Math.min(1,+r||0)),!i.on||r>=1)return g.drawn(e);const t=i.el;return t.style.transition=`opacity ${Math.max(0,n|0)}ms linear`,t.style.opacity=Math.min(Nr,1-r).toFixed(3),!0},g.q=e=>T(e),g.carry=e=>We(e),g.homeOver=e=>{if(!Sr&&!qt)return!1;try{return St(new URL(e,location.href)),!0}catch{return!1}},g.leave=(e,r)=>!Ir||!ze||ne||!A[e]?!1:(g.wait(e),Ie&&!i.on&&(i.still=!0),Ne(!1),ur(()=>{lt(r,e),Xe(r)}),!0),g.loading=()=>({on:ze,i:i.i,up:i.on,pending:!!i.show,op:i.el?+getComputedStyle(i.el).opacity:0,n:i.n});function Ot(){_r("menu_jump",{to:"home"}),m&&ye(!1);for(const t of Qe())if(typeof t.home=="function")try{if(t.home()===!0)return}catch(o){console.error("[rail] route.home threw",o)}const e=new URL((yt[location.port]?"http://127.0.0.1:5178":"")+x.home,location.href);$t&&e.searchParams.set("resume","hero");const r=Lr?We(e.href):e.href;qt&&$t&&St(e),p.classList.add("kr-going");let n=window;try{top!==window&&top.location.href&&(n=top)}catch{}n.__kaddr?n.__kaddr.go(r):n.location.href=r}const Rt=document.createElement("i");Rt.className="kr-mark",C.appendChild(Rt);let ve=null,dt=0,Ze=0,et=null,ht=-1,Nt=!1,kr=0,tt=null,pt=!1;function Kr(e){if(!z.length)return!1;const r=z[0].el.getBoundingClientRect(),n=z[z.length-1].el.getBoundingClientRect();return e>=r.top&&e<=n.bottom}function Yr(e){let r=0,n=0;for(let t=0;t<z.length;t++){const o=z[t].el.getBoundingClientRect();if(t===0&&e<o.top)return[0,0];if(e<=o.bottom||t===z.length-1){r=t,n=Math.max(0,Math.min(1,(e-o.top)/Math.max(1,o.height)));break}}return[r,n]}function jr(){if(Ze=0,!et)return;const[e,r]=et;et=null,ir(e,r)&&(pt=!0)}function Xr(e,r){ht!==e&&(ht=e,ar(e,r,!0))}let Fe=[];function Vr(){const e=Date.now();return Fe=Fe.filter(r=>e-r[0]<200),Fe.length<2?0:Math.abs(Fe[Fe.length-1][1]-Fe[0][1])}function Dt(e){Fe.push([Date.now(),e]);const[r,n]=Yr(e);if(r!==be){be=r,pt=!1,clearTimeout(dt);const o=()=>{if(be===r){if(Vr()>24){dt=setTimeout(o,140);return}Xr(r,ce)}};dt=setTimeout(o,140)}q=r,ce=n,at(r,n);const t=C.getBoundingClientRect();Rt.style.top=(e-t.top)/Rr()+"px",et=[r,n],Ze||(Ze=requestAnimationFrame(jr))}function Ct(e){clearTimeout(dt),cancelAnimationFrame(Ze),Ze=0,et=null,p.classList.remove("kr-drag");const r=be,n=ce,t=pt,o=tt,a=Lt;if(be=-1,Lt=null,ht=-1,ve=null,tt=null,pt=!1,Nt=!0,clearTimeout(kr),kr=setTimeout(()=>{Nt=!1},300),!e){const l=a||o;l&&(q=-2,g.at(l[0],l[1]));return}if(!(r<0)){if(t){ir(r,n);return}o&&(q=o[0],ce=o[1]),Re(r,A[r],n)}}if(bt){C.addEventListener("dragstart",r=>r.preventDefault()),C.addEventListener("pointerdown",r=>{if(!(r.button!==0&&r.pointerType==="mouse")&&Kr(r.clientY)){ve={y:r.clientY,id:r.pointerId,moved:!1},tt=q>=-1?[q,ce]:null,ye(!1),r.preventDefault();try{C.setPointerCapture(ve.id)}catch{}Dt(r.clientY)}}),C.addEventListener("pointermove",r=>{if(ve){if(!ve.moved){if(Math.abs(r.clientY-ve.y)<4)return;ve.moved=!0,p.classList.add("kr-drag")}r.preventDefault(),Dt(r.clientY)}});const e=r=>{if(ve){r.preventDefault(),Ct(!0);try{C.releasePointerCapture(r.pointerId)}catch{}}};C.addEventListener("pointerup",e),C.addEventListener("pointercancel",()=>{ve&&Ct(!1)}),C.addEventListener("click",r=>{Nt&&(r.preventDefault(),r.stopPropagation())},!0)}z.forEach((e,r)=>{e.el.addEventListener("keydown",n=>{let t=-1;if(n.key==="ArrowUp"||n.key==="ArrowLeft")t=r-1;else if(n.key==="ArrowDown"||n.key==="ArrowRight")t=r+1;else if(n.key==="Home")t=0;else if(n.key==="End")t=A.length-1;else return;n.preventDefault(),t=Math.max(0,Math.min(A.length-1,t)),z[t].el.focus(),Re(t,A[t],0)})}),g.arrived=e=>!m||e!==void 0&&(e|0)!==m.i?!1:or(),g.arm=e=>{const r=Math.max(0,Math.min(A.length-1,e|0));return it(r),r},g.cancel=()=>ye(),g.going=()=>m?m.i:-1,g.jump=(e,r)=>{const n=Math.max(0,Math.min(A.length-1,e|0));Re(n,A[n],r)},g.nav=()=>({railgo:Pt,raildrag:bt,railv1:He,shut:getComputedStyle(p).getPropertyValue("--kr-shut").trim(),open:getComputedStyle(p).getPropertyValue("--kr-open").trim(),ink:z.map(e=>+(parseFloat(e.pour.style.height)||0).toFixed(2)),route:Qe().length,where:(()=>{for(const e of Qe())try{const r=e.where?e.where():-1;if(r>=0)return r}catch{}return-1})(),at:[q,ce],busy:m?m.i:-1,drag:be,sank:ht,bar:s&&s.bar?{phone:$e(),open:s.open}:null}),g.scanTo=e=>bt?(tt===null&&be<0&&(tt=q>=-1?[q,ce]:null),p.classList.add("kr-drag"),Dt(e),!0):!1,g.scanEnd=(e=!0)=>be<0?!1:(Ct(e),!0),g.light=(e=!0)=>p.classList.toggle("kr-light",!!e);let Ue=!1,Ge=null,gr=0;if(g.fade=e=>{const r=Math.max(0,Math.min(1,e)).toFixed(3);if(Ue){Ge=r,+r>=1&&g.pin(!1);return}p.style.opacity=r},g.pin=(e=!0)=>{if(clearTimeout(gr),e){Ue=!0,Ge=null,p.style.opacity="1",gr=setTimeout(()=>{Ue=!1,Ge=null},2e4);return}Ue&&(Ue=!1,Ge!==null&&(p.style.opacity=Ge),Ge=null)},g.pinned=()=>Ue,g.show=()=>{p.hidden=!1},g.hide=()=>{se(),p.hidden=!0},g.destroy=()=>{se(),p.remove()},Bt){s={mq:null,bar:null,btn:null,ov:null,cells:[],ink:null,home:null,items:[],inks:[],open:!1,cw:null,i:-2,k:0,side:cn};try{s.mq=typeof matchMedia=="function"?matchMedia(dn):null}catch{s.mq=null}const e=()=>{$e()?(br(),ut(s.i,s.k),zt()):se()};if(s.mq)try{s.mq.addEventListener("change",e)}catch{try{s.mq.addListener(e)}catch{}}$e()&&(br(),zt());let r=innerWidth;addEventListener("resize",()=>{s.bar&&$e()&&innerWidth!==r&&(r=innerWidth,zt())}),addEventListener("popstate",()=>se())}function $e(){return!!(s&&s.mq&&s.mq.matches)}function br(){if(!s||s.bar)return;p.classList.add("kr-m");const e=document.createElement("div");e.className="kr-bar",T("dzbarclear")!=="0"&&e.classList.add("kr-clear"),Ft||e.classList.add("kr-noink"),e.dataset.i="-2";const r=document.createElement("a");r.className="kr-bw",r.href=U.getAttribute("href")||"#",r.draggable=!1,r.textContent=U.textContent;const n=document.createElement("button");n.type="button",n.className="kr-bm",n.setAttribute("aria-haspopup","dialog"),n.setAttribute("aria-expanded","false"),s.side?(p.classList.add("kr-side"),n.innerHTML='<span class="kr-pp"><span class="kr-pd" aria-hidden="true"></span><span class="kr-pw"><span class="kr-pm">MENU</span><span class="kr-pk">CLOSE</span></span></span>'):n.innerHTML='<span class="kr-pc">'+A.map(k=>`<span><span class="kr-pn">${k.n}</span><span class="kr-pt"> ${k.t}</span></span>`).join("")+'<span class="kr-px">CLOSE</span></span><span class="kr-pg" aria-hidden="true"><i></i><i></i></span>';const t=document.createElement("i");t.className="kr-bk",t.innerHTML="<i></i>";const o=Kt("kr-sndb"),a=document.createElement("div");a.className="kr-bright",a.append(o,n),e.append(r,a,t),s.cells=[...n.querySelectorAll(".kr-pc > span")],s.ink=t.firstChild;const l=document.createElement("div");l.className="kr-ov",l.setAttribute("role","dialog"),l.setAttribute("aria-modal","true"),l.setAttribute("aria-label","Chapters");const h=document.createElement("ol");h.className="kr-ol";let d=l,u=null;s.side&&(u=document.createElement("div"),u.className="kr-sp",l.appendChild(u),d=u);const L=(k,Y,_,Ke)=>{const qe=document.createElement("li");Ke&&(qe.className="kr-ohl");const Ee=document.createElement("a");return Ee.className="kr-oi"+(Ke?" kr-oh":""),Ee.href=_||"#",Ee.draggable=!1,Ee.innerHTML=`<span class="kr-on">${k}</span><span class="kr-ot">${Y}</span>`+(Ke?"":'<span class="kr-od" aria-hidden="true"></span><i class="kr-ob"><i></i></i>'),qe.appendChild(Ee),h.appendChild(qe),Ee};if(s.home=s.side?L("","INTRO",U.getAttribute("href"),!0):L("HOME",U.textContent,U.getAttribute("href"),!0),s.items=A.map((k,Y)=>L(k.n,k.t,z[Y]?z[Y].el.getAttribute("href"):"#",!1)),s.inks=s.items.map(k=>k.querySelector(".kr-ob i")),zr&&u){const k=document.createElement("p");k.className="kr-sq",k.innerHTML="YOU CALL<br>THE SHOTS.",u.appendChild(k)}if(d.appendChild(h),u){const k=document.createElement("div");k.className="kr-sf",k.innerHTML='<span>CONTACT</span><a href="mailto:sh@seunghyuk.com">SH@SEUNGHYUK.COM</a>',u.appendChild(k)}const F=k=>k.stopPropagation();for(const k of["pointerdown","pointermove","pointerup","pointercancel","mousedown","mouseup","click","touchstart","touchend","touchcancel","keydown","contextmenu","dblclick"])e.addEventListener(k,F),l.addEventListener(k,F);const xe=k=>{k.preventDefault(),k.stopPropagation()};for(const k of["touchmove","wheel"])e.addEventListener(k,xe,{passive:!1}),l.addEventListener(k,xe,{passive:!1});r.addEventListener("click",k=>{if(k.preventDefault(),s.side&&s.open){se();return}Or&&_t()<.35||(se(!1,!0),je?Ot():Re(0,A[0]))}),n.addEventListener("click",k=>{k.preventDefault(),s.open?se(k.detail===0):wr(k.detail===0)}),l.addEventListener("click",k=>{k.target&&k.target.closest&&k.target.closest(".kr-oi")||s.side&&k.target&&k.target.closest&&(k.target.closest(".kr-sf a")||k.target.closest(".kr-sp"))||(k.preventDefault(),se())}),s.home.addEventListener("click",k=>{k.preventDefault(),yr(-1)}),s.items.forEach((k,Y)=>k.addEventListener("click",_=>{_.preventDefault(),yr(Y)}));const de=k=>{k.key==="Escape"&&s.open&&(k.preventDefault(),se(!0))};e.addEventListener("keydown",de),l.addEventListener("keydown",de),p.appendChild(e),p.appendChild(l),s.bar=e,s.btn=n,s.ov=l;try{i&&i.el&&i.el.classList.add("kl-m")}catch{}}function ut(e,r){if(!s||!s.bar)return;const n=s.bar,t=String(e<0?-1:e);if(n.dataset.i!==t&&(n.dataset.i=t,s.cells.forEach((h,d)=>h.classList.toggle("on",d===e)),s.items.forEach((h,d)=>{h.classList.toggle("on",d===e),h.setAttribute("aria-current",d===e?"true":"false")}),s.side&&s.home&&s.home.classList.toggle("on",e<0)),!$e())return;const o=A.length||1,a=Math.max(0,Math.min(1,r)),l=e<0?0:He?a:Math.min(1,(e+a)/o);if(Ft)if(_e){const h=Math.max(1,Math.min(1e3,Math.round((innerWidth||1)*(devicePixelRatio||1)))),d=`scaleX(${(Math.round(l*h)/h).toFixed(4)})`;s.inkS!==d&&(s.inkS=d,s.ink.style.transform=d)}else s.ink.style.transform=`scaleX(${l.toFixed(4)})`;s.open&&s.inks.forEach((h,d)=>{const u=He?d===e?a:0:d<e?1:d===e?a:0;if(!_e){h.style.transform=`scaleX(${u.toFixed(4)})`;return}const L=`scaleX(${(Math.round(u*1e3)/1e3).toFixed(3)})`;h._krS!==L&&(h._krS=L,h.style.transform=L)})}function _t(){let e=1;try{let r=window,n=p;for(let t=0;t<4&&n;t++){for(let a=n;a&&a.nodeType===1;a=a.parentElement){const l=r.getComputedStyle(a);if(l.display==="none"||l.visibility==="hidden")return 0;e*=+l.opacity}const o=r.frameElement;if(!o)break;n=o,r=r.parent}}catch{}return e}function wr(e){if(!s||!s.bar||s.open||!$e()||_t()<.35)return!1;s.open=!0,p.classList.add("kr-open"),s.btn.setAttribute("aria-expanded","true"),ut(q,ce);const r=Math.max(-1,Math.min(A.length-1,q));try{if(typeof CloseWatcher=="function"){const n=new CloseWatcher;n.onclose=()=>{s.cw===n&&(s.cw=null),se()},s.cw=n}}catch{s.cw=null}if(e)try{(s.items[Math.max(0,r)]||s.home).focus({preventScroll:!0})}catch{}return!0}function se(e,r){if(!s||!s.open)return!1;if(s.open=!1,r&&s.ov&&(s.ov.style.transition="none"),p.classList.remove("kr-open"),r&&s.ov){s.ov.offsetWidth;const t=s.ov;requestAnimationFrame(()=>{t.style.transition=""})}s.btn&&s.btn.setAttribute("aria-expanded","false");const n=s.cw;if(s.cw=null,n)try{n.destroy()}catch{}if(e===!0&&s.btn)try{s.btn.focus({preventScroll:!0})}catch{}return!0}function yr(e){!s||!s.open||(se(!1,!0),e<0?je?Ot():Re(0,A[0]):Re(e,A[e]))}function zt(){if(!s||!s.bar)return;let e=null;try{top!==window&&top.document&&(e=top)}catch{e=null}if(e)try{const r=e.document.createElement("div");r.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)",(e.document.body||e.document.documentElement).appendChild(r);const n=e.getComputedStyle(r),t=[n.paddingTop,n.paddingRight,n.paddingBottom,n.paddingLeft];r.remove(),["--kr-sat","--kr-sar","--kr-sab","--kr-sal"].forEach((o,a)=>p.style.setProperty(o,t[a]||"0px"))}catch{}}if(g.menu=e=>!s||!s.bar?{bar:!1,on:Bt}:(e===!0?wr():e===!1&&se(),{bar:!0,on:Bt,side:!!s.side,phone:$e(),open:s.open,i:s.i,k:+(+s.k).toFixed(4),seen:+_t().toFixed(3)}),g.at(-1),ze){let e=null;try{e=new URLSearchParams(window.__kaddr?window.__kaddr.search:location.search).get("room")}catch{}const r=e==="archive"?2:e==="about"?3:-1;let n=null;if(!ne)try{n=window.__krHandover||null}catch{}const t=n&&A[n.i]?n.i:r;if(ne&&r>0&&A[r]){g.wait(r,{now:!0}),it(r);try{performance.mark("rail:loader-up")}catch{}}else if(!ne&&t>0&&A[t]){p.classList.add("kr-now"),it(t),g.wait(t,{now:!0,base:n?n.base:void 0,fin:n?n.fin:void 0});try{const o=document.getElementById("kr-handover");o&&o.remove()}catch{}try{delete document.documentElement.dataset.railwait}catch{}requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.remove("kr-now")));try{performance.mark("rail:loader-up")}catch{}if(t===1){i.keep=()=>{try{return document.documentElement.dataset.still==="1"}catch{return!1}};const o=performance.now();if(Mr&&e==="shot")try{performance.mark("rail:shot-wait")}catch{}else{const a=setInterval(()=>{let l=!1;try{const h=document.getElementById("still");l=document.documentElement.dataset.still==="1"&&h&&h.complete&&h.naturalWidth>0||document.body&&document.body.dataset.ready==="1"||performance.now()-o>8e3}catch{l=!0}l&&(clearInterval(a),requestAnimationFrame(()=>requestAnimationFrame(()=>{g.drawn(1),g.arrived(1)})))},50)}}}}if(on&&ze&&typeof document<"u"&&document.getElementById("herostage")){let e=!1;setInterval(()=>{let r=!1;try{r=!!(window.__seam&&window.__seam.landing===!0)}catch{r=!1}r!==e&&(e=r,r?g.wait(0):g.drawn(0))},100)}return addEventListener("pageshow",e=>{e.persisted&&(g.drawn(),ye(),se())}),j[Ut]=g,j.__rail||(j.__rail=g),g}export{x as RAIL,en as SECTIONS,fn as makeRail};
