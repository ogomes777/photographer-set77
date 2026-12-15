const CSS=`
/*  NO PANEL.  Just the characters, lit, on the black under the picture.

    There was a lozenge behind them and it had to go: it read as a brown box
    stuck on the screen, which is what it was.  A panel only belongs there if
    there is a housing for it to be part of — the reference has one because
    the picture sits inside a moulded eyepiece.  Here the black under the
    eyepiece IS the housing, so the segments sit straight on it and nothing
    is drawn around them.                                                  */
.ro { position: absolute; left: 50%; transform: translateX(-50%);
  z-index: 40;
  display: grid; justify-items: center; gap: .30em;
  pointer-events: none;
  font-family: "Archivo", system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  opacity: 0; transition: opacity .3s ease; }
.ro[data-on="1"] { opacity: 1; }

/*  A lit segment spills into the glass over it, so the character is pale and
    the HALO carries the colour.  Measured off the reference: its brightest
    characters come out rgb(216,181,119) — a readout behind glass is not a
    light bulb.                                                           */
.ro .lit { color: #D8B577; font-weight: 600; letter-spacing: .10em;
  white-space: nowrap;
  text-shadow: 0 0 .10em rgba(240,150,55,.85),
               0 0 .34em rgba(230,120,20,.80),
               0 0 1.1em rgba(220,90,8,.42); }
.ro .dim { color: #C29A63; font-weight: 500;
  text-shadow: 0 0 .12em rgba(230,130,30,.70),
               0 0 .6em  rgba(220,95,8,.32); }

.ro .row { display: flex; align-items: baseline; }
.ro .row .sep { opacity: .30; margin: 0 .9em; }
`;function makeReadout(host,opts={}){if(!document.getElementById("ro-css")){const st=document.createElement("style");st.id="ro-css";st.textContent=CSS;document.head.appendChild(st);if(!st.sheet||!st.sheet.cssRules.length){throw new Error("[readout] the stylesheet came out empty — the strip would draw as plain text on nothing, which is the one thing it must not look like")}}const el=document.createElement("div");el.className="ro";el.dataset.on="0";const top=document.createElement("div");top.className="row lit";const bot=document.createElement("div");bot.className="row lit dim";el.append(top,bot);(host||document.body).appendChild(el);function place(frame){const w=frame.width,h=frame.height;el.style.left=frame.x+w/2+"px";el.style.top=frame.y+h+w*.03+"px";el.style.fontSize=(w*.026).toFixed(2)+"px"}function set(a,b){top.innerHTML="";(a||[]).forEach((s,i)=>{if(i){const d=document.createElement("span");d.className="sep";d.textContent="·";top.appendChild(d)}const n=document.createElement("span");n.textContent=s;top.appendChild(n)});bot.textContent=(b||[]).join("   ");bot.style.display=b&&b.length?"":"none"}return{el,set,place,show(on){el.dataset.on=on?"1":"0"}}}export{makeReadout};
