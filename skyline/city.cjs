'use strict'
const {rng,pixel,rect}=require('./pixel.cjs')
function far(colors){
 let rand=rng(365),art=pixel()
 for(let l=0;l<3;l++){
   let prev=0
   for(let x=0;x<441;x++){
     prev=prev*.83+rand(-.8,.8)
     let y=89+l*5-3*Math.cos(.047*x+1+l*5)-2*Math.cos(.11*x+l*6)-6*Math.sin(x*.012+1)-3*Math.cos(x*.023+l)-3*Math.cos(x*.021+l+1)+prev+1
     if(x<40)y-=(40-x)*.2
     art.box(x,Math.round(y),1,110-Math.round(y),colors[l])
   }
 }
 return art.svg()
}
function city({night:n,buildings:palette,lights}){
 const rnd=rng(92348), dice=(a,b)=>Math.floor(rnd(a,b))
 let p=pixel(),{box,stroke,put}=p
 const tower=(x,y,w,layer,type=0)=>{
   const [shadow,med,lit,lamp]=palette[layer]
   let ww=Math.ceil(w*.32)
   if(type!==1){
    box(x,y,w,111-y,shadow)
    box(x,y,ww,111-y,med)
    if(w>6) {
      box(x+1,y-1,w-3,1,lit)
      box(x+2,y-2,2,2,med)
      if(rnd()<.42)box(x+2,y-5,1,5,shadow)
    }
    for(let j=y+2;j<110;j+=dice(2,4)){
      if(type===2){ box(x,j,w,1,med);box(x,j,ww,1,rnd()<.2?lamp:lit);continue }
      for(let i=x+1;i<x+w;i+=2){
        if(rnd()<.6)put(i,j,rnd()<lights?lamp:i<x+ww?lit:med)
      }
    }
   }else{
    // Beijing's curved CITIC Tower
    for(let j=y;j<=110;j++){
      let i=j-y,d=Math.round(2.6*(1-Math.pow((i-24)/24,2)))
      d=Math.max(0,d);let left=x+d,width=w-2*d
      box(left,j,width,1,shadow);box(left,j,Math.floor(width*.46),1,med)
      if(i%3===0)box(left,j,Math.floor(width*.46),1,lit)
      put(left,j,n?'#a1beff':'#ffe6b7')
      put(left+width-2,j,med)
      if(rnd()<.64)put(left+dice(1,width-2),j,rnd()<.4?lamp:med)
      if(i<2)box(left,j,width,1,n?'#9ddaff':'#f9c198')
    }
    box(x+2,y-1,w-4,1,n?'#c4f7ff':'#fff4d6')
    box(x+4,y-2,w-8,1,lit)
    put(x+w-2,y-2,'#ff815e')
   }
 }
 for(let x=-3;x<=444;){
   const w=dice(3,10),y=100+Math.cos(x/23)*4+Math.sin(x/47)*6-dice(1,7)
   tower(x,Math.floor(y),w,0);x+=w+dice(0,4)
 }
 tower(289,80,10,1,2);tower(301,74,7,1);tower(330,76,10,1);tower(360,69,13,1,2)
 tower(371,79,6,1);tower(394,66,8,1);tower(410,73,9,1,2);tower(151,87,9,1,2)
 tower(61,82,6,1);tower(50,87,10,1,2)
 for(let x=0;x<=444;){
   const w=dice(3,11)
   if(x<220||x>275)tower(x,dice(92,105),w,1)
   x+=w+dice(0,6)
 }
 tower(348,54,14,2,1);tower(335,81,12,2,2);tower(365,82,9,2,2)
 tower(381,74,12,2);tower(393,85,11,2,2)
 // CCTV headquarters
 let [s,m,l,a]=palette[2]
 for(let j=0;j<28;j++){
   let dx=Math.round(j/5)
   box(311-dx,78+j,8,1,s);box(311-dx,78+j,3,1,j%3?m:l)
   box(321+dx,75+j,7,1,s);box(321+dx,75+j,3,1,j%3?m:l)
   if(j%3===0){put(317-dx,78+j,l);put(326+dx,75+j,a)}
 }
 for(let i=0;i<18;i++){
   let y=78-Math.floor(i/5)
   box(311+i,y,1,7,s);box(311+i,y,1,2,m)
   put(311+i,y,n?'#bcbafa':'#ffdba2')
   if(i%2)put(311+i,y+4,l)
 }
 // Central Radio & TV Tower
 box(91,74,2,32,s);box(91,68,1,11,m);box(88,78,8,2,s);box(89,80,6,2,s);box(90,76,4,2,m);box(88,78,7,1,a);put(91,68,'#ff6a5a')
 for(let x=0;x<=444;){
   let w=dice(4,13)
   if(x<210||x>283)tower(x,dice(97,108),w,2)
   x+=w+dice(1,5)
 }
 for(let x=0;x<440;x++){
   let top=Math.floor(108+Math.sin(x/15)*2+rnd(-1,1))
   box(x,top,1,113-top,palette[3][0])
   if(rnd()<.16)put(x,top+1,n?palette[3][3]:palette[3][2])
 }
 // Bridge
 box(155,103,145,2,palette[2][0])
 for(let x=162;x<=288;x+=14){
   box(x,105,2,6,palette[2][0]);box(x,100,1,3,palette[2][0]);put(x,99,n?'#fff39f':'#faf2ae')
 }
 return p.svg()
}
function water({night:n,waves:c}){
 const rnd=rng(100),p=pixel()
 for(let i=0;i<540;i++){
    let x=rnd(0,440),y=rnd(112,132),k=Math.abs(265-x)
    if(k<55&&rnd(0,55)>k)p.box(x,y,rnd(2,12),1,n?(rnd()<.3?c[4]:c[0]):c[4])
    else p.box(x,y,rnd(1,12),1,c[Math.floor((k<60?0:1)+rnd(0,3))])
 }
 let lamp=pixel()
 for(let x of [68,113,162,200,249,308,318,350,377,393]){
   for(let i=0;i<5;i++)lamp.box(x+rnd(-3,4),rnd(112,128),rnd(1,4),1,rnd()<.7?c[4]:c[0])
 }
 return rect(0,112,440,20,'url(#water)')+p.svg()+`<g class="lakeshine">${lamp.svg()}</g>`
}
module.exports={far,city,water}
