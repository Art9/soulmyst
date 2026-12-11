// Панель «Кого смотрим · Что смотрим» над графиком биоритмов (решение владельца 2026-12-03). Здесь только логика выбора и разметка.
(g=>{
const ZONES=[{n:'Нижние чакры',k:[0,1,2],c:1},{n:'Сердце',k:[3],c:3},{n:'Верхние чакры',k:[4,5,6],c:6}], ALL=[0,1,2,3,4,5,6];   // слева направо: от Муладхары до Сахасрары (владелец 05.12)
const CHN=['Мула\u00adдхара','Свадхи\u00adстана','Мани\u00adпура','Анахата','Вишуд\u00adха','Аджна','Сахас\u00adрара'], TTL=15*60000;   // выбор чакр помним 15 минут (владелец 05.12)
const sort=a=>[...new Set(a)].sort((x,y)=>x-y), esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// на — чакры, who — люди ([] = круг целиком), sep — отдельная линия каждой чакры
const start=n=>({on:[...ALL],who:n===2?[0,1]:[],sep:true});   // на графике всегда своя линия у каждой включённой чакры (владелец 05.12); зоны только включают и выключают свои чакры
function load(s,n,now){ const d=start(n); if(!s||typeof s!=='object') return d;
  const old=!(s.ts>0)||(now??Date.now())-s.ts>TTL, on=old?[]:sort((Array.isArray(s.on)?s.on:[]).filter(k=>ALL.includes(k))), who=sort((Array.isArray(s.who)?s.who:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n));
  return {on:on.length?on:d.on,who:n>1?who:[],sep:d.sep,ts:old?0:s.ts}; }   // кнопок «Зоны/Чакры» больше нет (05.12): вид линий задан правилом
const keep=(s,on)=>({...s,on:on.length?sort(on):[...ALL],ts:Date.now()});   // нажатие продлевает память выбора   // пустой график не бывает: убрали последнее — вернулось всё
const chakra=(s,k)=>keep(s,s.on.includes(k)?s.on.filter(x=>x!==k):[...s.on,k]);
const zone=(s,z)=>{ const ks=ZONES[z].k, full=ks.every(k=>s.on.includes(k)); return keep(s,full?s.on.filter(k=>!ks.includes(k)):[...s.on,...ks]); };
const person=(s,i)=>({...s,ts:Date.now(),who:i<0?[]:sort(s.who.includes(i)?s.who.filter(x=>x!==i):[...s.who,i])});
// какие линии рисовать: ks — чакры, из которых линия; who — один человек или null (среднее круга)
// полная зона — одна линия зоны; неполная — свои линии у включённых чакр
function lines(s){ const parts=s.sep?s.on.map(k=>({k,ks:[k],c:k})):ZONES.flatMap((z,i)=>{ const ks=z.k.filter(k=>s.on.includes(k)); return ks.length===z.k.length?[{z:i,ks,c:z.c}]:ks.map(k=>({k,ks:[k],c:k})); });
  return (s.who.length?s.who:[null]).flatMap(w=>parts.map(p=>({...p,who:w}))); }
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
// val(i,k,d) → −1…1; людей n (0 = личный график, i = 0)
// подпись над кружками: один человек — потенциал, двое и больше — средний фон (владелец 05.12)
const head=(n,k,name,today,other)=>k<=1?(n<=1&&!other?'Потенциал Ваших чакр ':'Потенциал чакр ')+(today?'на сегодня':'на выбранный день')+(n>1?': '+name:other?': '+other:''):k===n?(n===2?'Средний фон каждой чакры у пары':'Средний фон каждой чакры у членов круга'):'Средний фон каждой чакры у выбранных людей';
// диаметр кружка: фон дня (pct 0…100) и сила чакры по рангам (w 0…1)
const size=(pct,w)=>Math.round(18+22*Math.max(0,Math.min(100,pct))/100*(.55+.45*Math.max(0,Math.min(1,w))));
const mean=(val,who,n,ks,d)=>avg((who==null?Array.from({length:Math.max(1,n)},(_,i)=>i):[].concat(who)).flatMap(i=>ks.map(k=>val(i,k,d))));
// вид кружков чакр — общий для графика и страницы круга (подключается один раз)
const CSS=`#tabs .tc{display:flex;flex-direction:column}#tabs .tz{flex:1 0 auto}#tabs .td{align-items:flex-start}#tabs .tg{grid-template-columns:minmax(0,3fr) minmax(0,2fr) minmax(0,3fr);gap:6px}#tabs .ts{display:none}#tabs .th{font-weight:bold;opacity:1;margin-top:4px}#tabs .ti{font-size:12px;margin:-3px 0 7px}#tabs .tk{max-width:none;min-width:0;min-height:0}#tabs .tb{position:relative;display:flex;align-items:center;justify-content:center;height:44px}#tabs .tk i{margin:0;position:relative}#tabs .td{padding-top:16px}#tabs .tk{overflow:visible}#tabs .tb em{position:absolute;bottom:calc(100% - 4px);left:50%;transform:translateX(-50%);font-style:normal;line-height:1;z-index:1;white-space:nowrap}#tabs .tb em b{font-size:11px;vertical-align:top;margin-left:-1px}#tabs .tb em.all{background:#c62828;color:#fff;border-radius:10px;padding:1px 3px;box-shadow:0 0 8px 2px #c62828;animation:tal 1.2s ease-in-out infinite}@keyframes tal{50%{box-shadow:0 0 2px 0 #c62828}}#tabs .td .tk{flex:1 1 0}#tabs .tz b{overflow:hidden;text-overflow:ellipsis}#tabs .tn{display:block;overflow:hidden;min-height:2.2em;font-size:10px;letter-spacing:-.2px;line-height:1.1;margin:2px 0 1px;hyphens:manual}#tabs .tk.on i{animation:tbr var(--d) ease-in-out var(--dl) infinite}#tabs .tk.on.lo i{opacity:.6;--a:1.03}#tabs .tk.on.hi i{box-shadow:0 0 9px 2px var(--c)}#tabs .tk.on.hi i::after{content:'';position:absolute;inset:-5px;border-radius:50%;border:2px dotted var(--c);animation:tsp calc(var(--d) * .7) linear var(--dl) infinite}#tabs .tk.on.cr i{animation-name:tfl;box-shadow:0 0 6px 1px var(--c)}@keyframes tbr{0%,100%{transform:scale(1)}50%{transform:scale(var(--a))}}@keyframes tsp{from{transform:scale(.9) rotate(0);opacity:.9}to{transform:scale(1.45) rotate(120deg);opacity:0}}@keyframes tfl{0%,100%{transform:scale(1);opacity:1}18%{transform:scale(var(--a));opacity:.55}30%{opacity:1}55%{transform:scale(.94);opacity:.6}70%{transform:scale(1.05);opacity:1}}@media (prefers-reduced-motion:reduce){#tabs .tk i,#tabs .tk i::after{animation:none!important}}`;
const css=()=>{ try{ if(typeof document!=='undefined'&&!document.getElementById('tun-css')){ const e=document.createElement('style'); e.id='tun-css'; e.textContent=CSS; document.head.appendChild(e); } }catch(e){} };
function html(s,o){ css(); const {names,pct,up,colors,dashes,rhythms,all}=o, now=Date.now();
  // кружок чакры: размер — фон и ранги; дышит со своей скоростью; сильная искрит, слабая тускнеет; переходный день — неровно и ⚠️
  const chip=k=>{ const p=pct([k]), on=s.on.includes(k), cr=on&&o.crit?+o.crit(k)||0:0, tot=Math.max(1,o.total||1), px=on?(o.size?o.size(k):26):22, d=((o.per?o.per[k]:24+5*k)/10).toFixed(2),
      cls=on?(cr?' cr':p>=60?' hi':p<40?' lo':''):'', a=(1.04+.14*p/100).toFixed(3), dl=-((now/1000)%d).toFixed(2);
    return `<button data-k="${k}" class="tk${on?' on':''}${cls}" aria-label="${esc(rhythms[k])}" style="--c:${colors[k]};--d:${d}s;--a:${a};--dl:${dl}s"><span class="tb"><i style="width:${px}px;height:${px}px"></i>${cr?`<em class="cw${cr>=2&&cr>=tot?' all':''}" style="font-size:${Math.min(19,12+Math.round(7*cr/tot))}px">⚠️${cr>=2?`<b>${cr}</b>`:''}</em>`:''}</span><span class="tn">${CHN[k]}</span>${p}%</button>`; };
  const sw=i=>`<svg width="30" height="10" style="width:30px;height:10px;flex:none"><line x1="1" y1="5" x2="29" y2="5" stroke="currentColor" stroke-width="3"${dashes[i%dashes.length]?` stroke-dasharray="${dashes[i%dashes.length].split(' ').map(v=>v/3).join(' ')}"`:''}/></svg>`;
  const arrow=ks=>`${pct(ks)}% ${up(ks)?'↑':'↓'}`;
  return `<div class="tun">`+(names.length>1?`<div class="tl">Кого смотрим</div><div class="tw"><button data-p="-1" class="${s.who.length?'':'on'}">${esc(all)}</button>${names.map((n,i)=>`<button data-p="${i}" class="${s.who.includes(i)?'on':''}">${s.who.includes(i)?sw(i):''}${esc(n)}</button>`).join('')}</div>`:'')
    +`<div class="tl th">${esc(o.head||'Что смотрим')}</div><div class="tl ti">Нажмите на зону или чакру, чтобы убрать её с графика</div><div class="tg">${ZONES.map((z,i)=>{ const on=z.k.filter(k=>s.on.includes(k)), st=on.length===z.k.length?'on':on.length?'part':'';
      return `<div class="tc"><button data-z="${i}" class="tz ${st}">${z.n}<b>${arrow(on.length?on:z.k)}</b></button><div class="td">${z.k.map(k=>chip(k)).join('')}</div></div>`; }).join('')}</div></div>`; }
// круг: подпись над средними столбиками; при 2–4 людях под каждым столбиком — строка на человека
const avgHead=n=>n>=2?'Средний уровень биоритмов всех членов круга:':'';
const split=n=>n>=2&&n<=4;
const perPerson=(rows,tone)=>rows.map(r=>`<div class="pp" style="display:flex;justify-content:space-between;font-size:14px;opacity:.85;margin:3px 0 0 21px"><span>${esc(r.n)}</span><span><b>${r.pc}%</b> <span style="color:${r.up?tone[0]:tone[1]}">${r.up?'▲':'▼'}</span></span></div>`).join('');
// кто выбран (пустой выбор = все) и неполный ли выбор — по ним считаются напряжение, окна, календарь и индекс «Волн» (владелец 06.12)
const pick=(s,n)=>s.who.length?s.who.filter(i=>i<n):Array.from({length:Math.max(1,n)},(_,i)=>i);
const part=(s,n)=>s.on.length<ALL.length||(n>1&&pick(s,n).length<n);
g.TUNER={ZONES,CHN,TTL,size,head,start,load,chakra,zone,person,lines,mean,html,avgHead,split,perPerson,pick,part};
})(globalThis);
