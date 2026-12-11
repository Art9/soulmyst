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
function layout(n){ const o=n<=7&&circle(n)||n<=12&&n>=7&&long(n)||rows(n), mid=!!o.o, top=mid?8:108, y0=Math.min(...o.p.map(b=>b.y-b.h/2));
  const p=o.p.map(b=>({x:b.x+W/2-b.w/2,y:b.y-b.h/2-y0+top,w:b.w,h:b.h}));   // левый верхний угол
  return {f:o.f,mid,rows:!mid,W,H:Math.ceil(Math.max(...p.map(b=>b.y+b.h))+8),cy:mid?top-y0:24,oy:top-y0,o:o.o?[o.o]:[],p}; }
// адрес «Ритмов дня» участника i: данные хозяина приходят от бота (md), остальные участники — как список людей. null — открыть нельзя (дата скрыта)
function dayUrl(q,ms,i,hr,hd,day){ const md=q.get('md'), me=q.get('mi')==null?-1:+q.get('mi'); if(!md||hd.includes(i)) return null;
  const h=new URLSearchParams(md), vis=ms.map((m,k)=>k).filter(k=>k!==me&&!hd.includes(k));
  h.set('p',vis.map(k=>[ms[k].n,ms[k].b,hr.includes(k)?'':ms[k].r||'',ms[k].x||''].join('~')).join('|'));
  h.delete('pi'); if(i!==me) h.set('pi',vis.indexOf(i)+1); h.set('rb','1'); if(day) h.set('rd',day);
  return 'index.html?v='+(q.get('iv')||'1')+'#'+h.toString().replace(/\+/g,'%20'); }
// «общее поле»: выбранные чакры выбранных людей. Фигурки не меняются, поле рисуется поверх круга. full — выбрано всё
function field(s,pc,zones,nm){ const all=pc.map((_,i)=>i), who=s.who.length?s.who:all, on=s.on, full=on.length===7&&who.length===all.length;
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length, z=zones.find(z=>z.k.length===on.length&&z.k.every(k=>on.includes(k)));
  return {full,name:z?z.n:on.length===1?nm[on[0]]:on.length===7?'Общий фон':on.length+(on.length<5?' чакры':' чакр'),who,on,pc:avg(who.flatMap(i=>on.map(k=>pc[i][k]))),by:nm.map((_,k)=>avg(who.map(i=>pc[i][k])))}; }
// семь групповых чакр — круглые, как на фигурке (сверху верхняя): столбиком, в тесном круге «змейкой»; чем больше места, тем крупнее. В рядах — строкой над людьми
const LAB=38, GAP=5;   // место под подпись и просвет между чакрами
function orbs(l){ if(l.orb) return l.orb; if(!l.mid) return l.orb={r:19,s:0,o:0,y:74};
  const c=l.p.filter(b=>b.x<228&&b.x+b.w>132), lo=Math.max(4,...c.filter(b=>b.y<l.cy).map(b=>b.y+b.h)), hi=Math.min(l.H-4,...c.filter(b=>b.y>l.cy).map(b=>b.y)), H=hi-lo-8-LAB;   // свободное место в середине
  for(let r=26;r>=19;r-=.5) if((H-2*r)/6>=2*r+GAP){ const s=Math.min((H-2*r)/6,2*r+9); return l.orb=put(r,s,0); }   // хватает места — ровный столбик
  for(let r=26;;r-=.5){ const s=Math.min((H-2*r)/6,2*r+9), o=Math.sqrt(Math.max(0,(2*r+GAP)**2-s*s))/2;
    if(r<=9||o+r<=44&&2*s>=2*r+GAP)return l.orb=put(r,s,o); }
  function put(r,s,o){ const all=LAB+6*s+2*r, top=Math.max(lo+4,Math.min(hi-4-all,l.cy-all/2)); return {r,s,o,y:top+LAB+r,top}; } }
const label=l=>l.mid?orbs(l).top+18:24;
function zone(l,k){ const z=orbs(l); return l.mid?[180+(k%2?-z.o:z.o),z.y+(6-k)*z.s]:[27+(6-k)*51,z.y]; }
const left=(l,i)=>l.mid&&l.p[i].x+l.p[i].w/2<160;   // у левых проценты слева: между чакрой и серединой ничего нет
// путь света: одна плавная дуга от самой чакры человека до своей групповой чакры (y — высота чакры на фигурке).
// Форма дуг подобрана заранее (tools/ringpaths.mjs): без изломов, мимо людей и имён. На дугу 3 знака: направление выхода, направление входа, длины плеч
const WAY={"3":"ep3cp6bp3bpacp7cq25t6o60n62p7fp68p7bo78q71vd0ub5uc3tb1tcdub7ub3","4":"eo3co5bo7bo6bobbp66ubfx0gy3fx0gy3fx0fy3fyataat96ta1t93ua2v72ua82k32l52k33l03k33l02k0","5":"ep3cp5bo2bo1bo7bpa6sgeu6dw3cv5ew3dv0ex3ew0o95o7ao83p61u65p6fr6auc0ta0tc0ta8tcfrcarc35n05o14m35n02ob4n13l0","6":"fo3do6co7boabocbpc6ugfu6ev3du6dv7du5dv7dv0k20k0ak20k23l25k29l30ua7u82ua2u61ub6nc5ua8yh1yg0yiaxg5yg3yf5yg23n35o55n35o55n75o15md","7":"gp3dq3dp3co6bobcq36tgfs3du3cu5du0cu0duacuahz0h05i00j01j10k0ak35n92o7ao97o73u66p6fr6fucfu95uc6u92ub3rcfrc81ia1i10i00h5ziayg0yg32o35p85o36o05oa6o66m6","8":"fo3co6bp8boabo7bqb5sbet7du3ct3du3bu1cv7cuaewae06ex1f0agy0g01h05m4dm38n50m43m6ck65i83ua0pa6scfpcbua3ocata8vh6veaxe3vd0we3yb7zc83l33m53k33ka2ia2j51i24o85p65o87oa5o56o06lg","9":"eq3cp2bq3bp2aobco5co7fs3ds3cs2ct8buacu0cvhdubctdcu0du5ev5fx0iz1eu7evafx0h05k20k55j73i00k20m40n50m77k83i830i0yg0we0vd0wb7ya30a34o74na3l01i5yg0yd5zb35ob6pd6o05o54n53l00j13q35q36q26p87oa6o06nh","10":"eq3dp2bp2bo5boaco5do2es3cs8ct7ct3bu1cu0cwget7cu5du1dv0ew0fy5h05fw1gy0i00j25l30k57j6cn26n4an50n66m78k77i83u92t93oc5pc5oc5qcfqcavg6veavd0vc6wb8yb70a33m12k00i0zg5xf0yd7zcc4p76o55o15n04m03k51i54q36q86p76p37o16o06mg","11":"eq1cq3bp6bq3bo1bo7cp6fs3ds3cs3cs2btcbufcu0et7dt7cu5cu0cv5ew0gy0eu6dv0ew0gy0i00k35i67gy0i15l30n41m68j66i83m55n65o6an78m83k77i83wd5vc5ucavb8wa3yb70a32k00h5xf0ve1wc8zc60a34o65n04m02k00i0yf50c74p75p76o56o06n54m02k03q35q36q36q27pc7of6o0","12":"eq1cq3bp6bq3bo1bo7cp6fs3ds3cs3cs2btcbufcu0et7dt7cu5cu0cv5ew0gy0eu6dv0ew0gy0i00k35i67gy0i15l30n41m68j66i83m50n65o6an78m83k77i83u96t93t6bqcaqcfqcfqc0wd0vc5ucavb8wa3yb70a32k00h5xf0ve1wc8zc60a34o65n04m02k00i0yf50c74p75p76o56o06n54m02k03q35q36q36q27pc7of6o0"};/*WAY*/
const ARM=[.2,.35,.55,.8,1.1], c36=s=>parseInt(s,36);
function arc(l,i,k,y,w){ const b=l.p[i], u=b.w/775, x=b.x+(left(l,i)?511:264)*u, yy=b.y+(y-80)*u, r=orbs(l).r*.8, [zx,zy]=zone(l,k), D=Math.hypot(zx-x,zy-yy), A=w[0]*Math.PI/18, E=w[1]*Math.PI/18, p=D*ARM[w[2]/5|0], q=r+D*ARM[w[2]%5];
  return [[x,yy],[x+p*Math.cos(A),yy+p*Math.sin(A)],[zx+q*Math.cos(E),zy+q*Math.sin(E)],[zx+r*Math.cos(E),zy+r*Math.sin(E)]]; }
function flow(l,i,k,y){ const s=l.mid&&WAY[l.p.length], j=(i*7+k)*3; return s?arc(l,i,k,y,[c36(s[j]),c36(s[j+1]),c36(s[j+2])]):null; }
const at=([a,b,c,d],t)=>[0,1].map(j=>(1-t)**3*a[j]+3*t*(1-t)**2*b[j]+3*t*t*(1-t)*c[j]+t**3*d[j]);
g.RING={layout,NAME,dayUrl,field,flow,zone,orbs,label,left,at,arc};
})(globalThis);
