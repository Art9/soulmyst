// Круг людей с фигурками (3–12 и больше) — один код для «🌊 Волны на год» (waves.html) и «📈 Биоритмы круга» под календарём (index.html).
// Нажатие на фигурку всегда увеличивает её: имя, ранг (если открыт), дата рождения (если открыта), 7 ритмов, общий фон,
// снизу кнопка «📅 Открыть «Ритмы дня» Имя» — только если дату этого человека можно видеть (владелец 05.12.2026, пока тестовые).
// Нужны pairviz.js (PV) и ring.js (RING); tuner.js (TUNER) — по желанию.
(function(g){
const CSS=`.rgv{background:#2e3036;position:relative;border-radius:12px;overflow:hidden;line-height:0}
.rgv svg{pointer-events:none}
.rgv [id^=pt] text{paint-order:stroke;stroke:#2e3036;stroke-width:16;stroke-linejoin:round}
.rgv .nm,.rgv [id^=pf]{paint-order:stroke;stroke:#2e3036;stroke-width:3px}
.rgv .in{animation:rgi .32s ease-out}@keyframes rgi{from{transform:scale(.25);opacity:.2}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.rgv .in{animation:none}}
.rgv .hit{position:absolute;padding:0;border:0;background:none;border-radius:12px;-webkit-tap-highlight-color:rgba(255,255,255,.15)}
.rgv .rgbar{display:flex;gap:8px;padding:10px;line-height:1.2}
.rgv .rgbar button,.rgv .rgd button{font-size:16px;font-weight:600;padding:10px 16px;border:1px solid #c9a95a;border-radius:999px;background:#fffdf6;color:#1f2a4a}.rgv .rgbar .bk{flex:1}
.rgv.rgv .rgbar button,.rgv.rgv .rgd button{line-height:1.25!important;min-height:44px;margin:0;box-sizing:border-box;box-shadow:none;display:block}
.rgv .rgd{line-height:1.35;padding:4px 14px 14px;color:#f1ecdf;font-size:16px;text-align:center}.rgv .rgd p{margin:0 0 10px}.rgv .rgd button{width:100%}`;
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]), short=(s,n)=>{const a=[...s];return a.length>n?a.slice(0,n-1).join('')+'…':s};
// подписи под увеличенной фигуркой: дата рождения (если открыта) и переход в «Ритмы дня» этого человека (только если есть адрес)
const info=(m,i,{hr=[],hd=[],me=-1,url=null}={})=>{ const d=hd.includes(i)?'':born(m.b);
  return (unborn(m)?'<p>👶 <b>Ещё не родился.</b> Дата рождения примерная, поэтому все сведения здесь приблизительные.</p>':'')+(d?`<p>${unborn(m)?'Ожидаемая дата рождения':'Дата рождения'}: <b>${d}</b></p>`:'')+(hr.includes(i)&&i!==me?'<p>Ранг закрыт</p>':'')+(url?`<button id="rgo">📅 Открыть «Ритмы дня»${i===me?'':': '+esc(m.n)}</button>`:''); };
// ещё не родился (ожидаемый малыш, владелец 06.12.2026): 👶 у имени и пояснение, что сведения приблизительные
const unborn=m=>{const x=/^(\d{4})-(\d{2})-(\d{2})$/.exec((m&&m.b)||'');return !!x&&Date.UTC(+x[1],x[2]-1,+x[3])>Date.now();}, nmOf=m=>(unborn(m)?'👶 ':'')+m.n;
const born=b=>{ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(b||''); return m?`${+m[3]} ${MON[m[2]-1]} ${m[1]}`:''; };
// cfg: box — контейнер; members [{n,b,r,x}]; hr, hd — номера со скрытым рангом / датой; day() — день (мс UTC);
// url(i) — адрес «Ритмов дня» или null; go(i) — открыть его; ts() — выбор «Что смотрим» или null; flh — подпись под кругом;
// after(day,open) — после перерисовки (панель выбора); top — куда прокрутить при увеличении; me — номер «Я» или -1
function mount(cfg){ const PV=g.PV, RING=g.RING, TUNER=g.TUNER, ms=cfg.members, M=ms.length, HR=cfg.hr||[], HD=cfg.hd||[], box=cfg.box, RG=RING.layout(M);
  if(!document.getElementById('rgv-css')){ const s=document.createElement('style'); s.id='rgv-css'; s.textContent=CSS; document.head.appendChild(s); }
  box.classList.add('rgv'); const $=id=>box.querySelector('#'+id);
  let OPEN=-1, RY=0, DRAWN=null, FLD=null;
  const pOf=i=>({name:ms[i].n,date:ms[i].b,time:ms[i].tm,rank:HR.includes(i)?'':ms[i].r,sex:ms[i].x||''}), VB=i=>RING.left(RG,i)?PV.MINIVBL:PV.MINIVB, ts=()=>cfg.ts?cfg.ts():null;
  function fieldDraw(day){ const FS=ms.map((m,i)=>PV.figState(pOf(i),day)), st=FS.map(a=>a.map(r=>r.pc)), AB=ms.map(m=>PV.ageBand(m.b,day)), F=RING.field(ts()||{who:[],on:[0,1,2,3,4,5,6]},st,TUNER?TUNER.ZONES:[],PV.NM.ru), n=F.on.length*F.who.length, act=v=>Math.pow(v/100,1.6), f1=v=>v.toFixed(1), th=n>40?.45:n>20?.6:1; let s=''; FLD={F,run:[],act};
    // канал = вклад человека в эту общую чакру (уровень сегодня × раскрытость по рангу): толщина различается до 8 раз; слабый — бледный пунктир без искр;
    // самый большой вклад по чакре светится (владелец 06.12.2026)
    const gv=(i,k)=>Math.max(0,Math.min(1,st[i][k]/100))*(.55+.45*Math.max(0,Math.min(1,FS[i][k].wt))), best=F.on.map(k=>F.who.length>1?F.who.reduce((b,i)=>gv(i,k)>gv(b,k)?i:b,F.who[0]):-1);
    for(const i of F.who) F.on.forEach((k,j)=>{ const p=RING.flow(RG,i,k,PV.chp(k,AB[i])[1]); if(!p) return; const pc=st[i][k], v=gv(i,k), w=(.5+3.5*v)*th, weak=pc<40, d=`M${p[0].map(f1)}C${p.slice(1).map(a=>a.map(f1)).join(' ')}`;
      if(best[j]===i&&!weak) s+=`<path d="${d}" fill="none" stroke="${PV.COL[k]}" stroke-width="${f1(w*2.8+2)}" stroke-opacity=".28" stroke-linecap="round"/>`;
      s+=`<path d="${d}" fill="none" stroke="${PV.COL[k]}" stroke-width="${f1(w)}" stroke-opacity="${(weak?.3*th+.05:(.4+.55*v)*th).toFixed(2)}" stroke-linecap="round"${weak?' stroke-dasharray="2.5 3"':''}/>`;
      if(!weak) FLD.run.push({p,pc,r:f1((.8+1.8*v)*(n>20?.8:1))}); });
    $('fzt').innerHTML=F.by.map((v,k)=>{ const [x,y]=RING.zone(RG,k), on=F.on.includes(k); const f=Math.max(9.5,Math.min(13.5,RING.orbs(RG).r*.68)); return `<text x="${f1(x)}" y="${f1(y+f*.36)}" font-size="${f1(f)}" font-weight="bold" fill="#fff" fill-opacity="${on?1:.5}" stroke="#2e3036" stroke-width="2.5" paint-order="stroke" text-anchor="middle">${Math.round(v)}%</text>`; }).join('');
    $('fl').innerHTML=s; const all=F.full;
    ms.forEach((m,i)=>{ const on=!all&&F.who.includes(i); $('pm'+i).innerHTML=on?F.on.map(k=>`<circle cx="540" cy="${PV.chp(k,AB[i])[1]}" r="34" fill="none" stroke="${PV.COL[k]}" stroke-width="6"/>`).join(''):'';
      [...$('pt'+i).children].forEach((x,k)=>x.setAttribute('opacity',all||on&&F.on.includes(k)?1:.45)); });
    $('pgl').textContent=F.name; $('pgc').textContent=Math.round(F.pc)+'%';
    if(cfg.flh) cfg.flh.innerHTML=`${RG.mid?'В середине':'Вверху'} — семь чакр ${F.who.length<M?'выбранных людей: '+F.who.map(i=>esc(ms[i].n)).join(', '):'круга'}. Процент — среднее на этот день.<br>`; }
  function fieldTick(t){ if(!FLD) return; const {F,run,act}=FLD, f1=v=>v.toFixed(1), R=RING.orbs(RG).r;
    $('fr').innerHTML=run.map(l=>PV.runAt(l.pc,t).map(q=>{ const [x,y]=RING.at(l.p,q); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${l.r}" fill="white" fill-opacity="${(.9*Math.sin(Math.PI*q)).toFixed(2)}"/>`; }).join('')).join('');
    $('fz').innerHTML=F.by.map((pc,k)=>{ const [x,y]=RING.zone(RG,k), on=F.on.includes(k), v=act(pc), b=on?PV.beatAt(k,t):0, r=R*(.34+.62*Math.max(0,Math.min(1,pc/100)))*(1+.16*v*b), c=(q,a)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q)}" fill="${PV.COL[k]}" fill-opacity="${a.toFixed(2)}"/>`;   // размер — общий фон этой чакры; бьётся как чакры фигурок: активная — сильно, тихая стоит
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R*.8)}" fill="#2e3036" stroke="${PV.COL[k]}" stroke-opacity="${on?.35:.15}" stroke-width="1"/>`+(on?`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r*(1.25+.45*v)*(1+.2*b*v))}" fill="url(#fh${k})" opacity="${(.45+.55*v).toFixed(2)}"/>`:'')+c(r,on?.35+.5*v:.16)+(on?c(r*.6,.25+.5*v*b):''); }).join(''); }
  function draw(o){ const p=box, from=o>=0?o:OPEN, c=RG.p[Math.max(0,from)], org=`${((c.x+c.w/2)/RG.W*100).toFixed(1)}% ${((c.y+c.h/2)/RG.H*100).toFixed(1)}%`, an=OPEN<0&&o<0?'':' class="in"'; OPEN=o; DRAWN=null;
    if(o<0){ p.innerHTML=`<div${an} style="transform-origin:${org};position:relative"><svg viewBox="0 0 ${RG.W} ${RG.H}">${PV.miniDefs()}${PV.COL.map((c,k)=>`<radialGradient id="fh${k}"><stop offset=".45" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}`
        +RG.o.filter(o=>RG.oy+o[1]<RG.H).map(([x,y,r,t])=>`<rect x="${180-x}" y="${RG.oy-y}" width="${2*x}" height="${2*y}" rx="${r}" ry="${t}" fill="none" stroke="#e8b866" stroke-opacity=".16" stroke-width="1.5"/>`).join('')
        +ms.map((m,i)=>{const b=RG.p[i];return `<svg x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h-RING.NAME}" viewBox="${VB(i)}">${PV.miniBody(m.x||'',PV.ageBand(m.b,cfg.day()))}</svg>`}).join('')+'<g id="fl"></g><g id="fr"></g>'   // свет идёт поверх тела и под чакрами
        +ms.map((m,i)=>{const b=RG.p[i],h=b.h-RING.NAME;return `<svg x="${b.x}" y="${b.y}" width="${b.w}" height="${h}" viewBox="${VB(i)}" overflow="visible"><g id="pg${i}"></g><g id="pt${i}"></g><g id="pm${i}"></g></svg><text class="nm" x="${b.x+b.w/2}" y="${b.y+h+12}" font-size="12.5" font-weight="bold" fill="#f1ecdf" text-anchor="middle">${esc(nmOf(m))}</text><text id="pf${i}" x="${b.x+b.w/2}" y="${b.y+h+26}" font-size="11" fill="#cfc8b8" text-anchor="middle"></text>`}).join('')
        +`<g id="fz"></g><g id="fzt"></g><text id="pgl" x="180" y="${RING.label(RG)-5}" font-size="13" fill="#f1ecdf" stroke="#2e3036" stroke-width="3" paint-order="stroke" text-anchor="middle">Общий фон</text><text id="pgc" x="180" y="${RING.label(RG)+17}" font-size="20" font-weight="bold" fill="#fff" stroke="#2e3036" stroke-width="3" paint-order="stroke" text-anchor="middle"></text></svg>`
        +ms.map((m,i)=>{const b=RG.p[i];return `<button class="hit" data-i="${i}" aria-label="${esc(m.n)}" style="left:${b.x/RG.W*100}%;top:${b.y/RG.H*100}%;width:${b.w/RG.W*100}%;height:${b.h/RG.H*100}%"></button>`}).join('')+'</div>'+(ms.some(unborn)?'<p style="margin:6px 4px;font-size:14px;opacity:.85;text-align:center">👶 — ещё не родился: дата рождения примерная, сведения о нём приблизительные</p>':'');
      p.querySelectorAll('.nm').forEach((x,i)=>{const w=RG.p[i].w, fits=()=>x.getComputedTextLength()<=w; if(!fits()) x.setAttribute('font-size','11'); for(let k=[...nmOf(ms[i])].length;k>3&&!fits();k--) x.textContent=short(nmOf(ms[i]),k-1);});   // имя не шире своей фигурки
      p.querySelectorAll('.hit').forEach(b=>b.onclick=()=>{ RY=window.scrollY; draw(+b.dataset.i); (cfg.top||p).scrollIntoView({block:'start'}); }); }
    else { if(cfg.flh) cfg.flh.innerHTML=''; p.innerHTML=`<div class="rgbar"><button id="rgp" aria-label="Предыдущий">◂</button><button class="bk" id="rgb">↩ К кругу</button><button id="rgn" aria-label="Следующий">▸</button></div><div${an} id="pgb" style="transform-origin:${org}"></div><div class="rgd">${info(ms[o],o,{hr:HR,hd:HD,me:cfg.me,url:cfg.url&&cfg.url(o)})}</div>`;
      $('rgb').onclick=()=>{draw(-1);window.scrollTo(0,RY)}; $('rgp').onclick=()=>draw((o+M-1)%M); $('rgn').onclick=()=>draw((o+1)%M); const go=$('rgo'); if(go) go.onclick=()=>cfg.go(o); }
    tick(0); }
  function tick(t){ const day=cfg.day();
    if(OPEN>=0){ if(DRAWN!==-9){ DRAWN=-9; cfg.after&&cfg.after(day,true); } $('pgb').innerHTML=PV.soloGlowSvg(pOf(OPEN),day,{lang:'ru',t}).replace(/ width="1080" height="\d+"/,' width="100%"'); return; }
    const top=box.getBoundingClientRect(), z=top.width/RG.W;
    ms.forEach((m,i)=>{ const b=RG.p[i], y=top.top+b.y*z; if(day===DRAWN&&(y+b.h*z<0||y>innerHeight)) return; $('pg'+i).innerHTML=PV.miniDots(pOf(i),day,t); });   // за краем экрана не рисуем
    if(day===DRAWN) return fieldTick(t); DRAWN=day;
    ms.forEach((m,i)=>{ const p=pOf(i), f=PV.figTone(p,day); $('pt'+i).innerHTML=PV.miniPct(p,day,RING.left(RG,i)); $('pf'+i).textContent=`фон ${f.tone}% ${f.up?'↑':'↓'}`; });
    fieldDraw(day); fieldTick(t); cfg.after&&cfg.after(day,false); }
  const seen=()=>{const r=box.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
  draw(-1);
  return { RG, draw, tick:t=>{ if(!seen()) return; try{ tick(t); }catch(e){ if(OPEN<0) throw e; draw(-1); } },   // ошибка у одного человека возвращает к кругу
    redraw:()=>{ DRAWN=null; if(OPEN<0&&$('pgc')) tick(0); }, open:()=>OPEN, pOf }; }
g.RINGV={mount,born,info};
})(typeof window!=='undefined'?window:globalThis);
