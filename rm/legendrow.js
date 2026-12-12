// Легенда графика кругов: подписи людей по строкам так, чтобы ни одна не вылезала за край (1080). Чистый расчёт.
(g=>{
const CW=14;   // запас на букву при шрифте 22 (DejaVu Sans, кириллица с заглавными)
function place(names,left=84,right=1070,sw=46,gap=24,max=14){
  let x=left,row=0; return names.map(n=>{ const s=String(n), t=s.length>max?s.slice(0,max-1)+'…':s, w=sw+t.length*CW;
    if(x>left&&x+w>right){ x=left; row++; } const r={x,row,t,w}; x+=w+gap; return r; }); }
g.LEGENDROW={place,CW};
})(globalThis);
