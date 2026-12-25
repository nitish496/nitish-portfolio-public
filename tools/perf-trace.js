// Usage: serve the site (e.g. python3 -m http.server 8130), then: node tools/perf-trace.js 390x844,1440x900 8130
// Needs Playwright with Chromium. Prints main-thread work per frame during a whole-page scroll, from a Chrome trace.
// Chrome performance trace of a whole-page scroll: main-thread work per frame (script, style, layout, paint),
// independent of the software GPU. node trace.js 390x844,1440x900 [port]
const { chromium } = require('playwright');
const port = process.argv[3] || 8130;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
  for (const s of process.argv[2].split(',')) {
    const [w,h]=s.split('x').map(Number); const m=Math.min(w,h)<900 && w<1100;
    const ctx = await b.newContext({ viewport:{width:w,height:h}, isMobile:m&&w<800, hasTouch:m });
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${port}/`, {waitUntil:'load'}); await p.waitForTimeout(2500);
    if (m) await p.touchscreen.tap(w/2,h-30); else await p.mouse.move(w/2,h/2);
    await p.waitForTimeout(1500);
    await b.startTracing(p, { categories: ['devtools.timeline','disabled-by-default-devtools.timeline','toplevel','blink.user_timing','blink','v8.execute'] });
    await p.evaluate(async () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      for (let y = 0; y <= max; y += 40) { scrollTo({ top: y, behavior: 'instant' }); performance.mark('f'); await new Promise(r => requestAnimationFrame(r)); }
      performance.mark('f');
    });
    const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents;
    const names = {}; ev.filter(e=>e.name==='thread_name').forEach(e=>names[e.pid+':'+e.tid]=e.args.name);
    const marks = ev.filter(e=>e.name==='f' && (e.cat||'').includes('user_timing')).map(e=>e.ts).sort((a,b)=>a-b);
    const mainKey = Object.keys(names).find(k=>names[k]==='CrRendererMain' && ev.some(e=>e.name==='f' && e.pid+':'+e.tid===k));
    const onMain = ev.filter(e=>e.pid+':'+e.tid===mainKey && e.ph==='X' && e.dur);
    const tname = onMain.some(e=>e.name==='ThreadControllerImpl::RunTask') ? 'ThreadControllerImpl::RunTask' : 'RunTask'; const tasks = onMain.filter(e=>e.name===tname);
    if (process.env.TOP) { const t={}; for (const e of onMain) if (e.ts>=marks[0]&&e.ts<=marks[marks.length-1]) t[e.name]=(t[e.name]||0)+e.dur/1000; console.log(Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,18).map(([k,v])=>k+'='+v.toFixed(0)).join(' ')); }
    const kind = { script:['FunctionCall','EvaluateScript','v8.callFunction','FireAnimationFrame','TimerFire','EventDispatch'], style:['UpdateLayoutTree','ScheduleStyleRecalculation'], layout:['Layout'], paint:['Paint','PrePaint','Layerize','UpdateLayer','PaintImage','CommitToCompositor'] };
    const frames = [], own = []; const agg={script:0,style:0,layout:0,paint:0};
    for (let i=0;i<marks.length-1;i++){ const a=marks[i], z=marks[i+1]; frames.push(tasks.filter(t=>t.ts>=a && t.ts<z).reduce((s,t)=>s+t.dur,0)/1000); own.push(frames[frames.length-1] - onMain.filter(e=>e.name==='Commit'&&e.ts>=a&&e.ts<z).reduce((s,t)=>s+t.dur,0)/1000); }
    const a0=marks[0], z0=marks[marks.length-1];
    for (const e of onMain) if (e.ts>=a0 && e.ts<=z0) for (const k in kind) if (kind[k].includes(e.name)) agg[k]+=e.dur/1000;
    const long = tasks.filter(t=>t.ts>=a0&&t.ts<=z0&&t.dur>50000).map(t=>Math.round(t.dur/1000));
    const forced = onMain.filter(e=>e.name==='Layout' && e.ts>=a0 && e.ts<=z0 && e.args && e.args.beginData && e.args.beginData.stackTrace).length;
    const sorted=[...frames].sort((x,y)=>x-y); const q=x=>sorted[Math.floor(sorted.length*x)].toFixed(1);
    const n=frames.length; const so=[...own].sort((x,y)=>x-y); const qo=x=>so[Math.floor(so.length*x)].toFixed(1);
    console.log(s.padEnd(10),'frames',n,'main/frame incl. waiting on raster: median',q(.5),'p90',q(.9),'| own work/frame median',qo(.5),'p90',qo(.9),'max',so[n-1].toFixed(1),'| per frame avg: script',(agg.script/n).toFixed(2),'style',(agg.style/n).toFixed(2),'layout',(agg.layout/n).toFixed(2),'paint',(agg.paint/n).toFixed(2),'| long tasks',long.length,long.length?'['+long.join(',')+']':'','| forced layouts in JS',forced);
    await ctx.close();
  }
  await b.close();
})();
