'use strict'
function rng(seed=47){
  return (a=0,b=1)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
}
const rect=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${extra}/>`;
const pathD=(d,c,ext='')=>`<path fill="${c}" d="${d}"${ext}/>`;
const group=(inside,x=0,y=0,cls='',extra='')=>`<g transform="translate(${x} ${y})"${cls?' class="'+cls+'"':''}${extra}>${inside}</g>`;
function pixel(){
 const rows=new Map();
 function put(x,y,c){x=Math.round(x);y=Math.round(y); if(!rows.has(y)) rows.set(y,new Map());rows.get(y).set(x,c)}
 function box(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)put(i,j,c)}
 function oval(x,y,w,h,c){for(let i=-Math.floor(h);i<=h;i++){
   const k=Math.round(Math.sqrt(1-i*i/h/h)*w);box(x-k,y+i,k*2+1,1,c)
 }}
 function stroke(x1,y1,x2,y2,c,t=1){
   const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1)
   for(let i=0;i<=n;i++)box(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,t,t,c)
 }
 function sprite(x,y,s,colors){s.trim().split('\n').forEach((line,j)=>[...line.trim()].forEach((p,i)=>{if(colors[p])put(x+i,y+j,colors[p])}))}
 function svg(){
   const shapes=new Map();
   const add=(c,x,y,w)=>{if(c)shapes.set(c,(shapes.get(c)||'')+`M${x} ${y}h${w}v1h-${w}Z`)};
   for(const [y,row] of rows){
      let x,end,c;
      for(const i of [...row.keys()].sort((a,b)=>a-b)){
        const col=row.get(i);
        if(c!==col||end!==i){add(c,x,y,end-x); c=col;x=i}end=i+1;
      }
      add(c,x,y,end-x)
   }
   return [...shapes].map(([color,d])=>pathD(d,color)).join('\n')
 }
 return {rows,put,box,oval,stroke,sprite,svg}
}
function grad(name,colors,coords='x2="0" y2="1"'){
 return `<linearGradient id="${name}" ${coords}>`+colors.map(([pos,color])=>`<stop offset="${pos}%" stop-color="${color}"/>`).join('')+'</linearGradient>'
}
const font={
  Y:"cc/cc/cc/cc/78/30/30/30/30", u:"0/0/66/66/66/66/66/66/3e", f:"1c/30/30/7c/30/30/30/30/30", e:"0/0/3c/66/66/7e/60/66/3c", i:"60/0/60/60/60/60/60/60/60",
  W:"c3/c3/c3/c3/c3/db/ff/e7/c3",a:"0/0/3c/06/3e/66/66/66/3e", n:"0/0/7c/66/66/66/66/66/66",g:"0/0/3e/66/66/66/66/66/3e/06/7c",
  ' ':"00"
};
function nameplate(c){
 let x=0, layer=pixel()
 for(let ch of "Yufei Wang"){
   let width=0;
   let left={Y:0,u:1,f:1,e:1,i:1,' ':0,W:0,a:1,n:1,g:1}[ch]
   font[ch].split('/').forEach((line,j)=>{
    for(let i=left;i<8;i++)if(parseInt(line,16)&(128>>i)){
      layer.put(x+i-left,j,c);width=Math.max(i-left+1,width)
    }
   })
   x+=width+1+(ch==' '?2:0)
 }
 return {width:x,art:layer.svg()}
}
module.exports={rng,pixel,grad,nameplate,group,rect,pathD}
