const SECTIONS=[{n:"01",t:"DETAILS"},{n:"02",t:"SHOT",steps:4},{n:"03",t:"ARCHIVE"},{n:"04",t:"ABOUT"}];const RAIL={width:40,size:13,weight:500,track:".14em",shut:118,open:206,fill:"#CAC1AF",ground:"#0B0B0B",dim:"#CFC7BC",ink:"#F2EDE4",foot:52,go:["/intro.html","/bench/film_bench.html?from=exposed&at=1","/bench/film_bench.html?from=exposed&at=1&room=archive","/bench/film_bench.html?from=exposed&at=1&room=about"],home:"/intro.html",gauge:{fill:5600,least:280,land:200,give:12e3,ask:380}};const GAUGE=RAIL.gauge;function railQ(name){const take=s=>{try{const v2=new URLSearchParams(s||"").get(name);return v2===null?void 0:v2}catch(e){return void 0}};const navQ=w=>{try{const n=w.performance.getEntriesByType("navigation")[0];return n?new URL(n.name).search:""}catch(e){return""}};if(typeof location==="undefined")return void 0;let v=take(location.search);if(v!==void 0)return v;v=take(navQ(window));if(v!==void 0)return v;try{if(parent!==window){v=take(parent.location.search);if(v!==void 0)return v;v=take(navQ(parent));if(v!==void 0)return v}}catch(e){}try{if(top!==window&&top!==parent){v=take(top.location.search);if(v!==void 0)return v;v=take(navQ(top));if(v!==void 0)return v}}catch(e){}return void 0}const RAIL_GO=railQ("railgo")!=="0";const RAIL_V1=railQ("railv1")==="1";const RAIL_DRAG=railQ("raildrag")==="1";const RAIL_PROG=railQ("dzrailprog")!=="0"&&!RAIL_V1;const PROG_TAU=65;const BAR_INK=railQ("dzbarink")==="1";const RAIL_HOME=railQ("railhome")!=="0";const RAIL_HOME_FAST=railQ("railhomefast")!=="0";const RAIL_DETAILS_FAST=railQ("raildetailsfast")!=="0";const NAV_MOCK=railQ("dzmnavmock")!=="0";const RAIL_LOADER=railQ("loader")!=="0";const LOADER_V1=railQ("loader")==="1";const LOAD_FOOT=railQ("dzloadfoot")!=="0";const LOAD_FREE=railQ("loadfree")!=="0";const LOAD_SEAM=railQ("loadseam")!=="0";const LOAD_SEE=railQ("loadsee")!=="0";const RAIL_SHOT=railQ("dzrailshot")!=="0";const CARRY_DZ=railQ("dzcarry")!=="0";const HOME_RAIL=railQ("dzhomerail")!=="0";const DETAILS_RAIL=railQ("dzdetailsrail")!=="0";const LAND_LOADER=railQ("dzlandloader")!=="0";const DETAILS_START=railQ("dzdetailsstart")!=="0";const RAIL_BAR=railQ("dzm")!=="0"&&railQ("dzmrail")!=="0";const MENU_LAND=railQ("dzmmenuland")!=="0";const INVIS_GUARD=railQ("dzinvisguard")!=="0";const SND_SCOPE=railQ("dzsndscope")!=="0";const RAIL_KON=railQ("dzresp")!=="0"&&railQ("dzresprail")!=="0";function railK(){if(!RAIL_KON||typeof innerWidth!=="number")return 1;const k=Math.min(innerWidth/1920,innerHeight/911);return k>1?Math.min(3,k):1}const MENU_SIDE=railQ("dzmenuside")!=="0";const PHONE_MQ="(max-width: 500px), (max-height: 500px)";const LOAD_TOP=LOAD_SEE&&!LOADER_V1?.999:1;const LOAD_WIRE=!LOADER_V1&&railQ("dzloadwire")!=="0";const LOAD_STORY=LOAD_WIRE&&railQ("dzloadstory")!=="0";const LOAD_BOAT=LOAD_WIRE&&railQ("dzloadboat")!=="0";const LOAD_TIN_X=(()=>{const v=parseFloat(railQ("loadtinx"));return Number.isFinite(v)?v:380})();const LOAD_BOAT_K=(()=>{const v=parseFloat(railQ("loadboatk"));return Number.isFinite(v)&&v>0?v:.75})();const LOAD_STILL=railQ("dzloadstill")!=="0";const LOAD={after:300,fade:200,out:260,give:3e4,cycle:1200,claim:1500,early:120};const CSS=`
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
.kr-rail{--kr-fg:${RAIL.ink};--kr-lab:${RAIL.dim};--kr-ink:${RAIL.fill};
  --kr-on:${RAIL.ground};--kr-line:rgba(242,237,228,.16);
  --kr-edge:rgba(242,237,228,.10);--kr-dot:#5a5a5a;
  --kr-scrim:rgba(11,11,11,.86);
  --kr-shut:${RAIL.shut}px;--kr-open:${RAIL.open}px;--kr-size:${RAIL.size}px;
  position:fixed;left:0;top:0;bottom:0;width:${RAIL.width}px;z-index:60;
  transition:background .18s ease;
  pointer-events:none;font-family:"Archivo",system-ui,sans-serif;
  border-right:1px solid var(--kr-edge)}
/*  #2A251E rather than black: the bench is warm and a neutral black block on
 *  it reads as a hole.  #4A423A for the resting label, which is the same
 *  step down from the bench that ${RAIL.dim} is up from the dark ground.  */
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
.kr-list{position:absolute;left:0;right:0;bottom:${RAIL.foot}px;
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
  font-size:var(--kr-size);font-weight:${RAIL.weight};letter-spacing:${RAIL.track};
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
  background:${RAIL.ground};opacity:0;visibility:hidden;pointer-events:none;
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
#kr-load.kl-v1 .kl-box{position:absolute;left:calc(50% + ${RAIL.width/2}px);top:50%;
  width:clamp(180px,16vw,420px);transform:translate(-50%,-50%)}
#kr-load.kl-v1 .kl-frame{position:relative;aspect-ratio:3/2;
  border:1px solid rgba(242,237,228,.24)}
#kr-load.kl-v1 .kl-adv{position:absolute;left:-1px;right:-1px;bottom:-1px;height:1px;
  background:${RAIL.fill};transform-origin:0 50%;transform:scaleX(0);
  animation:kl-adv .9s cubic-bezier(.45,0,.2,1) infinite}
@keyframes kl-adv{0%{transform:scaleX(0);opacity:1}72%{transform:scaleX(1);opacity:1}
  100%{transform:scaleX(1);opacity:0}}
#kr-load.kl-v1 .kl-cap{display:flex;align-items:baseline;margin-top:14px;
  font-size:11px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;
  color:${RAIL.dim};white-space:nowrap}
#kr-load.kl-v1 .kl-n{margin-right:.9em}
#kr-load.kl-v1 .kl-t{opacity:.78}
#kr-load.kl-v1 .kl-c{margin-left:auto;color:${RAIL.ink};letter-spacing:.14em;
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
#kr-load:not(.kl-v1) .kl-box{position:absolute;left:calc(50% + ${RAIL.width/2}px);top:50%;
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
  animation:kl-pull ${LOAD.cycle}ms infinite;will-change:transform}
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
${LOAD_FOOT?"#kr-load,#kr-load.kl-boat{background:#040302}":""}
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
  text-transform:uppercase;color:${RAIL.dim};white-space:nowrap}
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
  background:rgba(11,11,11,.96);border-bottom:1px solid rgba(242,237,228,.10);color:${RAIL.ink};
  font-family:"Archivo",system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;
  pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased}
/*  the two controls are the bar's full height, so both are 47 px targets;
 *  the 10 px of padding put the type 18 px in from each edge              */
.kr-rail .kr-bw,.kr-rail .kr-bm{display:flex;align-items:center;box-sizing:border-box;height:100%;margin:0;
  padding:0 10px;border:0;background:transparent;color:${RAIL.ink};text-decoration:none;
  font-family:inherit;text-transform:uppercase;cursor:pointer;
  -webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent}
.kr-rail .kr-bw:hover,.kr-rail .kr-bm:hover{color:${RAIL.ink};text-decoration:none}
.kr-rail .kr-bw:focus-visible,.kr-rail .kr-bm:focus-visible{outline:2px solid ${RAIL.fill};outline-offset:-6px}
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
.kr-pg i{position:absolute;left:0;right:0;height:1.5px;background:${RAIL.ink};transition:transform .2s ease,top .2s ease}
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
.kr-bk i{position:absolute;left:0;top:0;bottom:0;width:100%;background:${RAIL.fill};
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
  background:rgba(11,11,11,.996);color:${RAIL.ink};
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
.kr-rail .kr-oi:focus-visible{outline:2px solid ${RAIL.fill};outline-offset:-2px}
.kr-on{flex:0 0 48px;align-self:flex-start;padding-top:5px;
  font-size:12px;font-weight:500;letter-spacing:.22em;color:${RAIL.dim}}
.kr-ot{flex:1 1 auto;font-size:clamp(34px,12vw,52px);font-weight:700;line-height:1;
  letter-spacing:.01em;text-transform:uppercase;opacity:.62}
.kr-oi.on .kr-ot{opacity:1}
/*  the one you are in: the site's point colour, the dark-ground value    */
.kr-od{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#6EAB72;visibility:hidden}
.kr-oi.on .kr-od{visibility:visible}
/*  the ink: the rail's column, laid down the list -- behind you full, the
 *  chapter you are in filled to where you are, the rest empty             */
.kr-ob{position:absolute;left:0;right:0;bottom:-1px;height:1px;overflow:hidden;pointer-events:none}
.kr-ob i{position:absolute;left:0;top:0;bottom:0;width:100%;background:${RAIL.fill};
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
${SND_SCOPE?"@media (max-width:500px),(max-height:500px){.kr-rail.kr-m .kr-snd{display:none}}":".kr-rail.kr-m .kr-snd{display:none}"}
.kr-sndb{display:flex;align-items:center;justify-content:center;height:100%;box-sizing:border-box;margin:0;padding:0 2px 0 8px;
  background:transparent;border:0;cursor:pointer;color:${RAIL.ink};-webkit-appearance:none;appearance:none;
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
.kr-rail.kr-side.kr-open .kr-pp{background:${RAIL.ink};border:1px solid ${RAIL.ink};color:#0B0B0B}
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
.kr-rail .kr-sf a{color:${RAIL.ink};font-size:14px;font-weight:600;letter-spacing:.04em;text-decoration:none;
  -webkit-tap-highlight-color:transparent}
.kr-rail .kr-sf a:focus-visible{outline:2px solid ${RAIL.fill};outline-offset:3px}
${NAV_MOCK?`
.kr-rail.kr-side .kr-sp{--kr-nv:calc(min(72vw, 420px) / 259.2);--kr-nvh:calc(100svh / 642);padding-left:calc(34.4 * var(--kr-nv))}
.kr-rail.kr-side .kr-sp::before{content:"";position:absolute;left:calc(7.2 * var(--kr-nv));top:calc(53.33 * var(--kr-nvh));bottom:0;
  width:calc(10 * var(--kr-nv));pointer-events:none;
  background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='22.667' viewBox='0 0 10 22.667'%3E%3Crect width='10' height='14.333' rx='1' fill='%23111010'/%3E%3C/svg%3E") 0 0/calc(10 * var(--kr-nv)) calc(22.667 * var(--kr-nv)) repeat-y}
.kr-rail.kr-side .kr-sq{flex:0 0 auto;margin:calc(23.6 * var(--kr-nvh)) 0 0 calc(2.3 * var(--kr-nv));padding:0;color:#847F79;font-weight:700;
  font-size:calc(25.5 * var(--kr-nv));line-height:1.11;letter-spacing:-.0065em}
.kr-rail.kr-side .kr-ol{justify-content:flex-start;margin:calc(99.2 * var(--kr-nvh)) 0 0}
`:""}
${MENU_LAND?`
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
`;const STORE="__kinoriaRail";const sheetKey="__kinoriaRailSheet";function kva(n,p,o){try{const T=window.top,K=T.__kva;if(K)K.track(n,p,o);else{const Q=T.__kvaQ||(T.__kvaQ=[]);if(Q.length<40)Q.push([n,p,o])}}catch(e){}}function makeRail(opts={}){const g=globalThis;if(g[STORE]&&!opts.force)return g[STORE];const sections=opts.sections||SECTIONS;if(!g[sheetKey]){const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);if(!st.sheet||st.sheet.cssRules.length<12)throw new Error(`[rail] stylesheet came out with ${st.sheet?st.sheet.cssRules.length:0} rules`);g[sheetKey]=true}const el=document.createElement("nav");el.className="kr-rail"+(RAIL_V1?" kr-v1":"")+(RAIL_DRAG?" kr-scan":"");el.setAttribute("aria-label","KINORIA");const wm=document.createElement("a");wm.className="kr-wm kr-v";wm.textContent=opts.wordmark||"KINORIA";el.appendChild(wm);const list=document.createElement("div");list.className="kr-list";list.insertAdjacentHTML("beforeend",`<div class="kr-dots kr-v">······</div>`);el.appendChild(list);const sndBtn=soundButton("kr-snd");el.appendChild(sndBtn);function soundEngine(){try{if(window.top!==window&&window.top.__ksnd)return window.top.__ksnd}catch(e){}return window.__ksnd||null}function soundOn(){try{return localStorage.getItem("kinoria.sound")!=="off"}catch(e){return true}}function soundButton(cls){const bt=document.createElement("button");bt.type="button";bt.className=cls;bt.hidden=true;bt.innerHTML=cls==="kr-sndb"?`<span class="kr-sbw"><span class="kr-sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>`:`<span class="kr-sb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;const paint2=()=>{const E=soundEngine();const on=E&&"audible"in E?E.audible:soundOn();bt.setAttribute("aria-pressed",on?"true":"false");bt.setAttribute("aria-label",on?"Sound on":"Sound off");bt.title=on?"Sound on":"Sound off"};paint2();const stop=e=>e.stopPropagation();for(const t of["pointerdown","pointerup","mousedown","mouseup","touchstart","touchend","dblclick"])bt.addEventListener(t,stop);bt.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(INVIS_GUARD){let k=1;try{for(let m=bt;m&&m.nodeType===1;m=m.parentElement){const c=getComputedStyle(m);if(c.display==="none"||c.visibility==="hidden"){k=0;break}k*=+c.opacity}}catch(err){}if(k<.35)return}const E=soundEngine();if(E&&"audible"in E){const fresh=Date.now()-(E.unlockedAt||0)<900;if(E.audible&&!fresh)E.setEnabled(false);else E.setEnabled(true,true)}else if(E)E.toggle();else{try{localStorage.setItem("kinoria.sound",soundOn()?"off":"on")}catch(err){}}paint2()});addEventListener("storage",e=>{if(e.key==="kinoria.sound")paint2()});let tries=0;const look=()=>{const E=soundEngine();if(E){bt.hidden=false;paint2();try{E.onChange(()=>paint2())}catch(err){}return}if(++tries<40)setTimeout(look,400)};look();return bt}el.style.opacity=opts.fade===void 0?"0":String(opts.fade);const api={el,onJump:null};let pm=null;const INNER={5199:1,5207:1,5186:1,5300:1};const kHref=()=>window.__kaddr?window.__kaddr.href:location.href;const kPretty=u=>u&&window.__kaddr?window.__kaddr.pretty(u):u;const kGo=u=>{if(window.__kaddr)window.__kaddr.go(u);else location.href=u};function dest(i){let u=(opts.go||RAIL.go)[i];if(!u)return null;if(i===0&&RAIL_DETAILS_FAST&&!/[?&]resume=/.test(u))u+=(u.includes("?")?"&":"?")+"resume=details";if(i===1&&RAIL_SHOT&&!opts.go&&!/[?&]room=/.test(u))u+=(u.includes("?")?"&":"?")+"room=shot";return(INNER[location.port]?"http://127.0.0.1:5178":"")+u}const slots=sections.map((s,i)=>{const lab=`<span class="kr-n">${s.n}</span><span class="kr-t"> ${s.t}</span>`;const d=document.createElement("a");d.className="kr-slot";d.draggable=false;d.href=opts.href?opts.href(s,i):kPretty(dest(i))||"#";const ticks=s.steps>1?`<div class="kr-steps">`+Array.from({length:s.steps-1},(_,k)=>`<i style="top:${((k+1)/s.steps*100).toFixed(3)}%"></i>`).join("")+`</div>`:"";d.innerHTML=`<div class="kr-lab kr-v">${lab}</div><div class="kr-pour"><div class="kr-lab kr-v kr-over">${lab}</div></div>`+ticks;d.addEventListener("click",e=>{e.preventDefault();jump(i,s)});list.appendChild(d);return{el:d,pour:d.querySelector(".kr-pour")}});if(slots.length){wm.href=RAIL_HOME&&HOME_RAIL?kPretty((INNER[location.port]?"http://127.0.0.1:5178":"")+RAIL.home+(RAIL_HOME_FAST?"?resume=hero":"")):slots[0].el.getAttribute("href");wm.addEventListener("click",e=>{e.preventDefault();if(RAIL_HOME)home();else jump(0,sections[0])})}if(RAIL_HOME)for(const t of["pointerdown","pointerup","mousedown","mouseup","click","keydown"])el.addEventListener(t,e=>e.stopPropagation());if(railQ("dzrailblur")!=="0"){let railDown=false;el.addEventListener("pointerdown",e=>{railDown=e.pointerType==="mouse"},true);addEventListener("pointerup",()=>{if(!railDown)return;railDown=false;setTimeout(()=>{const a=document.activeElement;if(a&&a!==document.body&&el.contains(a)&&typeof a.blur==="function")a.blur()},0)},true)}(opts.mount||document.body).appendChild(el);const labH=()=>slots.reduce((m,s)=>{const l=s.el.querySelector(".kr-lab");return Math.max(m,l?l.getBoundingClientRect().height:0)},0);let fitRaf=0;let progShut=RAIL.shut,progZoom=1;function fit(){fitRaf=0;if(!slots.length||!el.isConnected)return;const k=railK();el.style.zoom=k>1?k.toFixed(4):"";el.style.setProperty("--kr-size",RAIL.size+"px");const room=Math.max(220,innerHeight/k-RAIL.foot-30-150);for(let pass=0;pass<2;pass++){const need=labH()/k;if(!need)return;const shut=Math.ceil(need+20);const open=Math.max(RAIL.open,shut+60);const want=RAIL_V1?(sections.length-1)*shut+open:sections.length*shut;if(want<=room||pass){progShut=shut;progZoom=k;el.style.setProperty("--kr-shut",shut+"px");el.style.setProperty("--kr-open",Math.min(open,Math.max(shut+20,room-(sections.length-1)*shut))+"px");return}const size=Math.max(9,RAIL.size*(room/want));el.style.setProperty("--kr-size",size.toFixed(2)+"px")}}const refit=()=>{if(!fitRaf)fitRaf=requestAnimationFrame(fit)};refit();addEventListener("resize",refit);try{document.fonts&&document.fonts.ready.then(refit);document.fonts&&document.fonts.addEventListener("loadingdone",refit)}catch(e){}for(const t of[150,450,1200,3e3,6e3])setTimeout(refit,t);let lastI=-2,lastK=-1;let shP=null,tgP=null,tgI=-1,easeRaf=0,easeT=0,fed=false,progI=-1,progK=0;const pc=slots.map(()=>({on:null,h:""}));const progN=()=>Math.max(1,Math.min(1e3,Math.round(progShut*progZoom*(devicePixelRatio||1))));function draw(i,k){const N=progN();slots.forEach((s,j)=>{const on=j===i,c=pc[j];if(c.on!==on){c.on=on;s.el.classList.toggle("on",on);s.el.setAttribute("aria-current",on?"true":"false")}const fill=j<i?1:on?k:0;const h=`${(Math.round(fill*N)/N*100).toFixed(3)}%`;if(c.h!==h){c.h=h;s.pour.style.height=h}});if(pm){pm.i=i;pm.k=k;if(pm.bar)barPaint(i,k)}}function easeStop(){if(easeRaf){cancelAnimationFrame(easeRaf);easeRaf=0}}function drawAt(){const n=sections.length;const on=shP>=tgI&&shP<=tgI+1?tgI:Math.max(0,Math.min(n-1,Math.floor(shP)));draw(on,Math.max(0,Math.min(1,shP-on)))}function easeStep(now){easeRaf=0;if(tgP===null||shP===null)return;const dt=Math.max(0,Math.min(34,now-easeT));easeT=now;let P=shP+(tgP-shP)*(1-Math.exp(-dt/PROG_TAU));if(Math.abs(tgP-P)<.5/progN())P=tgP;shP=P;drawAt();if(P!==tgP)easeRaf=requestAnimationFrame(easeStep)}function paint(i,k){if(RAIL_PROG){if(i>=1&&shP!==null&&shP>=1){tgI=i;tgP=i+k;if(Math.abs(tgP-shP)<.5/progN()){easeStop();shP=tgP;drawAt();return}if(!easeRaf){easeT=performance.now();easeRaf=requestAnimationFrame(easeStep)}return}easeStop();shP=i<0?null:i+k;tgP=shP;tgI=i;if(i>=1){draw(i,k);return}for(const c of pc){c.on=null;c.h=""}}slots.forEach((s,j)=>{const on=j===i;s.el.classList.toggle("on",on);s.el.setAttribute("aria-current",on?"true":"false");const fill=RAIL_V1?on?k:0:j<i?1:on?k:0;s.pour.style.height=`${(fill*100).toFixed(2)}%`});if(pm){pm.i=i;pm.k=k;if(pm.bar)barPaint(i,k)}}api.at=(index,local=0)=>{const i=Math.max(-1,Math.min(sections.length-1,index|0));const k=Math.max(0,Math.min(1,local));if(dragI>=0){heldPend=[i,k];return}if(busy){busy.pend=[i,k];if(i===busy.i)busy.saw=true;return}if(RAIL_PROG&&fed)return;if(i===lastI&&Math.abs(k-lastK)<.002)return;lastI=i;lastK=k;paint(i,k)};api.prog=(index,local=0)=>{if(!RAIL_PROG)return false;const i=Math.max(-1,Math.min(sections.length-1,index|0));const k=Math.max(0,Math.min(1,+local||0));fed=true;progI=i;progK=k;if(dragI>=0||busy)return true;lastI=i;lastK=k;paint(i,k);return true};api.ticks=(index,marks)=>{const s=RAIL_PROG&&slots[index|0];if(!s||!Array.isArray(marks))return false;let box=s.el.querySelector(".kr-steps");if(!box){box=document.createElement("div");box.className="kr-steps";s.el.appendChild(box)}box.innerHTML=marks.filter(m=>m>0&&m<1).map(m=>`<i style="top:${(m*100).toFixed(3)}%"></i>`).join("");return true};api.progState=()=>({on:RAIL_PROG,fed,i:progI,k:+progK.toFixed(4),shown:shP===null?null:+shP.toFixed(4),target:tgP===null?null:+tgP.toFixed(4),easing:!!easeRaf,barInk:BAR_INK});let busy=null;let dragI=-1;let heldPend=null;const gaugeK=ms=>.93*(1-Math.exp(-2.4*ms/GAUGE.fill));function release(restore){if(!busy)return;cancelAnimationFrame(busy.raf);clearTimeout(busy.ask);clearTimeout(busy.give);clearTimeout(busy.hold);const pend=busy.pend,i=busy.i;busy=null;el.classList.remove("kr-going");slots[i].el.classList.remove("kr-busy");if(restore!==false){lastI=-2;if(RAIL_PROG&&fed)api.prog(progI,progK);else api.at(pend?pend[0]:lastI,pend?pend[1]:0)}}function tick(){if(!busy)return;const t=Date.now()-busy.t0;if(busy.landing){const u=Math.min(1,(Date.now()-busy.landing)/GAUGE.land);const k=busy.from+(1-busy.from)*u;slots[busy.i].pour.style.height=`${(k*100).toFixed(2)}%`;if(u>=1){busy.hold=setTimeout(()=>release(),140);return}}else{slots[busy.i].pour.style.height=`${(gaugeK(t)*100).toFixed(2)}%`}busy.raf=requestAnimationFrame(tick)}function arm(i,local){if(busy)release(false);const keep=!RAIL_V1;busy={i,t0:Date.now(),raf:0,ask:0,give:0,hold:0,keep,pend:keep?[i,Math.max(0,Math.min(1,local||0))]:lastI>=-1?[lastI,lastK]:null,saw:false,landing:0,from:0};el.classList.add("kr-going");slots.forEach((s,j)=>{const on=j===i;s.el.classList.toggle("kr-busy",on);if(!keep){s.el.classList.toggle("on",on);s.el.setAttribute("aria-current",on?"true":"false");s.pour.style.height="0.00%"}});if(keep){lastI=-2;paint(busy.pend[0],busy.pend[1]);lastI=busy.pend[0];lastK=busy.pend[1]}else busy.raf=requestAnimationFrame(tick);busy.give=setTimeout(()=>release(),GAUGE.give)}function land(){if(!busy||busy.landing)return false;if(busy.keep){const w=Math.max(0,GAUGE.least-(Date.now()-busy.t0));busy.landing=Date.now();busy.hold=setTimeout(()=>release(),w);return true}const wait=Math.max(0,GAUGE.least-(Date.now()-busy.t0));const go=()=>{if(!busy||busy.landing)return;busy.from=gaugeK(Date.now()-busy.t0);busy.landing=Date.now()};if(wait)busy.hold=setTimeout(go,wait);else go();return true}let houseCache;function routes(){const out=[],seen2=new Set;const add=w=>{try{const r=w&&w.__railRoute;if(r&&!seen2.has(r)){seen2.add(r);out.push(r)}}catch(e){}};add(window);try{if(parent!==window)add(parent)}catch(e){}try{if(top!==window&&top!==parent)add(top)}catch(e){}if(houseCache===void 0)houseCache=houseRoute();if(houseCache)out.push(houseCache);return out}function route(){return routes()[0]||null}function routeGo(i,k,held){if(!RAIL_GO)return false;for(const r of routes()){if(typeof r.go!=="function")continue;try{if(r.go(i,k||0,!!held)===true)return true}catch(err){console.error("[rail] route.go threw",err)}}return false}function routeSeek(i,k){if(!RAIL_GO)return false;for(const r of routes()){if(typeof r.seek!=="function")continue;try{if(r.seek(i,k)===true)return true}catch(err){console.error("[rail] route.seek threw",err)}}return false}function houseRoute(){const seam=()=>{try{return window.__seam}catch(e){return null}};if(!seam())return null;const put=k=>{const S=seam();if(!S)return false;S.stmT_(1);S.detT_(Math.max(0,Math.min(1,k)));S.expT_(0);return true};const onHero=()=>{const S=seam(),B=(()=>{try{return window.__baked}catch(e){return null}})();if(!S||!B)return false;let st=null;try{st=S.state}catch(e){return false}return B.printT<0&&!(B.preT>=0)&&!(st&&(st.released||st.room))};const shutter=()=>{if(!RAIL_HOME||!onHero())return;try{const p=window.__baked.playGesture();if(p&&p.catch)p.catch(err=>console.error("[rail] shutter",err))}catch(err){console.error("[rail] shutter threw",err)}};return{where:()=>seam()?0:-1,home:()=>onHero(),seek:(i,k)=>i===0?put(k):false,enter:i=>i===0?put(0):false,go:(i,k)=>{if(i!==0)return false;const S=seam();if(RAIL_DETAILS_FAST&&S&&typeof S.startDetails==="function"&&!(k>0))S.startDetails();else{shutter();put(k||0)}api.arrived(0);return true}}}function jump(i,s,local){ovClose();if(busy&&busy.i===i&&!busy.routed)return;kva("menu_jump",{to:["details","shot","archive","about"][i]||String(i)});if(load.i!==i){if(!LOADER_V1&&load.on)relabel(i,true);else api.drawn()}const here=i===lastI;arm(i,local);const KA=(()=>{try{const k=window.top.__kaddr;return k&&k.on?k:null}catch(e){return null}})();const SEC=["details","shot","archive","about"][i];if(KA&&SEC)KA.menu(SEC);if(routeGo(i,local)){if(busy)busy.routed=true;if(KA&&SEC&&!KA.menuWrote())KA.show(SEC);return}let took=false;try{took=api.onJump?api.onJump(i,s)===true:false}catch(err){console.error("[rail] onJump threw",err)}if(took)return;if(here){land();return}const href0=kHref();api.wait(i);const early=RAIL_LOADER&&LOAD_FREE&&LOAD_SEAM&&!LOADER_V1&&!!dest(i);if(early&&LOAD_STILL&&!load.on)load.still=true;if(early&&!load.on&&load.show){clearTimeout(load.show);load.show=setTimeout(()=>loadShow(false),Math.max(0,LOAD.early-(Date.now()-busy.t0)))}busy.ask=setTimeout(()=>{if(!busy||busy.landing){loadMove();api.drawn(i);return}if(busy.saw||kHref()!==href0){loadMove();api.drawn(i);return}const u=dest(i);if(!u){loadMove();api.drawn(i);release();return}if(KA&&SEC&&window.top!==window){try{KA.show(SEC)}catch(e){}}if(!RAIL_LOADER){kGo(carry(u));return}if(early){if(!load.on)loadShow(false);whenIn(()=>{handOver(u,i);kGo(carry(u))});return}if(LOAD_FREE&&!LOADER_V1){if(!load.on)loadShow(false);handOver(u,i);kGo(carry(u));return}loadShow(false);const goNow=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{handOver(u,i);kGo(carry(u))}));setTimeout(goNow,Math.max(0,load.full-performance.now()))},GAUGE.ask)}function dzNames(){const out=[];if(typeof location==="undefined")return out;const take=s=>{try{for(const k of new URLSearchParams(s||"").keys())if(k.slice(0,2)==="dz"&&!out.includes(k))out.push(k)}catch(e){}};const navQ=w=>{try{const n=w.performance.getEntriesByType("navigation")[0];return n?new URL(n.name).search:""}catch(e){return""}};const addr=w=>{try{const n=w.performance.getEntriesByType("navigation")[0];return!n||new URL(n.name).pathname===w.location.pathname?w.location.search:""}catch(e){return""}};take(addr(window));take(navQ(window));try{if(parent!==window){take(addr(parent));take(navQ(parent))}}catch(e){}try{if(top!==window&&top!==parent){take(addr(top));take(navQ(top))}}catch(e){}return out}function carry(u){const add=[];const names=["loader","roomguard","roomrail","railhome","railhomefast","raildetailsfast","railaboutback","railorigin","loadwarm","loadxfade","loadfree","loadseam","loadsee","dzmemlo","dzoneroom","dzctx","dzbenchctx","dzerrui","dzbenchshrink","dzwindpark","dzfinderlate","dzdecode","dzarchaa","dztilefree","dzaboutlean","dzaboutpng","dzfinetone","dzreenter","lite","dzlite","dzliteflow","dzlitedpr","dzlitewarm","dzliteshot","dzlite4k","dzliteabout","dzliteprops","dzlitetins","dzfilmpng","dzm","dzmrail"];if(CARRY_DZ){for(const k of dzNames())if(!names.includes(k))names.push(k)}for(const k of names){const v=railQ(k);if(v!==void 0&&!new RegExp("[?&]"+k.replace(/[^\w]/g,"\\$&")+"=").test(u))add.push(encodeURIComponent(k)+"="+encodeURIComponent(v))}return add.length?u+(u.indexOf("?")<0?"?":"&")+add.join("&"):u}function handOver(u,i){try{const to=new URL(u,location.href);if(DETAILS_RAIL&&to.origin===location.origin&&/\/intro\.html$/.test(to.pathname)){homeOver(to);return}}catch(e){}if(LOADER_V1||!load.el)return;try{const font=performance.getEntriesByType("resource").map(e=>e.name).find(n=>/Archivo[^/]*\.woff2(\?|$)/.test(n))||"";const to=new URL(u,location.href);if(to.origin!==location.origin||!/film_bench\.html$/.test(to.pathname))return;sessionStorage.setItem("kr-handover",JSON.stringify({t:Date.now(),to:to.pathname,i,n:load.n,base:load.base,cycle:LOAD.cycle,css:CSS,font,html:el.outerHTML+load.el.outerHTML,...LOAD_STILL&&load.still?{still:(()=>{try{const cv=load.el.querySelector(".kl-wire");return cv&&cv.width?cv.toDataURL("image/png"):""}catch(e){return""}})()}:{},...LOAD_FREE?{fin:Math.round(Date.now()+Math.max(0,load.full-performance.now())),fade:LOAD.fade}:{}}))}catch(e){}}function homeOver(to){try{const font=performance.getEntriesByType("resource").map(e=>e.name).find(n=>/Archivo[^/]*\.woff2(\?|$)/.test(n))||"";const cp=el.cloneNode(true);cp.classList.remove("kr-going","kr-drag","kr-now","kr-open");cp.style.removeProperty("opacity");cp.style.opacity="1";cp.querySelectorAll(".kr-slot").forEach((s,j)=>{s.classList.remove("kr-busy");s.classList.toggle("on",j===0);s.setAttribute("aria-current",j===0?"true":"false")});cp.querySelectorAll(".kr-pour").forEach(p=>{p.style.height="0.00%"});const pb=cp.querySelector(".kr-bar");if(pb){pb.dataset.i="0";const bm=pb.querySelector(".kr-bm");if(bm)bm.setAttribute("aria-expanded","false");pb.querySelectorAll(".kr-pc > span").forEach((c,j)=>c.classList.toggle("on",j===0));const ik=pb.querySelector(".kr-bk i");if(ik)ik.style.transform="scaleX(0)"}sessionStorage.setItem("kr-handover-home",JSON.stringify({t:Date.now(),to:to.pathname,css:CSS,font,html:cp.outerHTML,...loadOver(to)||{}}))}catch(e){}}function loadOver(to){if(!DETAILS_START||LOADER_V1||!load.on||!load.el||load.i!==0||!/[?&]resume=details(&|$)/.test(to.search))return null;let still="";if(LOAD_STILL&&load.still){try{const cv=load.el.querySelector(".kl-wire");still=cv&&cv.width?cv.toDataURL("image/png"):""}catch(e){still=""}}return{load:load.el.outerHTML,i:0,base:load.base,cycle:LOAD.cycle,still,...LOAD_FREE?{fin:Math.round(Date.now()+Math.max(0,load.full-performance.now())),fade:LOAD.fade}:{}}}const load={el:null,i:-1,show:0,give:0,on:false,full:0,n:1,prev:"",base:0,claim:0,claimed:true,keep:null,past:0};const edgeN=()=>((Math.floor(Date.now()/LOAD.cycle)-load.base)%36+36)%36+1;const wire={raf:0,geo:null,fetched:false};const WIRE_NAMES=["cartridge","camera","hand","iris","print","ring"];const WIRE_POSE={cartridge:[.34,0,.74,0],camera:[.2,0,1,0],hand:[.18,1.25,1.22,0],iris:[0,0,.66,.35],print:[.5,0,.9,.55],ring:[.42,0,.98,0]};function wireGeo(){if(wire.geo)return wire.geo;const g2={};const L=[],push=(a,b)=>L.push(a[0],a[1],a[2],b[0],b[1],b[2]);{const W=.92,H=.62,NX=14,NY=10;const P=(i,j)=>{const x=-W+2*W*i/NX,y=-H+2*H*j/NY;return[x,y,.16*x*x+.04*y]};for(let j=0;j<=NY;j++)for(let i=0;i<NX;i++)push(P(i,j),P(i+1,j));for(let i=0;i<=NX;i++)for(let j=0;j<NY;j++)push(P(i,j),P(i,j+1));for(let i=0;i<NX;i++)for(let j=0;j<NY;j++)if((i+j)%2===0)push(P(i,j),P(i+1,j+1));g2.print=new Float32Array(L);L.length=0}{const R=.9,n=16;for(let tier=-1;tier<=1;tier++)for(let i=0;i<n;i++){const a0=i/n*Math.PI*2+tier*.19,a1=a0+Math.PI*2/n*.72,y0=tier*.34-.13,y1=y0+.26;const P=(a,y)=>[Math.cos(a)*R,y,Math.sin(a)*R],qd=[P(a0,y0),P(a1,y0),P(a1,y1),P(a0,y1)];for(let e=0;e<4;e++)push(qd[e],qd[(e+1)%4])}g2.ring=new Float32Array(L);L.length=0}wire.geo=g2;if(!wire.fetched){wire.fetched=true;for(const n of["cartridge","camera","hand"])fetch(`/assets/loader/${n}.json`).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const bin=atob(j.data),b16=new Int16Array(bin.length/2),out=new Float32Array(b16.length);for(let i=0;i<b16.length;i++)b16[i]=(bin.charCodeAt(i*2)|bin.charCodeAt(i*2+1)<<8)<<16>>16;for(let i=0;i<b16.length;i++)out[i]=b16[i]/32e3;g2[n]=out}).catch(()=>{})}return g2}function wireIris(open){const L=[],push=(a,b)=>L.push(a[0],a[1],a[2],b[0],b[1],b[2]),R=.95,N=48,TAU=Math.PI*2;for(const r of[R,R*.86])for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU;push([Math.cos(a0)*r,Math.sin(a0)*r,0],[Math.cos(a1)*r,Math.sin(a1)*r,0])}const ap=.12+.62*open,tw=.9-.5*open;for(let k=0;k<6;k++){const a=k/6*TAU,b=a+TAU/6;const pa=[Math.cos(a+tw)*ap,Math.sin(a+tw)*ap,0],pb=[Math.cos(b+tw)*ap,Math.sin(b+tw)*ap,0];push(pa,pb);push(pa,[Math.cos(a)*R*.86,Math.sin(a)*R*.86,0])}return new Float32Array(L)}const wirePull=x=>{let t=x;for(let i=0;i<8;i++){const bx=3*(1-t)*(1-t)*t*.6+3*(1-t)*t*t*.25+t*t*t-x;const dx=3*(1-t)*(1-t)*.6+6*(1-t)*t*(.25-.6)+3*t*t*(1-.25);if(Math.abs(bx)<1e-5||!dx)break;t=Math.min(1,Math.max(0,t-bx/dx))}return 3*(1-t)*t*t+t*t*t};function wireStart(d,still){const cv=d.querySelector(".kl-wire");if(!cv||wire.raf)return;const ctx=cv.getContext("2d"),g2=wireGeo();const bucket=[[],[],[]];const draw2=(segs,cx,cy,scale,yaw,pitch,roll,alpha)=>{const cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll),D=3.2;bucket[0].length=bucket[1].length=bucket[2].length=0;for(let i=0;i<segs.length;i+=6){let zs=0;const pt=[0,0,0,0];for(let e=0;e<2;e++){let x=segs[i+e*3],y=segs[i+e*3+1],z=segs[i+e*3+2];const x1=x*cr-y*sr,y1=x*sr+y*cr;x=x1;y=y1;const x2=x*cyw+z*syw,z2=-x*syw+z*cyw;x=x2;z=z2;const y3=y*cp-z*sp,z3=y*sp+z*cp;y=y3;z=z3;const k=scale*D/(D+z);pt[e*2]=cx+x*k;pt[e*2+1]=cy-y*k;zs+=z}bucket[zs<-.35?0:zs<.45?1:2].push(pt[0],pt[1],pt[2],pt[3])}const A=[1,.55,.22];for(let b=0;b<3;b++){const LL=bucket[b];if(!LL.length)continue;ctx.globalAlpha=alpha*A[b];ctx.beginPath();for(let i=0;i<LL.length;i+=4){ctx.moveTo(LL[i],LL[i+1]);ctx.lineTo(LL[i+2],LL[i+3])}ctx.stroke()}};const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);const seg=(t,a,b)=>sm((t-a)/(b-a));const story=(t,T)=>{const c=LOAD.cycle/1e3;const flashAt=(3+.58)*c;const up=seg(t,1.1*c,1.9*c)*(1-seg(t,4.35*c,5.2*c));const hold=seg(t,1.45*c,2*c)*(1-seg(t,4.6*c,5.35*c));const lift=seg(t,2*c,3*c)*(1-seg(t,3.9*c,4.8*c));const flash=t>=flashAt?Math.max(0,1-(t-flashAt)/.55):0;return{up,hold,lift,flash,T}};const TAU=Math.PI*2;const runEl=d.querySelector(".kl-bot .kl-run");const filmPhase=()=>{if(window.__klFreeze)return window.__klFreeze;if(LOAD_STILL&&load.still)return{n:0,ph:0};try{const an=runEl&&runEl.getAnimations?runEl.getAnimations()[0]:null;const ct=an&&an.currentTime!=null?+an.currentTime:NaN;if(Number.isFinite(ct))return{n:Math.floor(ct/LOAD.cycle),ph:ct%LOAD.cycle/LOAD.cycle}}catch(e){}const now=Date.now();return{n:Math.floor(now/LOAD.cycle),ph:now%LOAD.cycle/LOAD.cycle}};const HULL={lt:[-102.5,-2],tl:[-23.3,-47.5],tr:[25,-50],rt:[119.2,-2],br:[25,46.7],bl:[-23.3,44]};const TORSO=[[-1.7,-31.7],[-10,-30.3],[-12.5,-25.8],[-20,-24.2],[-28.3,-17.5],[-32,-10],[-32.5,-2],[-32,5.8],[-28.3,13.3],[-20,20],[-12.5,21.7],[-10,26.3],[-1.7,28]];const HEAD={x:14.5,y:-2.5,r0:19,r1:10.5};const OAR={pivotX:-12.7,pivotY:[-48,45],inb:19.7,outb:48.7,blade:[33,13],thF:-.594,thC:.62};const RINGS=[47,67,87,107,127];const LOAD_RINGS=(()=>{try{return new URLSearchParams(location.search).get("dzloadrings")==="1"}catch(e){return false}})();const STREAKS=[[-180,-125,-73],[50,115,-92],[80,120,70],[-85,-45,97],[145,170,35],[65,75,115]];let grainAt=-1;const neon=(pathFn,a,lw)=>{ctx.globalAlpha=a*.09;ctx.lineWidth=lw*2.6;ctx.beginPath();pathFn();ctx.stroke();ctx.globalAlpha=a;ctx.lineWidth=lw;ctx.beginPath();pathFn();ctx.stroke()};const rough=(pathFn,a,S)=>{ctx.globalAlpha=a;ctx.beginPath();pathFn(0,0);ctx.stroke();ctx.globalAlpha=a*.45;ctx.beginPath();pathFn(.5*S,-.45*S);ctx.stroke()};const rrect=(x,y,w,h,r)=>{if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)};const drawBoat=(w,h)=>{const U=w/116,cx0=w/2,cy0=h/2;const gw=36*U,gh=24*U,S=gw/400,now=LOAD_STILL?load.still?0:(performance.now()-(wire.t0||0))/1e3:performance.now()/1e3;const X=px=>cx0+px*S,Y=py=>cy0+py*S;const{n,ph}=filmPhase();const drive=ph>=.58,move=drive?wirePull((ph-.58)/.42):0;const rec=drive?1:sm(ph/.58);const th=drive?OAR.thC+(OAR.thF-OAR.thC)*move:OAR.thF+(OAR.thC-OAR.thF)*rec;if(drive&&grainAt!==n){grainAt=n;const k=(n*7919%13+13)%13;d.style.setProperty("--kl-gx",(k%5-2)*3+"px");d.style.setProperty("--kl-gy",(k%3-1)*4+"px")}ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle="#f4f0e8";ctx.save();ctx.beginPath();ctx.rect(cx0-gw/2,cy0-gh/2,gw,gh);ctx.clip();ctx.globalAlpha=1;ctx.fillStyle="#070707";ctx.fillRect(cx0-gw/2,cy0-gh/2,gw,gh);const S_GATE=S;{const S2=S_GATE*LOAD_BOAT_K,X2=px=>cx0+px*S2,Y2=py=>cy0+py*S2;const surge=drive?Math.sin(Math.PI*move)*3.5:0;const lean=drive?-5+5*move:-5*rec;const bx=px=>X2(px+surge),by=Y2;const oars=[-1,1].map(sgn=>{const px=OAR.pivotX,py=sgn<0?OAR.pivotY[0]:OAR.pivotY[1];const ux=Math.sin(th),uy=sgn<0?-Math.cos(th):Math.cos(th);return{sgn,px,py,ux,uy,hx:px-ux*OAR.inb,hy:py-uy*OAR.inb,out:Math.atan2(uy,ux)}});const wa=drive?sm(move/.3):ph<.35?1-ph/.35:0;if(wa>.01){const grow=drive?move*3:3+ph/.35*7;for(const o of oars){const bcx=o.px+o.ux*(OAR.outb+8),bcy=o.py+o.uy*(OAR.outb+8),sg=o.sgn;const arcs=[[25,o.out+sg*.16,o.out+sg*1.38,1],[35,o.out+sg*.12,o.out+sg*1.42,.75],[27,o.out-sg*2.81,o.out-sg*1.76,.85]];for(const[r,a0,a1,k]of arcs){neon(()=>ctx.arc(bx(bcx),by(bcy),(r+grow)*S2,Math.min(a0,a1),Math.max(a0,a1)),wa*.8*k,Math.max(.8,1.5*S2))}}}const P=k=>[bx(HULL[k][0]),by(HULL[k][1])];neon(()=>{ctx.moveTo(...P("lt"));ctx.quadraticCurveTo(bx(-66),by(-31),...P("tl"));ctx.quadraticCurveTo(bx(0),by(-51.5),...P("tr"));ctx.quadraticCurveTo(bx(74),by(-28),...P("rt"));ctx.quadraticCurveTo(bx(74),by(26),...P("br"));ctx.quadraticCurveTo(bx(0),by(47.5),...P("bl"));ctx.quadraticCurveTo(bx(-66),by(27),...P("lt"))},.96,Math.max(1,2.3*S2));neon(()=>{ctx.moveTo(...P("lt"));ctx.lineTo(...P("rt"));ctx.moveTo(bx(-53.3),by(-2));ctx.lineTo(...P("tl"));ctx.moveTo(bx(-53.3),by(-2));ctx.lineTo(...P("bl"));ctx.moveTo(...P("tr"));ctx.lineTo(bx(55),by(-2));ctx.lineTo(...P("br"));ctx.moveTo(...P("tr"));ctx.lineTo(bx(14.2),by(-22.5));ctx.moveTo(...P("br"));ctx.lineTo(bx(14.2),by(18.3))},.94,Math.max(.9,1.9*S2));neon(()=>{ctx.moveTo(bx(-53.3),by(-2));ctx.lineTo(bx(-38.3),by(-13.3));ctx.moveTo(bx(-53.3),by(-2));ctx.lineTo(bx(-38.3),by(10));ctx.moveTo(bx(55),by(-2));ctx.lineTo(bx(35),by(-8.3));ctx.moveTo(bx(55),by(-2));ctx.lineTo(bx(35),by(5))},.55,Math.max(.7,1.2*S2));for(const o of oars){const nx=-o.uy,ny=o.ux,hw=2.1;const ex=o.px+o.ux*(OAR.outb-OAR.blade[0]/2),ey=o.py+o.uy*(OAR.outb-OAR.blade[0]/2);neon(()=>{ctx.moveTo(bx(o.hx+nx*hw),by(o.hy+ny*hw));ctx.lineTo(bx(ex+nx*hw),by(ey+ny*hw));ctx.moveTo(bx(o.hx-nx*hw),by(o.hy-ny*hw));ctx.lineTo(bx(ex-nx*hw),by(ey-ny*hw))},.96,Math.max(.8,1.4*S2));const bl=OAR.blade[0],bwid=OAR.blade[1]*(drive?1:.42);ctx.save();ctx.translate(bx(o.px+o.ux*OAR.outb),by(o.py+o.uy*OAR.outb));ctx.rotate(o.out);neon(()=>{const x0=-bl/2*S2,x1=bl/2*S2,hwb=bwid/2*S2,neck=2.1*S2,sh=7*S2,r=Math.min(hwb,4.5*S2);ctx.moveTo(x0,-neck);ctx.lineTo(x0+sh,-hwb);ctx.lineTo(x1-r,-hwb);ctx.quadraticCurveTo(x1,-hwb,x1,-hwb+r);ctx.lineTo(x1,hwb-r);ctx.quadraticCurveTo(x1,hwb,x1-r,hwb);ctx.lineTo(x0+sh,hwb);ctx.lineTo(x0,neck);ctx.moveTo(x0+sh+2*S2,0);ctx.lineTo(x1-4*S2,0)},.96,Math.max(1,2*S2));ctx.restore()}ctx.globalAlpha=1;ctx.fillStyle="#050505";ctx.beginPath();ctx.moveTo(bx(TORSO[0][0]+lean),by(TORSO[0][1]));for(const q of TORSO)ctx.lineTo(bx(q[0]+lean),by(q[1]));ctx.lineTo(bx(8+lean),by(28));ctx.lineTo(bx(8+lean),by(-31.7));ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(bx(HEAD.x+lean*.5),by(HEAD.y),HEAD.r0*S2,0,TAU);ctx.fill();const[t0,b0]=oars;neon(()=>{ctx.moveTo(bx(t0.hx),by(t0.hy));for(let i=1;i<TORSO.length-1;i++)ctx.lineTo(bx(TORSO[i][0]+lean*(1-Math.abs(TORSO[i][1])/40)),by(TORSO[i][1]));ctx.lineTo(bx(b0.hx),by(b0.hy))},.96,Math.max(1,2.3*S2));neon(()=>{ctx.moveTo(bx(-3.3+lean),by(-11.7));ctx.quadraticCurveTo(bx(-9.5+lean),by(-2),bx(-3.3+lean),by(7.5))},.9,Math.max(.9,1.8*S2));for(const o of oars){ctx.save();ctx.translate(bx(o.hx),by(o.hy));ctx.rotate(o.out);neon(()=>rrect(-4.5*S2,-3.6*S2,9*S2,7.2*S2,2*S2),.96,Math.max(1,2*S2));ctx.restore()}const hx=HEAD.x+lean*.5;neon(()=>{ctx.arc(bx(hx),by(HEAD.y),HEAD.r0*S2,0,TAU)},.96,Math.max(1,2.4*S2));neon(()=>{ctx.arc(bx(hx),by(HEAD.y),HEAD.r1*S2,0,TAU)},.96,Math.max(1,2.4*S2));neon(()=>{ctx.moveTo(bx(hx+13.5),by(HEAD.y-14));ctx.lineTo(bx(hx+16.5),by(HEAD.y-16.5))},.9,Math.max(1,2*S2))}ctx.restore();const tx=X(LOAD_TIN_X),ty=Y(1)+Math.sin(now*1.35)*.9*S;const box=cv.getBoundingClientRect();if(box.left+tx+135*S<innerWidth&&innerWidth>=600){ctx.strokeStyle="#ece7de";if(!LOAD_RINGS){const ARCS=[[107,.26],[127,.17]];for(let k=0;k<ARCS.length;k++){const breathe=1+.05*Math.sin(Math.PI*move)+.012*Math.sin(now*.8+k);const rx=ARCS[k][0]*S*breathe,ry=rx*.52,h2=ARCS[k][1];ctx.lineWidth=Math.max(.7,1*S);for(const c of[-Math.PI/2,Math.PI/2])rough((ox,oy)=>ctx.ellipse(tx+ox,ty+oy,rx,ry,0,c-h2,c+h2),.42-k*.045,S)}}if(LOAD_RINGS)for(let k=0;k<RINGS.length;k++){const breathe=1+.05*Math.sin(Math.PI*move)+.012*Math.sin(now*.8+k);const rx=RINGS[k]*S*breathe,ry=rx*.52;ctx.lineWidth=Math.max(.7,1*S);ctx.setLineDash([(70+k*23)*S,(14+k%3*9)*S,(26+k*7)*S,(9+k*4)*S,(110-k*9)*S,(22+k%2*15)*S]);ctx.lineDashOffset=-((n+move)*(9+k*3)+k*37)*S;rough((ox,oy)=>ctx.ellipse(tx+ox,ty+oy,rx,ry,0,0,TAU),.42-k*.045,S)}ctx.setLineDash([]);ctx.lineWidth=Math.max(.7,1.1*S);if(LOAD_RINGS)for(let i=0;i<STREAKS.length;i++){const[x0,x1,yy]=STREAKS[i],dx=Math.sin(now*.5+i*1.7)*4;rough((ox,oy)=>{for(let j=0;j<=12;j++){const x=tx+(x0+(x1-x0)*(j/12)+dx)*S+ox,y=ty+(yy+Math.sin(j*.55+now*.9+i)*1.1-(j>9?(j-9)*1.4:0))*S+oy;if(j)ctx.lineTo(x,y);else ctx.moveTo(x,y)}},.42,S)}const phi=Math.PI*(n+move),R=27.5*S,top2=ty-40*S,bot=ty+42.5*S;const body=ctx.createLinearGradient(tx-R,0,tx+R,0);body.addColorStop(0,"#0e0e0e");body.addColorStop(Math.min(.95,Math.max(.05,.62+.25*Math.sin(phi))),"#272727");body.addColorStop(1,"#101010");ctx.fillStyle=body;ctx.globalAlpha=1;ctx.fillRect(tx-R,top2,2*R,bot-top2);ctx.lineWidth=Math.max(.8,1.3*S);rough((ox,oy)=>{ctx.rect(tx-R+ox,top2+oy,2*R,bot-top2)},.85,S);rough((ox,oy)=>{ctx.rect(tx-R-1.5*S+ox,top2-5*S+oy,2*R+3*S,5.5*S)},.8,S);rough((ox,oy)=>{ctx.rect(tx-11*S+ox,top2-15*S+oy,22*S,10*S)},.8,S);rough((ox,oy)=>{ctx.rect(tx-R-1.5*S+ox,bot-6*S+oy,2*R+3*S,6.5*S)},.8,S);ctx.lineWidth=Math.max(.6,.9*S);for(let k=0;k<10;k++){const a=phi+k/10*TAU,c=Math.cos(a);if(c<.15)continue;ctx.globalAlpha=.5*c;const x=tx+R*.94*Math.sin(a);ctx.beginPath();ctx.moveTo(x,bot-3*S);ctx.lineTo(x+1.5*S,bot-3*S);ctx.stroke()}for(const off of[-.9,Math.PI-.9]){const a=phi+off,c=Math.cos(a);if(c<.1)continue;ctx.globalAlpha=.55*c;const x=tx+R*Math.sin(a);ctx.beginPath();ctx.moveTo(x,top2+6*S);ctx.lineTo(x,bot-10*S);ctx.stroke()}ctx.fillStyle=window.__kwOld?"#f4f0e8":"#F2EDE4";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=`500 ${(9.6*S).toFixed(2)}px Archivo, system-ui, sans-serif`;try{ctx.letterSpacing=(2.7*S).toFixed(2)+"px"}catch(e){}const room=bot-top2-16*S;for(const[word,off]of[["KINORIA",0],["ISO WAIT",Math.PI]]){const a=phi+off-.55,c=Math.cos(a);if(c<.04)continue;const fit2=Math.min(1,room/Math.max(1,ctx.measureText(word).width));ctx.save();ctx.globalAlpha=.95*Math.min(1,c*1.6);ctx.translate(tx+R*.9*Math.sin(a),ty+1.5*S);ctx.scale(c,fit2);ctx.rotate(-Math.PI/2);ctx.fillText(word,0,0);ctx.restore()}try{ctx.letterSpacing="0px"}catch(e){}}ctx.globalAlpha=1};const drawStory=(w,h,unit,now)=>{const T=LOAD.cycle*6/1e3,t=(now/1e3%T+T)%T,st=story(t,T);const cx=w/2,cy=h/2,camS=unit*.8;const gw=36*(w/116),gh=gw*(24/36);ctx.save();ctx.beginPath();ctx.rect(cx-gw/2,cy-gh/2,gw,gh);ctx.clip();const spin=now/1e3*.6;const face=.32+TAU*Math.round((spin-.32)/TAU);const yaw=spin+(face-spin)*st.hold;const bob=Math.sin(now/1e3*1.6)*.035*(1-st.hold);const camY=cy-(bob+.02*st.hold-.26*st.lift)*camS;const pitch=.22-.16*st.lift;const hy=cy+(1.05+(1-st.up)*2.1-.22*st.lift)*camS;if(g2.hand&&st.up>.001)draw2(g2.hand,cx,hy,camS*1.03,0,.9-.1*st.lift,0,.9*Math.min(1,st.up*1.6));if(g2.camera)draw2(g2.camera,cx,camY,camS,yaw,pitch,0,.95);if(st.flash>.002){ctx.globalAlpha=.85*st.flash*st.flash;ctx.fillStyle="#fffaf0";ctx.fillRect(cx-gw/2,cy-gh/2,gw,gh);ctx.globalAlpha=1}ctx.restore()};const frame=()=>{wire.raf=still&&cv.clientWidth?0:requestAnimationFrame(frame);const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.strokeStyle="#f2ede4";ctx.lineWidth=.75;ctx.lineJoin="round";const m=w/116,pitchPx=38*m,unit=10.5*m;if(LOAD_BOAT){drawBoat(w,h);return}if(LOAD_STORY){drawStory(w,h,unit,Date.now());return}const now=Date.now(),n=Math.floor(now/LOAD.cycle),ph=now%LOAD.cycle/LOAD.cycle;const move=ph<.58?0:wirePull((ph-.58)/.42);for(let slot=-2;slot<=2;slot++){const k=n+slot,name=WIRE_NAMES[(k%WIRE_NAMES.length+WIRE_NAMES.length)%WIRE_NAMES.length];const x=w/2+(slot-move)*pitchPx;const dist=Math.abs(x-w/2)/pitchPx;const alpha=Math.max(0,1-dist*.72)*.9;if(alpha<.02)continue;let segs=g2[name];if(name==="iris"){const inGate=Math.max(0,1-dist*2);segs=wireIris(inGate*(.5-.5*Math.cos(ph*Math.PI*2)))}if(!segs)continue;const pose=WIRE_POSE[name];const yaw=pose[3]?pose[3]*Math.sin(now/1e3*.9+k):now/1e3*.55+k*1.3;draw2(segs,x,h/2,unit*pose[2],yaw,pose[0],pose[1],alpha)}ctx.globalAlpha=1};wire.raf=requestAnimationFrame(frame)}function wireStop(){if(wire.raf){cancelAnimationFrame(wire.raf);wire.raf=0}}function grainTile(soft){const key=soft?"s":"u";if(grainTile[key])return grainTile[key];try{const c=document.createElement("canvas");c.width=c.height=160;const x=c.getContext("2d"),im=x.createImageData(160,160);let seed=soft?2654435769:2246822507;const rnd=LOAD_STILL?()=>{seed=seed+1831565813|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}:Math.random;for(let i=0;i<im.data.length;i+=4){const v=soft?128+(rnd()-.5)*150|0:rnd()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=soft?255:26}x.putImageData(im,0,0);grainTile[key]=`url(${c.toDataURL()})`}catch(e){grainTile[key]="none"}return grainTile[key]}function loadEl(){if(load.el)return load.el;const d=document.createElement("div");d.id="kr-load";d.setAttribute("role","status");if(LOAD_TOP<1)d.classList.add("kl-see");if(LOADER_V1){d.className="kl-v1";d.innerHTML=`<div class="kl-box"><div class="kl-frame"><i class="kl-adv"></i></div><div class="kl-cap"><span class="kl-n"></span><span class="kl-t"></span><span class="kl-c">01</span></div></div>`;const c=d.querySelector(".kl-c");d.querySelector(".kl-adv").addEventListener("animationiteration",()=>{load.n=load.n%36+1;c.textContent=String(load.n).padStart(2,"0")})}else{d.innerHTML=`<div class="kl-box"><div class="kl-film">`+(LOAD_WIRE?`<canvas class="kl-wire" aria-hidden="true"></canvas>`:"")+`<div class="kl-rb kl-top"><i class="kl-run"></i></div><div class="kl-frame"></div><div class="kl-rb kl-bot"><i class="kl-run"></i></div><span class="kl-c">1</span></div><div class="kl-cap"><span class="kl-n"></span><span class="kl-t"></span></div></div>`;const c=d.querySelector(".kl-c");if(LOAD_BOAT){d.classList.add("kl-boat");d.style.setProperty("--kl-grain",grainTile());d.style.setProperty("--kl-soft",grainTile(true))}d.querySelector(".kl-bot .kl-run").addEventListener("animationiteration",()=>{load.n=edgeN();c.textContent=String(load.n)})}for(const t of["pointerdown","pointerup","mousedown","mouseup","click","wheel","touchstart","touchmove"])d.addEventListener(t,e=>e.stopPropagation(),{passive:true});if(pm&&pm.bar)d.classList.add("kl-m");(document.body||document.documentElement).appendChild(d);load.el=d;return d}function railHold(on){if(on){if(el.style.getPropertyPriority("opacity")==="important")return;load.prev=el.style.opacity;el.style.setProperty("opacity","1","important")}else if(el.style.getPropertyPriority("opacity")==="important"){el.style.removeProperty("opacity");if(load.prev)el.style.opacity=load.prev}}function loadShow(now,base,fin){clearTimeout(load.show);load.show=0;const d=loadEl();if(load.on)return;load.on=true;d.style.opacity="";d.style.animation="";if(LOADER_V1){load.n=1;d.querySelector(".kl-c").textContent="01"}else{load.base=typeof base==="number"?base:Math.floor(Date.now()/LOAD.cycle);load.n=edgeN();d.querySelector(".kl-c").textContent=String(load.n);const still=LOAD_STILL&&!now&&load.still;if(!still){const ph=LOAD_STILL&&now?"0ms":-(Date.now()%LOAD.cycle)+"ms";d.querySelectorAll(".kl-run").forEach(r=>{r.style.animationDelay=ph});d.classList.add("kl-live")}else d.classList.remove("kl-live");if(!still)load.still=false;wire.t0=performance.now();if(LOAD_WIRE)wireStart(d,still)}if(now){d.style.transition="none";d.classList.add("kl-on");void d.offsetWidth;d.style.transition="";load.full=performance.now();const rem=typeof fin==="number"?fin-Date.now():0;if(LOAD_FREE&&!LOADER_V1&&rem>0&&rem<LOAD.fade){d.style.animation=`kl-in ${LOAD.fade}ms ease ${-(LOAD.fade-rem)}ms`;const off=e=>{if(e.target===d&&e.animationName==="kl-in"){d.style.animation="";d.removeEventListener("animationend",off)}};d.addEventListener("animationend",off);load.full=performance.now()+rem}}else{void d.offsetWidth;d.classList.add("kl-on");load.full=performance.now()+LOAD.fade}d.dataset.on="1";railHold(true);load.past=0;if(LOAD_SEAM){const count=()=>{if(!load.on)return;if(performance.now()>=load.full)load.past++;if(load.past<2)requestAnimationFrame(count)};requestAnimationFrame(count)}}function loadMove(){if(!load.still)return;load.still=false;const d=load.el;if(!d||!load.on||LOADER_V1)return;d.querySelectorAll(".kl-run").forEach(r=>{r.style.animationDelay="0ms"});d.classList.add("kl-live");if(LOAD_WIRE){wireStop();wire.t0=performance.now();wireStart(d,false)}}function whenIn(cb){const step=()=>{if(!load.on){cb();return}const w=load.full-performance.now();if(w>0){setTimeout(step,w);return}if(load.past>=2){cb();return}requestAnimationFrame(step)};step()}function unlift(){const d=load.el;if(!d||d.style.opacity==="")return;d.style.transition=`opacity ${LOAD.fade}ms ease`;d.style.opacity="";setTimeout(()=>{if(d.style.opacity==="")d.style.transition=""},LOAD.fade+20)}function relabel(i,pressed){unlift();const s=sections[i];const d=loadEl();d.querySelector(".kl-n").textContent=s?s.n:"";d.querySelector(".kl-t").textContent=s?s.t:"";d.setAttribute("aria-label","Loading "+(s?s.t:""));load.i=i;clearTimeout(load.claim);load.claimed=!pressed;if(pressed)load.claim=setTimeout(()=>{if(load.i===i&&!load.claimed)api.drawn(i)},LOAD.claim)}api.wait=(i,o={})=>{if(!RAIL_LOADER)return false;if(load.i!==i)relabel(i,false);else unlift();load.claimed=true;clearTimeout(load.claim);clearTimeout(load.give);load.give=setTimeout(()=>api.drawn(i),LOAD.give);if(o.now)loadShow(true,o.base,o.fin);else if(o.soon&&!LOADER_V1&&!load.on)loadShow(false);else if(!load.on&&!load.show)load.show=setTimeout(()=>loadShow(false),LOAD.after);return true};api.drawn=i=>{if(i!==void 0&&load.i!==i)return false;clearTimeout(load.show);load.show=0;clearTimeout(load.give);clearTimeout(load.claim);load.claimed=true;load.i=-1;load.still=false;if(!load.on)return true;load.on=false;const d=load.el;d.style.animation="";const lifted=d.style.opacity!=="";if(lifted){d.style.transition=`opacity ${LOAD.out}ms linear,visibility 0s linear ${LOAD.out}ms`;d.style.opacity="0"}d.classList.remove("kl-on");d.dataset.on="";const letGo=()=>{if(load.on)return;if(load.keep&&load.keep()){setTimeout(letGo,100);return}load.keep=null;railHold(false)};setTimeout(()=>{if(!load.on){d.classList.remove("kl-live");wireStop();if(lifted){d.style.opacity="";d.style.transition=""}}letGo()},LOAD.out);return true};api.lifting=(i,k,ms=LOAD.out)=>{if(!RAIL_LOADER||load.i!==i)return false;k=Math.max(0,Math.min(1,+k||0));if(!load.on||k>=1)return api.drawn(i);const d=load.el;d.style.transition=`opacity ${Math.max(0,ms|0)}ms linear`;d.style.opacity=Math.min(LOAD_TOP,1-k).toFixed(3);return true};api.q=name=>railQ(name);api.carry=u=>carry(u);api.homeOver=u=>{if(!DETAILS_RAIL&&!HOME_RAIL)return false;try{homeOver(new URL(u,location.href));return true}catch(e){return false}};api.leave=(i,u)=>{if(!DETAILS_START||!RAIL_LOADER||LOADER_V1||!sections[i])return false;api.wait(i);if(LOAD_STILL&&!load.on)load.still=true;loadShow(false);whenIn(()=>{handOver(u,i);kGo(u)});return true};api.loading=()=>({on:RAIL_LOADER,i:load.i,up:load.on,pending:!!load.show,op:load.el?+getComputedStyle(load.el).opacity:0,n:load.n});function home(){kva("menu_jump",{to:"home"});if(busy)release(false);for(const r of routes()){if(typeof r.home!=="function")continue;try{if(r.home()===true)return}catch(err){console.error("[rail] route.home threw",err)}}const homeUrl=new URL((INNER[location.port]?"http://127.0.0.1:5178":"")+RAIL.home,location.href);if(RAIL_HOME_FAST)homeUrl.searchParams.set("resume","hero");const u=CARRY_DZ?carry(homeUrl.href):homeUrl.href;if(HOME_RAIL&&RAIL_HOME_FAST)homeOver(homeUrl);el.classList.add("kr-going");let w=window;try{if(top!==window&&top.location.href)w=top}catch(e){}if(w.__kaddr)w.__kaddr.go(u);else w.location.href=u}const mark=document.createElement("i");mark.className="kr-mark";list.appendChild(mark);let down=null,dwell=0,seekRaf=0,seekWant=null,sank=-1,justDragged=false,clickGuard=0;let wasAt=null,seekOK=false;function onStack(y){if(!slots.length)return false;const a=slots[0].el.getBoundingClientRect();const b=slots[slots.length-1].el.getBoundingClientRect();return y>=a.top&&y<=b.bottom}function pick(y){let i=0,k=0;for(let j=0;j<slots.length;j++){const r=slots[j].el.getBoundingClientRect();if(j===0&&y<r.top)return[0,0];if(y<=r.bottom||j===slots.length-1){i=j;k=Math.max(0,Math.min(1,(y-r.top)/Math.max(1,r.height)));break}}return[i,k]}function seekNow(){seekRaf=0;if(!seekWant)return;const[i,k]=seekWant;seekWant=null;if(routeSeek(i,k))seekOK=true}function sink(i,k){if(sank===i)return;sank=i;routeGo(i,k,true)}let trail=[];function travelled(){const now=Date.now();trail=trail.filter(e=>now-e[0]<200);return trail.length<2?0:Math.abs(trail[trail.length-1][1]-trail[0][1])}function dragTo(y){trail.push([Date.now(),y]);const[i,k]=pick(y);if(i!==dragI){dragI=i;seekOK=false;clearTimeout(dwell);const settle=()=>{if(dragI!==i)return;if(travelled()>24){dwell=setTimeout(settle,140);return}sink(i,lastK)};dwell=setTimeout(settle,140)}lastI=i;lastK=k;paint(i,k);const r=list.getBoundingClientRect();mark.style.top=(y-r.top)/railK()+"px";seekWant=[i,k];if(!seekRaf)seekRaf=requestAnimationFrame(seekNow)}function dragEnd(commit){clearTimeout(dwell);cancelAnimationFrame(seekRaf);seekRaf=0;seekWant=null;el.classList.remove("kr-drag");const i=dragI,k=lastK,scrubbed=seekOK,was=wasAt;const pend=heldPend;dragI=-1;heldPend=null;sank=-1;down=null;wasAt=null;seekOK=false;justDragged=true;clearTimeout(clickGuard);clickGuard=setTimeout(()=>{justDragged=false},300);if(!commit){const back=pend||was;if(back){lastI=-2;api.at(back[0],back[1])}return}if(i<0)return;if(scrubbed){routeSeek(i,k);return}if(was){lastI=was[0];lastK=was[1]}jump(i,sections[i],k)}if(RAIL_DRAG){list.addEventListener("dragstart",e=>e.preventDefault());list.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;if(!onStack(e.clientY))return;down={y:e.clientY,id:e.pointerId,moved:false};wasAt=lastI>=-1?[lastI,lastK]:null;release(false);e.preventDefault();try{list.setPointerCapture(down.id)}catch(err){}dragTo(e.clientY)});list.addEventListener("pointermove",e=>{if(!down)return;if(!down.moved){if(Math.abs(e.clientY-down.y)<4)return;down.moved=true;el.classList.add("kr-drag")}e.preventDefault();dragTo(e.clientY)});const up=e=>{if(!down)return;e.preventDefault();dragEnd(true);try{list.releasePointerCapture(e.pointerId)}catch(err){}};list.addEventListener("pointerup",up);list.addEventListener("pointercancel",()=>{if(down)dragEnd(false)});list.addEventListener("click",e=>{if(justDragged){e.preventDefault();e.stopPropagation()}},true)}slots.forEach((s,i)=>{s.el.addEventListener("keydown",e=>{let to=-1;if(e.key==="ArrowUp"||e.key==="ArrowLeft")to=i-1;else if(e.key==="ArrowDown"||e.key==="ArrowRight")to=i+1;else if(e.key==="Home")to=0;else if(e.key==="End")to=sections.length-1;else return;e.preventDefault();to=Math.max(0,Math.min(sections.length-1,to));slots[to].el.focus();jump(to,sections[to],0)})});api.arrived=index=>{if(!busy)return false;if(index!==void 0&&(index|0)!==busy.i)return false;return land()};api.arm=index=>{const i=Math.max(0,Math.min(sections.length-1,index|0));arm(i);return i};api.cancel=()=>release();api.going=()=>busy?busy.i:-1;api.jump=(index,local)=>{const i=Math.max(0,Math.min(sections.length-1,index|0));jump(i,sections[i],local)};api.nav=()=>({railgo:RAIL_GO,raildrag:RAIL_DRAG,railv1:RAIL_V1,shut:getComputedStyle(el).getPropertyValue("--kr-shut").trim(),open:getComputedStyle(el).getPropertyValue("--kr-open").trim(),ink:slots.map(s=>+(parseFloat(s.pour.style.height)||0).toFixed(2)),route:routes().length,where:(()=>{for(const r of routes()){try{const w=r.where?r.where():-1;if(w>=0)return w}catch(e){}}return-1})(),at:[lastI,lastK],busy:busy?busy.i:-1,drag:dragI,sank,bar:pm&&pm.bar?{phone:phone(),open:pm.open}:null});api.scanTo=y=>{if(!RAIL_DRAG)return false;if(wasAt===null&&dragI<0)wasAt=lastI>=-1?[lastI,lastK]:null;el.classList.add("kr-drag");dragTo(y);return true};api.scanEnd=(commit=true)=>{if(dragI<0)return false;dragEnd(commit);return true};api.light=(on=true)=>el.classList.toggle("kr-light",!!on);let pinned=false,pinWant=null,pinTimer=0;api.fade=k=>{const v=Math.max(0,Math.min(1,k)).toFixed(3);if(pinned){pinWant=v;if(+v>=1)api.pin(false);return}el.style.opacity=v};api.pin=(on=true)=>{clearTimeout(pinTimer);if(on){pinned=true;pinWant=null;el.style.opacity="1";pinTimer=setTimeout(()=>{pinned=false;pinWant=null},2e4);return}if(!pinned)return;pinned=false;if(pinWant!==null)el.style.opacity=pinWant;pinWant=null};api.pinned=()=>pinned;api.show=()=>{el.hidden=false};api.hide=()=>{ovClose();el.hidden=true};api.destroy=()=>{ovClose();el.remove()};if(RAIL_BAR){pm={mq:null,bar:null,btn:null,ov:null,cells:[],ink:null,home:null,items:[],inks:[],open:false,cw:null,i:-2,k:0,side:MENU_SIDE};try{pm.mq=typeof matchMedia==="function"?matchMedia(PHONE_MQ):null}catch(e){pm.mq=null}const onShape=()=>{if(phone()){barBuild();barPaint(pm.i,pm.k);safeArea()}else ovClose()};if(pm.mq){try{pm.mq.addEventListener("change",onShape)}catch(e){try{pm.mq.addListener(onShape)}catch(e2){}}}if(phone()){barBuild();safeArea()}let saW=innerWidth;addEventListener("resize",()=>{if(pm.bar&&phone()&&innerWidth!==saW){saW=innerWidth;safeArea()}});addEventListener("popstate",()=>ovClose())}function phone(){return!!(pm&&pm.mq&&pm.mq.matches)}function barBuild(){if(!pm||pm.bar)return;el.classList.add("kr-m");const b=document.createElement("div");b.className="kr-bar";if(railQ("dzbarclear")!=="0")b.classList.add("kr-clear");if(!BAR_INK)b.classList.add("kr-noink");b.dataset.i="-2";const w=document.createElement("a");w.className="kr-bw";w.href=wm.getAttribute("href")||"#";w.draggable=false;w.textContent=wm.textContent;const m=document.createElement("button");m.type="button";m.className="kr-bm";m.setAttribute("aria-haspopup","dialog");m.setAttribute("aria-expanded","false");if(pm.side){el.classList.add("kr-side");m.innerHTML=`<span class="kr-pp"><span class="kr-pd" aria-hidden="true"></span><span class="kr-pw"><span class="kr-pm">MENU</span><span class="kr-pk">CLOSE</span></span></span>`}else{m.innerHTML=`<span class="kr-pc">`+sections.map(s=>`<span><span class="kr-pn">${s.n}</span><span class="kr-pt"> ${s.t}</span></span>`).join("")+`<span class="kr-px">CLOSE</span></span><span class="kr-pg" aria-hidden="true"><i></i><i></i></span>`}const k=document.createElement("i");k.className="kr-bk";k.innerHTML="<i></i>";const sb=soundButton("kr-sndb");const right=document.createElement("div");right.className="kr-bright";right.append(sb,m);b.append(w,right,k);pm.cells=[...m.querySelectorAll(".kr-pc > span")];pm.ink=k.firstChild;const ov=document.createElement("div");ov.className="kr-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Chapters");const ol=document.createElement("ol");ol.className="kr-ol";let host=ov,sp=null;if(pm.side){sp=document.createElement("div");sp.className="kr-sp";ov.appendChild(sp);host=sp}const line=(n,t,href,home2)=>{const li=document.createElement("li");if(home2)li.className="kr-ohl";const a=document.createElement("a");a.className="kr-oi"+(home2?" kr-oh":"");a.href=href||"#";a.draggable=false;a.innerHTML=`<span class="kr-on">${n}</span><span class="kr-ot">${t}</span>`+(home2?"":`<span class="kr-od" aria-hidden="true"></span><i class="kr-ob"><i></i></i>`);li.appendChild(a);ol.appendChild(li);return a};pm.home=pm.side?line("","INTRO",wm.getAttribute("href"),true):line("HOME",wm.textContent,wm.getAttribute("href"),true);pm.items=sections.map((s,i)=>line(s.n,s.t,slots[i]?slots[i].el.getAttribute("href"):"#",false));pm.inks=pm.items.map(a=>a.querySelector(".kr-ob i"));if(NAV_MOCK&&sp){const sq=document.createElement("p");sq.className="kr-sq";sq.innerHTML="YOU CALL<br>THE SHOTS.";sp.appendChild(sq)}host.appendChild(ol);if(sp){const f=document.createElement("div");f.className="kr-sf";f.innerHTML=`<span>CONTACT</span><a href="mailto:sh@seunghyuk.com">SH@SEUNGHYUK.COM</a>`;sp.appendChild(f)}const stop=e=>e.stopPropagation();for(const t of["pointerdown","pointermove","pointerup","pointercancel","mousedown","mouseup","click","touchstart","touchend","touchcancel","keydown","contextmenu","dblclick"]){b.addEventListener(t,stop);ov.addEventListener(t,stop)}const hush=e=>{e.preventDefault();e.stopPropagation()};for(const t of["touchmove","wheel"]){b.addEventListener(t,hush,{passive:false});ov.addEventListener(t,hush,{passive:false})}w.addEventListener("click",e=>{e.preventDefault();if(pm.side&&pm.open){ovClose();return}if(INVIS_GUARD&&seen()<.35)return;ovClose(false,true);if(RAIL_HOME)home();else jump(0,sections[0])});m.addEventListener("click",e=>{e.preventDefault();if(pm.open)ovClose(e.detail===0);else ovOpen(e.detail===0)});ov.addEventListener("click",e=>{const t=e.target&&e.target.closest?e.target.closest(".kr-oi"):null;if(t)return;if(pm.side&&e.target&&e.target.closest){if(e.target.closest(".kr-sf a"))return;if(e.target.closest(".kr-sp"))return}e.preventDefault();ovClose()});pm.home.addEventListener("click",e=>{e.preventDefault();choose(-1)});pm.items.forEach((a,i)=>a.addEventListener("click",e=>{e.preventDefault();choose(i)}));const esc=e=>{if(e.key==="Escape"&&pm.open){e.preventDefault();ovClose(true)}};b.addEventListener("keydown",esc);ov.addEventListener("keydown",esc);el.appendChild(b);el.appendChild(ov);pm.bar=b;pm.btn=m;pm.ov=ov;try{if(load&&load.el)load.el.classList.add("kl-m")}catch(e){}}function barPaint(i,k){if(!pm||!pm.bar)return;const b=pm.bar,di=String(i<0?-1:i);if(b.dataset.i!==di){b.dataset.i=di;pm.cells.forEach((c,j)=>c.classList.toggle("on",j===i));pm.items.forEach((a,j)=>{a.classList.toggle("on",j===i);a.setAttribute("aria-current",j===i?"true":"false")});if(pm.side&&pm.home)pm.home.classList.toggle("on",i<0)}if(!phone())return;const n=sections.length||1,kk=Math.max(0,Math.min(1,k));const f=i<0?0:RAIL_V1?kk:Math.min(1,(i+kk)/n);if(!BAR_INK){}else if(RAIL_PROG){const N=Math.max(1,Math.min(1e3,Math.round((innerWidth||1)*(devicePixelRatio||1))));const s=`scaleX(${(Math.round(f*N)/N).toFixed(4)})`;if(pm.inkS!==s){pm.inkS=s;pm.ink.style.transform=s}}else pm.ink.style.transform=`scaleX(${f.toFixed(4)})`;if(!pm.open)return;pm.inks.forEach((q,j)=>{const g2=RAIL_V1?j===i?kk:0:j<i?1:j===i?kk:0;if(!RAIL_PROG){q.style.transform=`scaleX(${g2.toFixed(4)})`;return}const s=`scaleX(${(Math.round(g2*1e3)/1e3).toFixed(3)})`;if(q._krS!==s){q._krS=s;q.style.transform=s}})}function seen(){let k=1;try{let w=window,n=el;for(let hop=0;hop<4&&n;hop++){for(let m=n;m&&m.nodeType===1;m=m.parentElement){const c=w.getComputedStyle(m);if(c.display==="none"||c.visibility==="hidden")return 0;k*=+c.opacity}const fe=w.frameElement;if(!fe)break;n=fe;w=w.parent}}catch(e){}return k}function ovOpen(kbd){if(!pm||!pm.bar||pm.open||!phone())return false;if(seen()<.35)return false;pm.open=true;el.classList.add("kr-open");pm.btn.setAttribute("aria-expanded","true");barPaint(lastI,lastK);const i=Math.max(-1,Math.min(sections.length-1,lastI));try{if(typeof CloseWatcher==="function"){const cw=new CloseWatcher;cw.onclose=()=>{if(pm.cw===cw)pm.cw=null;ovClose()};pm.cw=cw}}catch(e){pm.cw=null}if(kbd){try{(pm.items[Math.max(0,i)]||pm.home).focus({preventScroll:true})}catch(e){}}return true}function ovClose(kbd,snap){if(!pm||!pm.open)return false;pm.open=false;if(snap&&pm.ov)pm.ov.style.transition="none";el.classList.remove("kr-open");if(snap&&pm.ov){void pm.ov.offsetWidth;const o=pm.ov;requestAnimationFrame(()=>{o.style.transition=""})}if(pm.btn)pm.btn.setAttribute("aria-expanded","false");const cw=pm.cw;pm.cw=null;if(cw){try{cw.destroy()}catch(e){}}if(kbd===true&&pm.btn){try{pm.btn.focus({preventScroll:true})}catch(e){}}return true}function choose(i){if(!pm||!pm.open)return;ovClose(false,true);if(i<0){if(RAIL_HOME)home();else jump(0,sections[0])}else jump(i,sections[i])}function safeArea(){if(!pm||!pm.bar)return;let w=null;try{if(top!==window&&top.document)w=top}catch(e){w=null}if(!w)return;try{const d=w.document.createElement("div");d.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";(w.document.body||w.document.documentElement).appendChild(d);const c=w.getComputedStyle(d);const v=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft];d.remove();["--kr-sat","--kr-sar","--kr-sab","--kr-sal"].forEach((n,j)=>el.style.setProperty(n,v[j]||"0px"))}catch(e){}}api.menu=open=>{if(!pm||!pm.bar)return{bar:false,on:RAIL_BAR};if(open===true)ovOpen();else if(open===false)ovClose();return{bar:true,on:RAIL_BAR,side:!!pm.side,phone:phone(),open:pm.open,i:pm.i,k:+(+pm.k).toFixed(4),seen:+seen().toFixed(3)}};api.at(-1);if(RAIL_LOADER){let want=null;try{want=new URLSearchParams(window.__kaddr?window.__kaddr.search:location.search).get("room")}catch(e){}const wi=want==="archive"?2:want==="about"?3:-1;let ho=null;if(!LOADER_V1){try{ho=window.__krHandover||null}catch(e){}}const hi=ho&&sections[ho.i]?ho.i:wi;if(LOADER_V1&&wi>0&&sections[wi]){api.wait(wi,{now:true});arm(wi);try{performance.mark("rail:loader-up")}catch(e){}}else if(!LOADER_V1&&hi>0&&sections[hi]){el.classList.add("kr-now");arm(hi);api.wait(hi,{now:true,base:ho?ho.base:void 0,fin:ho?ho.fin:void 0});try{const cp=document.getElementById("kr-handover");if(cp)cp.remove()}catch(e){}try{delete document.documentElement.dataset.railwait}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove("kr-now")));try{performance.mark("rail:loader-up")}catch(e){}if(hi===1){load.keep=()=>{try{return document.documentElement.dataset.still==="1"}catch(e){return false}};const t0=performance.now();if(RAIL_SHOT&&want==="shot"){try{performance.mark("rail:shot-wait")}catch(e){}}else{const tick2=setInterval(()=>{let ok=false;try{const s=document.getElementById("still");const still=document.documentElement.dataset.still==="1";ok=still&&s&&s.complete&&s.naturalWidth>0||document.body&&document.body.dataset.ready==="1"||performance.now()-t0>8e3}catch(e){ok=true}if(!ok)return;clearInterval(tick2);requestAnimationFrame(()=>requestAnimationFrame(()=>{api.drawn(1);api.arrived(1)}))},50)}}}}if(LAND_LOADER&&RAIL_LOADER&&typeof document!=="undefined"&&document.getElementById("herostage")){let landWas=false;setInterval(()=>{let now=false;try{now=!!(window.__seam&&window.__seam.landing===true)}catch(e){now=false}if(now===landWas)return;landWas=now;if(now)api.wait(0);else api.drawn(0)},100)}addEventListener("pageshow",e=>{if(e.persisted){api.drawn();release();ovClose()}});g[STORE]=api;if(!g.__rail)g.__rail=api;return api}export{RAIL,SECTIONS,makeRail};
