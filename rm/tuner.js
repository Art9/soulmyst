// Панель «Кого смотрим · Что смотрим» над графиком биоритмов (решение владельца 2026-12-03). Здесь только логика выбора и разметка.
(g=>{
const ZONES=[{n:'Верхние',k:[6,5,4],c:6},{n:'Анахата',k:[3],c:3},{n:'Нижние',k:[2,1,0],c:1}], ALL=[0,1,2,3,4,5,6];
const sort=a=>[...new Set(a)].sort((x,y)=>x-y), esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// на — чакры, who — люди ([] = круг целиком), sep — отдельная линия каждой чакры
const start=n=>({on:[...ALL],who:n===2?[0,1]:[],sep:n<2});
function load(s,n){ const d=start(n); if(!s||typeof s!=='object') return d;
  const on=sort((Array.isArray(s.on)?s.on:[]).filter(k=>ALL.includes(k))), who=sort((Array.isArray(s.who)?s.who:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<n));
  return {on:on.length?on:d.on,who:n>1?who:[],sep:!!s.sep}; }
const keep=(s,on)=>({...s,on:on.length?sort(on):[...ALL]});   // пустой график не бывает: убрали последнее — вернулось всё
const chakra=(s,k)=>keep(s,s.on.includes(k)?s.on.filter(x=>x!==k):[...s.on,k]);
const zone=(s,z)=>{ const ks=ZONES[z].k, full=ks.every(k=>s.on.includes(k)); return keep(s,full?s.on.filter(k=>!ks.includes(k)):[...s.on,...ks]); };
const person=(s,i)=>({...s,who:i<0?[]:sort(s.who.includes(i)?s.who.filter(x=>x!==i):[...s.who,i])});
// какие линии рисовать: ks — чакры, из которых линия; who — один человек или null (среднее круга)
function lines(s){ const parts=s.sep?s.on.map(k=>({k,ks:[k],c:k})):ZONES.map((z,i)=>({z:i,ks:z.k.filter(k=>s.on.includes(k)),c:z.c})).filter(p=>p.ks.length);
  return (s.who.length?s.who:[null]).flatMap(w=>parts.map(p=>({...p,who:w}))); }
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
// val(i,k,d) → −1…1; людей n (0 = личный график, i = 0)
const mean=(val,who,n,ks,d)=>avg((who==null?Array.from({length:Math.max(1,n)},(_,i)=>i):[].concat(who)).flatMap(i=>ks.map(k=>val(i,k,d))));
function html(s,{names,pct,up,colors,dashes,rhythms,all}){
  const sw=i=>`<svg width="30" height="10" style="width:30px;height:10px;flex:none"><line x1="1" y1="5" x2="29" y2="5" stroke="currentColor" stroke-width="3"${dashes[i%dashes.length]?` stroke-dasharray="${dashes[i%dashes.length].split(' ').map(v=>v/3).join(' ')}"`:''}/></svg>`;
  const arrow=ks=>`${pct(ks)}% ${up(ks)?'↑':'↓'}`;
  return `<div class="tun">`+(names.length>1?`<div class="tl">Кого смотрим</div><div class="tw"><button data-p="-1" class="${s.who.length?'':'on'}">${esc(all)}</button>${names.map((n,i)=>`<button data-p="${i}" class="${s.who.includes(i)?'on':''}">${s.who.includes(i)?sw(i):''}${esc(n)}</button>`).join('')}</div>`:'')
    +`<div class="tl">Что смотрим</div><div class="tg">${ZONES.map((z,i)=>{ const on=z.k.filter(k=>s.on.includes(k)), st=on.length===z.k.length?'on':on.length?'part':'';
      return `<div class="tc"><button data-z="${i}" class="tz ${st}">${z.n}<b>${arrow(on.length?on:z.k)}</b></button><div class="td">${z.k.map(k=>`<button data-k="${k}" class="tk ${s.on.includes(k)?'on':''}" aria-label="${esc(rhythms[k])}" style="--c:${colors[k]}"><i></i>${pct([k])}</button>`).join('')}</div></div>`; }).join('')}</div>`
    +`<div class="ts"><button data-s="0" class="${s.sep?'':'on'}">Зоны</button><button data-s="1" class="${s.sep?'on':''}">Чакры</button></div></div>`; }
// круг: подпись над средними столбиками; при 2–4 людях под каждым столбиком — строка на человека
const avgHead=n=>n>=2?'Средний уровень биоритмов всех членов круга:':'';
const split=n=>n>=2&&n<=4;
const perPerson=(rows,tone)=>rows.map(r=>`<div class="pp" style="display:flex;justify-content:space-between;font-size:14px;opacity:.85;margin:3px 0 0 21px"><span>${esc(r.n)}</span><span><b>${r.pc}%</b> <span style="color:${r.up?tone[0]:tone[1]}">${r.up?'▲':'▼'}</span></span></div>`).join('');
g.TUNER={ZONES,start,load,chakra,zone,person,lines,mean,html,avgHead,split,perPerson};
})(globalThis);
