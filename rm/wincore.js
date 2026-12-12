// Окна силы и периоды тишины по ГРУППЕ (владелец 12.12.2026, TERMS.md): один человек, пара и круг — одно правило.
// Окно силы — сильнейшие 10% дней года группы (общий фон ≥ p90), Период тишины — слабейшие 10% (≤ p10); не меньше MIN дней подряд.
// «Сильное» окно (раньше 80/20) — достигло p97 / p03. Пороги берутся из ряда БЕЗ слоя цикла и не зависят от того, куда прокручен график.
// Один код для бота (waves.mjs) и страницы (index.html). Пока только у владельца и тестовых (LIVED.relWin).
(function(g){
  const SPAN=548, MIN=3;
  // ref(d) → % фона на день d (d=0 — сегодня), без слоя цикла. Окно ±SPAN дней вокруг сегодня
  function thresholds(ref){ const v=[]; for(let d=-SPAN;d<=SPAN;d++) v.push(ref(d)); v.sort((a,b)=>a-b); const n=v.length, q=p=>v[Math.min(n-1,Math.floor(p*n))];
    return {H:q(.9),L:q(.1),T:q(.97),B:q(.03)}; }
  // f(d) → % фона (со слоем цикла, если он есть); окна, пересекающие [from,to]; поля как у waves.mjs windows()
  function find(f,from,to,th){ const out=[]; let d=from-20, guard=0;
    while((f(d)>=th.H||f(d)<=th.L)&&guard++<400) d--;
    for(;d<=to;d++){ const a=f(d), type=a>=th.H?'hi':a<=th.L?'lo':null; if(!type) continue;
      const inW=x=>type==='hi'?x>=th.H:x<=th.L;
      let e=d, ext=a; while(inW(f(e+1))){ e++; ext=type==='hi'?Math.max(ext,f(e)):Math.min(ext,f(e)); }
      let c=d; while(type==='hi'?f(c)>50:f(c)<50) c--;
      if(Math.abs(f(c+1)-50)<Math.abs(f(c)-50)) c++;
      if(e>=from&&e-d+1>=MIN) out.push({type,start:d,end:e,conv:c,strong:type==='hi'?ext>=th.T:ext<=th.B,ext:Math.round(ext)});
      d=e; }
    return out; }

  // Ступени цвета волн (владелец 12.12.2026, макет одобрен): 0 — волна (бледный), 1 — ядро (средний), 2 — окно силы / период тишины (тёмный).
  // f(d) → % фона, wins — окна из find(); ядро — как в wavecore.js (отход от 50% хотя бы на половину самого большого отхода своей полуволны); волны слабее WEAK пунктов — только бледные.
  const WEAK=5, PAD=90;
  function tiers(f,from,to,wins){ const m=new Map(), a0=from-PAD, b0=to+PAD; let a=a0, side=Math.sign(f(a0)-50);
    const flush=(a,b,side)=>{ if(!side) return; let h=0; for(let i=a;i<=b;i++) h=Math.max(h,Math.abs(f(i)-50)); let cs=a,ce=b;
      if(h>=WEAK){ while(cs<ce&&Math.abs(f(cs)-50)<h/2) cs++; while(ce>cs&&Math.abs(f(ce)-50)<h/2) ce--; } else { cs=1; ce=0; }
      for(let i=Math.max(a,from);i<=Math.min(b,to);i++) m.set(i,{s:side,t:i>=cs&&i<=ce?1:0}); };
    for(let d=a0+1;d<=b0+1;d++){ const s2=d>b0?0:Math.sign(f(d)-50); if(s2===side&&d<=b0) continue; flush(a,d-1,side); a=d; side=s2; }
    for(const w of wins||[]) for(let d=Math.max(w.start,from);d<=Math.min(w.end,to);d++){ const e=m.get(d); if(e) e.t=2; else m.set(d,{s:w.type==='hi'?1:-1,t:2}); }
    return d=>m.get(d)||null; }
  // цвет ступени из палитры PL (waveHi / waveLo — три цвета)
  const shade=(PL,e)=>e?(e.s>0?PL.waveHi:PL.waveLo)[e.t]:null;
  g.WINCORE={thresholds,find,tiers,shade,SPAN,MIN,WEAK};
})(typeof window!=='undefined'?window:globalThis);
