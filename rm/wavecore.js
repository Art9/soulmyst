// Волны общего фона и их ядро (владелец 07.12.2026). Один код для бота (pairyear.mjs) и страницы waves.html.
// Полуволна — дни подряд по одну сторону от 50%. Ядро — от первого до последнего дня, где фон отошёл от 50%
// хотя бы на половину самого большого отхода этой полуволны. Волны слабее WEAK пунктов ядра не получают.
(function(g){
  const WEAK=5, PAD=90;
  const bg=(ts,P,ks)=>{ const k=ks&&ks.length?ks:[0,1,2,3,4,5,6];
    return d=>{ let a=0; for(const t of ts) for(const i of k) a+=(Math.sin(2*Math.PI*(t+d)/P[i])+1)*50; return ts.length?a/(ts.length*k.length):50; }; };
  function find(f,N){
    const out=[]; let a=-PAD, side=Math.sign(f(a)-50);
    for(let d=a+1;d<=N+PAD;d++){ const s=Math.sign(f(d)-50); if(s===side&&d<N+PAD) continue;
      const b=d-1; let h=0,pk=a; for(let i=a;i<=b;i++){ const v=Math.abs(f(i)-50); if(v>h){h=v;pk=i;} }
      if(side&&h>=WEAK){ let cs=a,ce=b; while(Math.abs(f(cs)-50)<h/2) cs++; while(Math.abs(f(ce)-50)<h/2) ce--;
        if(ce>=0&&cs<N) out.push({best:side>0,s:cs,e:ce,pk,a,b}); }
      a=d; side=s; }
    return out;
  }
  // ядро той полуволны, в которой лежит день d (личные волны: вокруг Окна силы и Периода тишины)
  function around(f,d){ const side=Math.sign(f(d)-50); if(!side) return null; let a=d,b=d;
    while(d-a<PAD&&Math.sign(f(a-1)-50)===side) a--; while(b-d<PAD&&Math.sign(f(b+1)-50)===side) b++;
    let h=0; for(let i=a;i<=b;i++) h=Math.max(h,Math.abs(f(i)-50)); if(h<WEAK) return null;
    let s=a,e=b; while(Math.abs(f(s)-50)<h/2) s++; while(Math.abs(f(e)-50)<h/2) e--; return {s,e,a,b}; }
  // «Все волны» для одного человека: полуволны вокруг линии фона; те, где есть Окно силы/Период тишины, помечены (win/wins, strong), остальные — малые (small)
  function allWaves(f,wins,from,to){ return find(f,to).filter(w=>w.e>=from&&w.s<=to).map(w=>{ const type=w.best?'hi':'lo', ws=wins.filter(o=>o.type===type&&o.start<=w.e&&o.end>=w.s), win=ws[0]||null;
    return {type,start:w.s,end:w.e,pk:w.pk,win,wins:ws,small:!win,strong:ws.some(o=>o.strong),conv:win?win.conv:null}; }).sort((a,b)=>a.start-b.start); }
  g.WAVECORE={find,around,bg,allWaves,WEAK};
})(typeof window!=='undefined'?window:globalThis);
