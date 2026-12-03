// Круг людей на странице «Волны на год»: где стоит каждая фигурка. Чистый расчёт, ширина поля — 360 единиц.
(g=>{
const W=360, NAME=32, AR=718/775;   // место под имя и общий фон; высота фигурки к ширине вместе с процентами
const hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
const tall=bs=>Math.max(...bs.map(b=>b.y+b.h/2))-Math.min(...bs.map(b=>b.y-b.h/2));
const free=(bs,max)=>{ for(let i=0;i<bs.length;i++) for(let j=i+1;j<bs.length;j++) if(hit(bs[i],bs[j])) return false; return tall(bs)<=max; };
const oval=(n,f,rx,ry,h)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n; return {x:rx*Math.cos(a),y:ry*Math.sin(a),w:f,h}; });
function circle(n){   // самые крупные фигурки, при которых никто никого не задевает; мельче 100 проценты не прочесть
  for(let f=136;f>=100;f-=2){ const h=f*AR+NAME, rx=(W-f)/2-2;
    for(let k=1;k<=2.6;k+=.05){ const p=oval(n,f,rx,rx*k,h); if(free([...p,{x:0,y:0,w:96,h:166}],640)) return {f,p,o:[rx,rx*k,rx,rx*k]}; } }
  return null; }
function long(n){   // 8–12 человек: вытянутый круг — два бока, верх и (при чётном числе) низ; середина свободна
  const f=114, h=f*AR+NAME, even=n%2===0, m=(n-(even?2:1))/2, x=W/3, g=h+4, p=[{x:0,y:-.35*g}], side=s=>Array.from({length:m},(_,i)=>({x:s*x,y:i*g}));
  p.push(...side(1)); if(even) p.push({x:0,y:(m-1+.35)*g}); p.push(...side(-1).reverse());
  const mid=(m-1)*g/2; return {f,p:p.map(b=>({x:b.x,y:b.y-mid,w:f,h})),o:[x,mid+.35*g,x,x]}; }
function rows(n){ const c=3, f=114, h=f*AR+NAME; return {f,p:Array.from({length:n},(_,i)=>{const r=Math.floor(i/c), m=Math.min(c,n-r*c); return {x:(i%c-(m-1)/2)*(W/c),y:r*(h+8),w:f,h}; })}; }
function layout(n){ const o=n<=7&&circle(n)||n<=12&&n>=7&&long(n)||rows(n), mid=!!o.o, top=mid?8:78, y0=Math.min(...o.p.map(b=>b.y-b.h/2));
  const p=o.p.map(b=>({x:b.x+W/2-b.w/2,y:b.y-b.h/2-y0+top,w:b.w,h:b.h}));   // левый верхний угол
  return {f:o.f,mid,rows:!mid,W,H:Math.ceil(Math.max(...p.map(b=>b.y+b.h))+8),cy:mid?top-y0:24,ly:mid?top-y0-57:24,oy:top-y0,o:o.o?[o.o]:[],p}; }
// адрес «Моего дня» участника i: данные хозяина приходят от бота (md), остальные участники — как список людей. null — открыть нельзя (дата скрыта)
function dayUrl(q,ms,i,hr,hd,day){ const md=q.get('md'), me=q.get('mi')==null?-1:+q.get('mi'); if(!md||hd.includes(i)) return null;
  const h=new URLSearchParams(md), vis=ms.map((m,k)=>k).filter(k=>k!==me&&!hd.includes(k));
  h.set('p',vis.map(k=>[ms[k].n,ms[k].b,hr.includes(k)?'':ms[k].r||'',ms[k].x||''].join('~')).join('|'));
  h.delete('pi'); if(i!==me) h.set('pi',vis.indexOf(i)+1); h.set('rb','1'); if(day) h.set('rd',day);
  return 'index.html?v='+(q.get('iv')||'1')+'#'+h.toString().replace(/\+/g,'%20'); }
// «общее поле»: выбранные чакры выбранных людей. Фигурки не меняются, поле рисуется поверх круга. full — выбрано всё
function field(s,pc,zones,nm){ const all=pc.map((_,i)=>i), who=s.who.length?s.who:all, on=s.on, full=on.length===7&&who.length===all.length;
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length, z=zones.find(z=>z.k.length===on.length&&z.k.every(k=>on.includes(k)));
  return {full,name:z?z.n:on.length===1?nm[on[0]]:on.length===7?'Общий фон':on.length+(on.length<5?' чакры':' чакр'),who,on,pc:avg(who.flatMap(i=>on.map(k=>pc[i][k]))),by:nm.map((_,k)=>avg(who.map(i=>pc[i][k])))}; }
// семь групповых чакр: в середине круга столбиком (сверху верхняя, как на фигурке), в рядах — строкой над людьми
const ZW=44, ZH=15;
function zone(l,k){ return l.mid?[180,l.cy-25+(6-k)*17]:[27+(6-k)*51,62]; }
// путь света: чакра человека k → два изгиба → своя зона в середине (y — высота чакры на фигурке)
function flow(l,i,k,y){ if(!l.mid) return null; const b=l.p[i], u=b.w/775, cx=b.x+b.w/2, x=b.x+264*u, yy=b.y+(y-80)*u, side=cx<160?-1:cx>200?1:0, zy=zone(l,k)[1], e=side||-1;
  // слева поток выходит за процентами, справа — от самой чакры; у верхнего и нижнего человека обходит имя сбоку
  return [[side<0?b.x+b.w:x-7,yy], side?[180+side*44,yy]:[b.x-8,yy], [180+e*50,zy], [180+e*ZW/2,zy]]; }
const at=(p,t)=>[0,1].map(j=>(1-t)**3*p[0][j]+3*t*(1-t)**2*p[1][j]+3*t*t*(1-t)*p[2][j]+t**3*p[3][j]);
g.RING={layout,NAME,dayUrl,field,flow,zone,at,ZW,ZH};
})(globalThis);
