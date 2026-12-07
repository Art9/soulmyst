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
  g.WAVECORE={find,bg,WEAK};
})(typeof window!=='undefined'?window:globalThis);
