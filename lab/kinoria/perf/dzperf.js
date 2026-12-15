/*  /perf/dzperf.js -- THE READER'S OWN SESSION, RECORDED (2026-09-23)
 *
 *  Loaded only with ?dzperf=1 on the intro's address (intro.html's head).  Every harness walk of the evening came out
 *  smooth on this machine -- the walk-out to the prints at a 50 ms worst frame -- while the owner, on the same machine,
 *  called that stretch the worst lag on the site, three runs out of three.  Whatever differs is in the owner's own
 *  browser, so the page records the owner's own session instead of a harness imitating it.
 *
 *  What it keeps, per same-origin document (the intro, the bench/SHOT room, the archive; the About is another origin):
 *  every rAF time, every long animation frame with the scripts in it, long tasks, wheel and pointer events, every
 *  presented video frame, and a 45 ms probe of the route's own state (the harness's natinit.js, verbatim below).
 *  Saved as kinoria-perf-N.json into Downloads: automatically 8 s after the About comes up, and on the P key anywhere.
 *  A small "REC" mark bottom right says it is on.  Nothing of this runs without the switch.
 */
(() => {
  if (window.__dzperf) return;
  const RECORDER = String(function natinit() {
    if (window.__nat && window.__nat.doc === document) return;
    const T0 = performance.timeOrigin, E = () => +(T0 + performance.now()).toFixed(1);
    const N = window.__nat = { doc: document, id: Math.random().toString(36).slice(2, 9), born: E(), href: location.href, raf: [], loaf: [], lt: [], wheel: [], ptr: [], vid: [], probe: [], vis: [], err: [] };
    let lastProbe = 0, lastKey = '';
    const cs = (el) => el ? getComputedStyle(el) : null;
    const r3 = (x) => x == null ? null : +(+x).toFixed(3);
    function probe() {
      const o = {};
      try {
        if (!window.frameElement && window === window.top && (window.__baked || window.__benchRoom)) {
          const f = document.getElementById('benchroom');
          o.i = [window.__baked ? r3(window.__baked.printT) : null, window.__benchRoom && window.__benchRoom.shown ? 1 : 0, f ? r3(cs(f).opacity) : null];
          try { const s = window.__seam && window.__seam.state; if (s) o.sm = [r3(s.stmT), r3(s.detT), s.released ? 1 : 0, r3(s.fallScrub), r3(s.expT), s.room ? 1 : 0]; } catch (e) {}
        }
        if (window.__bench && window.frameElement) {
          const B = window.__bench; let one = null; try { one = B.one(); } catch (e) {}
          const h = document.documentElement, sr = document.getElementById('shotroom'), si = document.getElementById('shotinfo');
          o.b = [r3(B.approach()), one ? (one.handed ? 1 : 0) : null, one ? (one.stopped ? 1 : 0) : null, 'walkboot' in h.dataset ? 1 : 0, document.body.dataset.chosen || '', document.body.dataset.shot || ''];
          if (sr) o.sr = [sr.hidden ? 1 : 0, sr.style.opacity, si ? r3(cs(si).opacity) : null];
          const Wk = window.__W, S = window.__S;
          if (Wk) o.w = [r3(Wk.u), Wk.done ? 1 : 0, Wk.spent ? 1 : 0];
          if (S) o.s = [S.scene, S.shots ? S.shots.length : null, S.locked ? 1 : 0, S.frozen ? 1 : 0, S.holding ? 1 : 0];
          const P = window.__PRINT; if (P) o.p = [r3(P.tray), P.past, P.loaded ? 1 : 0];
          const ar = document.getElementById('archiveroom'), ab = document.getElementById('aboutroom');
          if (ar) o.ar = [r3(cs(ar).opacity), cs(ar).pointerEvents];
          if (ab) o.ab = [r3(cs(ab).opacity), cs(ab).pointerEvents];
          const vs = [...document.querySelectorAll('video')].filter((v) => !v.paused);
          o.v = vs.map((v) => (v.currentSrc || '').split('/').pop().slice(0, 16) + '@' + v.currentTime.toFixed(1));
        }
        if (window.__k && location.pathname.indexOf('/archive') >= 0) {
          let s = null; try { s = window.__k.state(); } catch (e) {}
          o.k = [s ? s.sel : null, s ? r3(s.hand) : null, s ? r3(s.into) : null, document.body.className];
        }
      } catch (e) { o.err = String(e).slice(0, 80); }
      const k = JSON.stringify(o);
      if (k !== lastKey) { N.probe.push([E(), o]); lastKey = k; }
    }
    const loop = (t) => {
      if (window.__nat !== N) return;
      N.raf.push(+(T0 + t).toFixed(1));
      const e = T0 + performance.now();
      if (e - lastProbe >= 45) { lastProbe = e; probe(); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) N.loaf.push({ t: +(T0 + e.startTime).toFixed(1), d: +e.duration.toFixed(1), b: +e.blockingDuration.toFixed(1),
        rs: +(T0 + e.renderStart).toFixed(1), sl: +(T0 + e.styleAndLayoutStart).toFixed(1),
        sc: e.scripts.map((s) => ({ u: (s.sourceURL || '').replace(/^https?:\/\/[^/]+/, '').split('?')[0], f: s.sourceFunctionName, c: s.sourceCharPosition, i: (s.invoker || '').slice(0, 80), it: s.invokerType, d: +s.duration.toFixed(1), fl: +s.forcedStyleAndLayoutDuration.toFixed(1), st: +(T0 + s.startTime).toFixed(1) })) }); })
        .observe({ type: 'long-animation-frame', buffered: true }); } catch (e) { N.err.push('loaf ' + e); }
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) N.lt.push([+(T0 + e.startTime).toFixed(1), +e.duration.toFixed(1)]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    addEventListener('wheel', (e) => { N.wheel.push([E(), Math.round(e.deltaY), +(T0 + e.timeStamp).toFixed(1), e.deltaMode]); }, { capture: true, passive: true });
    for (const ty of ['pointerdown', 'pointerup']) addEventListener(ty, (e) => { N.ptr.push([E(), ty, Math.round(e.clientX), Math.round(e.clientY), (e.target && (e.target.id || e.target.tagName)) || '']); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => N.vis.push([E(), document.visibilityState]));
    addEventListener('error', (e) => N.err.push([E(), String(e.message).slice(0, 160)]));
    addEventListener('unhandledrejection', (e) => N.err.push([E(), 'rej ' + String(e.reason).slice(0, 160)]));
    const seen = new WeakSet();
    const watch = (v) => { if (seen.has(v) || !v.requestVideoFrameCallback) return; seen.add(v);
      const cb = (nowTs, m) => { N.vid.push([+(T0 + nowTs).toFixed(1), +m.mediaTime.toFixed(3), m.presentedFrames, (v.currentSrc || '').split('/').pop().slice(0, 20)]); v.requestVideoFrameCallback(cb); };
      v.requestVideoFrameCallback(cb); };
    setInterval(() => { for (const v of document.querySelectorAll('video')) watch(v); }, 500);
    //  P anywhere saves (the key goes to whichever document has the focus)
    addEventListener('keydown', (e) => { if ((e.key === 'p' || e.key === 'P') && !e.repeat) { try { top.__dzperf && top.__dzperf.save('key'); } catch (x) {} } }, true);
  });
  const run = (w) => { try { w.eval('(' + RECORDER + ')()'); return true; } catch (e) { return false; } };
  const P = window.__dzperf = { saves: 0, started: Date.now(), ua: navigator.userAgent, screen: [screen.width, screen.height, devicePixelRatio] };
  run(window);
  //  every same-origin frame, now and later (a room's document can be replaced; its __nat goes with it)
  const each = (w, fn) => { fn(w); for (let i = 0; i < w.frames.length; i++) { try { const c = w.frames[i]; void c.document; each(c, fn); } catch (e) { /* another origin */ } } };
  setInterval(() => each(window, (w) => { try { if (w !== window && w.document && w.document.readyState !== 'loading' && !(w.__nat && w.__nat.doc === w.document)) run(w); } catch (e) {} }), 400);
  const gather = () => { const docs = []; each(window, (w) => { try { const N = w.__nat; if (!N) return; const { doc, ...rest } = N; docs.push({ ...rest, href: w.location.href }); } catch (e) {} }); return docs; };
  let gpu = null;
  try { const g = document.createElement('canvas').getContext('webgl2'); const x = g && g.getExtension('WEBGL_debug_renderer_info'); gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : null; } catch (e) {}
  P.save = (why) => {
    const body = JSON.stringify({ why, at: Date.now(), started: P.started, ua: P.ua, screen: P.screen, gpu, url0: P.url0, docs: gather() });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    a.download = 'kinoria-perf-' + (++P.saves) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    if (badge) { badge.textContent = 'SAVED ' + P.saves; setTimeout(() => { badge.textContent = 'REC  P = save'; }, 1500); }
  };
  P.url0 = location.href;
  //  the About coming up is the end of the stretch that matters: save 8 s after it, once
  let autoAt = 0;
  setInterval(() => {
    if (autoAt) return;
    each(window, (w) => { try { const ab = w.document.getElementById('aboutroom'); if (ab && +getComputedStyle(ab).opacity > 0.9 && !autoAt) { autoAt = Date.now(); setTimeout(() => P.save('about+8s'), 8000); } } catch (e) {} });
  }, 500);
  let badge = null;
  const mk = () => { badge = document.createElement('div'); badge.textContent = 'REC  P = save';
    badge.style.cssText = 'position:fixed;right:10px;bottom:8px;z-index:59;font:600 10px/1 monospace;letter-spacing:.08em;color:#e05a4a;opacity:.75;pointer-events:none';
    document.body.appendChild(badge); };
  if (document.body) mk(); else addEventListener('DOMContentLoaded', mk);
})();
