// Цвет дня по общему фону — ОДИН источник правды (владелец 12.12.2026): столбик, клетка календаря, ▲ выбранного дня,
// точки круга, карта года и значки 🟢/🔴 берут цвет отсюда. Над 50% — зелёный, под 50% — красный (знак = знак столбика),
// чем сильнее отход от 50%, тем гуще цвет; около 50% — почти прозрачный. Цвета — из палитры PL (barUp / barDn), без порогов 60/40.
(function(g){
  const DEV=25;   // отход от 50 пунктов, при котором цвет уже самый густой
  // pc — общий фон дня, 0..100 (= (avg+1)*50, avg — высота столбика −1..1)
  const toneOf=pc=>{ const d=pc-50; return {hue:d>0?'up':d<0?'down':'mid', strength:Math.min(1,Math.abs(d)/DEV)}; };
  // среднее значение рядов S (каждый с f(d) в −1..1) — ровно то, что рисует столбик
  const avg=(S,d)=>S.reduce((a,sr)=>a+sr.f(d),0)/S.length;
  const pcOf=a=>(a+1)*50;
  // общий фон дня d (в %) — ОДНА функция и для столбика, и для клетки календаря; tm — среднее по чакрам (режим чакр) вместо среднего по рядам
  const dayPc=(S,d,tm)=>pcOf(tm?tm(d):avg(S,d));
  const rgb=h=>{ h=h.replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); };
  // цвет заливки: прозрачность растёт с насыщенностью от lo до hi; 'mid' — без цвета
  const fill=(PL,pc,lo,hi)=>{ const t=toneOf(pc); if(t.hue==='mid') return 'rgba(0,0,0,0)'; const c=rgb(t.hue==='up'?PL.barUp:PL.barDn);
    return 'rgba('+c[0]+','+c[1]+','+c[2]+','+(lo+(hi-lo)*t.strength).toFixed(3)+')'; };
  const bar=(PL,pc)=>pc>=50?PL.barUp:PL.barDn;   // столбик: тот же знак (над 50% — зелёный)
  const emoji=pc=>{ const h=toneOf(pc).hue; return h==='up'?'🟢':h==='down'?'🔴':'⚪'; };
  // «Расцвет» (владелец 12.12.2026): общий фон дня выше 75% — тот же pc, что красит столбик и клетку; один порог для человека, пары и круга
  const BLOOM=75, isBloom=pc=>pc>BLOOM;
  const bloomDays=(S,from,to,tm)=>{ const o=[]; for(let d=from;d<=to;d++) if(isBloom(dayPc(S,d,tm))) o.push(d); return o; };
  // «Затишье» (батарея; владелец 12.12.2026) — зеркало Расцвета: общий фон дня НИЖЕ 25% (строго); тот же pc, что у столбика и клетки; не то же, что «Период тишины» (слабейшие ~10% дней года)
  const LULL=25, isLull=pc=>pc<LULL;
  const lullDays=(S,from,to,tm)=>{ const o=[]; for(let d=from;d<=to;d++) if(isLull(dayPc(S,d,tm))) o.push(d); return o; };
  // «Впадина волны» (жёлтая батарея) — зеркало «Лучшего дня» 👑: самый низкий общий фон в ±7 днях (≈2 недели), не выше 48% (зеркало 52%), и фон следующего дня выше (день поворота).
  // pcAt(d) — общий фон дня d в %; день у границы, после которого фон ещё падает, впадиной не считается
  const TROUGH_MAX=48, TROUGH_SPAN=7;
  const isTrough=(pcAt,d)=>{ const m=pcAt(d); if(m>TROUGH_MAX||!(pcAt(d+1)>m)) return false; for(let k=-TROUGH_SPAN;k<=TROUGH_SPAN;k++) if(k&&pcAt(d+k)<m) return false; return true; };
  // какую впадину показать кнопкой: ближайшая к выбранному дню среди видимых s..s+n-1 (внутри Периода тишины — в первую очередь), иначе вперёд до 90 дней
  const pickTrough=(isT,inLo,s,n,sel)=>{ const near=ok=>{ let r=null; for(let d=s;d<s+n;d++) if(ok(d)&&(r==null||Math.abs(d-sel)<Math.abs(r-sel)||(Math.abs(d-sel)===Math.abs(r-sel)&&d>r))) r=d; return r; };
    const v=near(d=>isT(d)&&inLo(d)); if(v!=null) return v; const w=near(isT); if(w!=null) return w;
    const f=sel>=s&&sel<s+n?sel:s; let f1=null; for(let d=s+n;d<=f+90;d++) if(isT(d)){ if(f1==null) f1=d; if(inLo(d)) return d; if(d>=f1+14) break; } return f1; };
  // плавный фон графика (12.12.2026): stop на центре каждого дня; цвет = знак дня, прозрачность = насыщенность × GRAD_MAX; около 50% — прозрачно
  const GRAD_MAX=.3;
  const gradStops=(PL,pcs)=>pcs.map((pc,i)=>{ const t=toneOf(pc); return {offset:(i+.5)/pcs.length, color:t.hue==='down'?PL.barDn:PL.barUp, opacity:t.hue==='mid'?0:GRAD_MAX*t.strength}; });
  // Значок-батарея (владелец 12.12.2026) — ОДИН источник для клетки, карточки дня, легенды и кнопок: тёмный корпус, красная заливка в треть, торец;
  // контур белый — «Затишье», жёлтый (толще) — «Впадина волны». size — ширина в px (высота = 0.6 ширины)
  const BAT_WHITE='rgb(255,255,255)', BAT_YELLOW='#f0c43a';
  const batSvg=(outline,size)=>{ const sw=outline===BAT_YELLOW?6:5; return `<svg class="bat" width="${size}" height="${+(size*.6).toFixed(1)}" viewBox="0 0 100 60" style="width:${size}px;height:${+(size*.6).toFixed(1)}px;max-width:none;display:inline-block;vertical-align:middle;flex:none" aria-hidden="true"><rect x="4" y="8" width="78" height="44" rx="8" fill="#1b1424" stroke="${outline}" stroke-width="${sw}"/><rect x="84" y="20" width="9" height="20" rx="2" fill="${outline}"/><rect x="11" y="15" width="24" height="30" rx="4" fill="#ff4d4d"/></svg>`; };
  g.DAYTONE={batSvg,BAT_WHITE,BAT_YELLOW,gradStops,GRAD_MAX,toneOf,avg,pcOf,dayPc,fill,bar,emoji,DEV,BLOOM,isBloom,bloomDays,LULL,isLull,lullDays,TROUGH_MAX,isTrough,pickTrough};
})(typeof window!=='undefined'?window:globalThis);
