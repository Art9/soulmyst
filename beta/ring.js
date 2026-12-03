// Круг людей на странице «Волны на год»: где стоит каждая фигурка. Чистый расчёт, ширина поля — 360 единиц.
(g=>{
const W=360, NAME=18, AR=1.36;   // место под имя; высота фигурки к её ширине
const hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
const tall=bs=>Math.max(...bs.map(b=>b.y+b.h/2))-Math.min(...bs.map(b=>b.y-b.h/2));
const free=(bs,max)=>{ for(let i=0;i<bs.length;i++) for(let j=i+1;j<bs.length;j++) if(hit(bs[i],bs[j])) return false; return tall(bs)<=max; };
function oval(n,f,rx,ry,ph,h){ return Array.from({length:n},(_,i)=>{const a=-Math.PI/2+ph+2*Math.PI*i/n; return {x:rx*Math.cos(a),y:ry*Math.sin(a),w:f,h}; }); }
function circle(n){   // самые крупные фигурки, при которых никто никого не задевает
  const two=n>8;
  for(let f=two?76:112;f>=50;f-=2){ const h=f*AR+NAME, rx=(W-f)/2-2;
    for(let k=1;k<=(two?1.75:1.3);k+=.05){
      if(!two){ const p=oval(n,f,rx,rx*k,0,h); if(free([...p,{x:0,y:0,w:104,h:52}],500)) return {f,p,mid:true,o:[[rx,rx*k]]}; continue; }
      for(let ni=Math.max(1,Math.floor(n/4));ni<=Math.ceil(n/2.4);ni++) for(let q=.3;q<=.62;q+=.04) for(const ph of [0,Math.PI/ni]){
        const p=[...oval(n-ni,f,rx,rx*k,0,h),...oval(ni,f,ni>1?rx*q:0,ni>1?rx*k*q:0,ph,h)]; if(free(p,570)) return {f,p,mid:false,o:[[rx,rx*k],[rx*q,rx*k*q]]}; } } }
  return null; }
function rows(n){ const c=4, f=80, h=f*AR+NAME; return {f,mid:false,rows:true,p:Array.from({length:n},(_,i)=>{const r=Math.floor(i/c), m=Math.min(c,n-r*c); return {x:(i%c-(m-1)/2)*(W/c),y:r*(h+8),w:f,h}; })}; }
function layout(n){ const o=n<=18&&circle(n)||rows(n), top=o.mid?8:54, y0=Math.min(...o.p.map(b=>b.y-b.h/2));
  const p=o.p.map(b=>({x:b.x+W/2-b.w/2,y:b.y-b.h/2-y0+top,w:b.w,h:b.h}));   // левый верхний угол
  return {f:o.f,mid:!!o.mid,rows:!!o.rows,W,H:Math.ceil(Math.max(...p.map(b=>b.y+b.h))+8),cy:o.mid?top-y0:24,oy:top-y0,o:o.o||[],p}; }
g.RING={layout,NAME};
})(globalThis);
