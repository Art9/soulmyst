// «Волны на год»: числовая часть индекса взаимодействия (тот же расчёт, что pairyear.mjs на сервере, без текстов).
// Нужна, чтобы выбор вверху («Кого смотрим · Что смотрим», владелец 06.12.2026) сразу пересчитывал индекс, периоды и месяцы.
// ts — прожитые дни каждого на день 0, ws — веса чакр по рангу, ks — выбранные чакры (все 7 = как на сервере).
(g=>{
const P=[23.6884,28.426125,33.163812,37.901499,42.6392,47.3769,52.1146], N=365, MAXP=5, Z={HI:95,LO:5,MID:5};
const pct=(t,p)=>(Math.sin(2*Math.PI*t/p)+1)*50;
const zoneOf=(v,up)=>v>=Z.HI?(up?'hi':null):v<=Z.LO?(up?null:'lo'):Math.abs(v-50)<=Z.MID?'mid':null;
const dep=(v,z)=>Math.max(0,Math.min(1,z==='mid'?1-Math.abs(v-50)/7:z==='hi'?(v-Z.HI)/(100-Z.HI):(Z.LO-v)/Z.LO));
function states(t){ const out=[]; P.forEach((p,k)=>{ const v=pct(t,p),h=p/2,r=((t%h)+h)%h,z=Math.min(r,h-r)<=.5?'mid':zoneOf(v,Math.cos(2*Math.PI*t/p)>0); if(z) out.push({k,v:Math.round(v),z,d:dep(v,z)}); }); return out; }
function score(ts,ws){ const S=ts.map(states), W=(st,w)=>st.reduce((a,o)=>a+(o.z==='mid'?2:1)*(.85+.3*o.d)*w[o.k],0);   // = crisis.score
  if(ts.length===1) return Math.round(W(S[0],ws[0])*1000)/1000; let s=0;
  for(let a=0;a<S.length;a++) for(let b=a+1;b<S.length;b++){ s+=W(S[a],ws[a])*W(S[b],ws[b]); s+=S[a].filter(x=>S[b].some(y=>y.k===x.k)).reduce((q,x)=>q+Math.min(ws[a][x.k],ws[b][x.k]),0); }
  return Math.round(s*1000)/1000; }
function series(ts,ws0,ks){ ks=ks&&ks.length?ks:[0,1,2,3,4,5,6]; const ws=ws0.map(w=>w.map((v,k)=>ks.includes(k)?v:0)), bg=[], sy=[], tn=[], per=[];
  for(let d=0;d<N;d++){ const v=ts.map(t=>P.map(p=>pct(t+d,p)));
    const pb=v.map((r,i)=>ks.reduce((a,k)=>a+r[k]*ws[i][k],0)/(ks.reduce((a,k)=>a+ws[i][k],0)||1));
    per.push(pb); bg.push(pb.reduce((a,x)=>a+x,0)/pb.length);
    let s=0,n=0; for(let a=0;a<v.length;a++) for(let b=a+1;b<v.length;b++) for(const k of ks){ const w=Math.min(ws[a][k],ws[b][k]); s+=w*Math.abs(v[a][k]-v[b][k]); n+=w; }
    sy.push(n?100-s/n:null); tn.push(score(ts.map(t=>t+d),ws)); }
  const srt=[...tn].sort((a,b)=>a-b), rank=x=>{ let lo=0,hi=srt.length; while(lo<hi){ const m=(lo+hi)>>1; if(srt[m]<x) lo=m+1; else hi=m; } return lo/srt.length; };
  const calm=tn.map(x=>100*(1-rank(x)));
  const raw=bg.map((b,d)=>sy[d]==null?(.5*b+.2*calm[d])/.7:.5*b+.3*sy[d]+.2*calm[d]);   // один человек: созвучия нет, остальные доли сохраняют вес
  const idx=raw.map((_,d)=>{ let s=0,n=0; for(let j=d-2;j<=d+2;j++) if(j>=0&&j<N){ s+=raw[j]; n++; } return s/n; });
  return {bg,sy,calm,tn,idx,per}; }
function runs(S,test){ const out=[]; let s=null,gap=0;
  for(let d=0;d<=N;d++){ const ok=d<N&&test(S.idx[d]); if(ok){ if(s==null) s=d; gap=0; continue; }
    if(s!=null&&d<N-1&&gap===0&&test(S.idx[d+1])){ gap=1; continue; }
    if(s!=null){ const e=d-1; if(e-s+1>=3) out.push({s,e}); s=null; gap=0; } }
  return out; }
const mean=(a,s,e)=>{ let x=0; for(let d=s;d<=e;d++) x+=a[d]; return x/(e-s+1); };
// то же, что pairYearPack, только числа: x — индекс дня (0…74, шаг 0.75), q — пороги 10/90 %, p — [лучший?, начало, конец, пик, фон каждого]
function pack(ts,ws,ks){ const S=series(ts,ws,ks), srt=[...S.idx].sort((a,b)=>a-b), hi=srt[Math.floor(N*.9)], lo=srt[Math.floor(N*.1)];
  const mk=(r,kind)=>{ const o={kind,...r,v:mean(S.idx,r.s,r.e),per:ts.map((_,i)=>mean(S.per.map(p=>p[i]),r.s,r.e))}; let pk=r.s; for(let d=r.s;d<=r.e;d++) if(kind==='best'?S.idx[d]>S.idx[pk]:S.idx[d]<S.idx[pk]) pk=d; o.peak=pk; return o; };
  const best=runs(S,x=>x>=hi).map(r=>mk(r,'best')).sort((a,b)=>b.v-a.v).slice(0,MAXP), worst=runs(S,x=>x<=lo).map(r=>mk(r,'worst')).sort((a,b)=>a.v-b.v).slice(0,MAXP);
  const p=[...best,...worst].sort((a,b)=>a.s-b.s).map(o=>[o.kind==='best'?1:0,o.s,o.e,o.peak,o.per]);
  return {x:S.idx.map(v=>Math.max(0,Math.min(74,Math.round(v*.75)))),q:[lo,hi].map(v=>Math.round(v*.75)),p}; }
// фон человека за день так же, как в карточке дня: среднее выбранных ритмов, взвешенное активностью чакр
const bg=(t,w,ks)=>{ ks=ks&&ks.length?ks:[0,1,2,3,4,5,6]; let s=0,n=0; for(const k of ks){ s+=pct(t,P[k])*w[k]; n+=w[k]; } return n?s/n:50; };
g.PYIDX={series,pack,bg,score,N};
})(globalThis);
