'use strict'
const {rng,pixel,group,rect,pathD}=require('./pixel.cjs')
function satellite(n){
 let colors={n:'#132348',t:'#235897',b:'#407fea',l:'#a5eaff',h:'#fff8e4',g:'#ffa648',s:'#ffda66',r:'#bd5139',w:'#84a4c7',c:'#45e9fa'}
 const p=pixel(), {put,box,stroke,sprite}=p
 let {n:navy,l,h,g,t,b,w}=colors
 box(-30,-2,61,4,navy);box(-29,-1,59,1,h);box(-29,0,59,1,w)
 for(let x of [-35,12]){
   box(x-1,-7,26,14,navy);box(x,-8,24,16,navy);box(x,-7,24,14,h);box(x+1,-6,22,12,t)
   for(let i=0;i<5;i++){
    box(x+2+4*i,-6,3,5,i%2?b:'#5f9af7')
    box(x+2+4*i,0,3,5,i%2?t:'#3471dd')
    box(x+2+4*i,0,3,2,i%2?'#3471dd':b)
    box(x+2+4*i,-6,3,1,l)
    box(x+2+4*i,-1,3,1,'#6adaf8')
   }
   box(x,6,24,1,w)
   box(x+23,-6,1,13,w)
 }
 sprite(-10,-17,`
  ..................nn.
  .................nhhn
  .................nggn
  ...............nn.nn.
  ...........n..n......
  ...........nnnn...n..
  ...........nhhnn.nn..
  ...........nwhhhnwn..
  ............nwwwwn...
  .....nnnnnnnnnnnn....
  ....nhhhhhhhhhhhhn...
  ...nhhsssssssggggn...
  ...nhssggsggggggrn...
  ...nhsgggsggggggrn...
  ...nhsgggsggggggrn...
  ...nhsgggsggggggrn...
  ...nhggggsggggggrn...
  ...nwggggrggrrrrnn...
  ...nwrrrrrrrrrrrn....
  ...nhhhhhhhhhhhhn....
  ...nwwwwwwwwwwwwn....
  ....nnnnnnnnnnnn.....
  .....nhhhwwwnn.......
  .....nhwwwwtnn.......
  .....nwwttttnn.......
  ....nnnnnnnnnnn......
  ....nhhwwwwwwwn......
  ....nnncccccnnn......
  ....nnnnnnnnnnn......
 `,colors)
 return group(`<g class="float">
 ${pathD('M-7 11L-40 71 -5 71 -1 11Z',n?'#63e8ff':'#fffbd9',' opacity=".16"')}
 ${['#fe807a','#ffdf81','#9bf3ab','#87ecff','#bfa9ff'].map((col,i)=>pathD(`M${i-6} 11L${-40+8*i} 72l4 0L${i-5} 11Z`,col,' opacity=".32"')).join('')}
 <g transform="rotate(18)">${p.svg()}</g></g>`,338,31)
}
function twinkle(x,y,size,c,t){
 return group(`<g class="twinkle" style="animation-delay:-${t}s">${pathD(`M0 ${-size}L.7 -.7 ${size} 0 .7 .7 0 ${size} -.7 .7 ${-size} 0 -.7 -.7Z`,c)}</g>`,x,y)
}
function swifts(n){
 let g=''
 const c=n?'#0c1937':'#1c3559'
 for(let [x,y,a,z] of [[223,52,-12,.72],[236,44,18,1.08],[245,51,12,.55]]){
  g+=group(`<g transform="rotate(${a}) scale(${z})">${pathD('M-8 -3L-4 -3 -1 -2 1 0 4 -3 8 -4 5 -2 3 0 2 2 4 4 1 3 -1 4 0 2 -3 -1Z',c)}</g>`,x,y)
 }
 return g
}
function clouds(c){
 let rnd=rng(3322), cluster=(x,y,w,h,top=false)=>{
    let cloud=pixel()
    for(let i=0;i<Math.floor(w*.4);i++){
       let dx=rnd(-w/2,w/2),k=1-Math.abs(2*dx/w)
       let r=Math.round(k*h*rnd(.54,.91))+1
       let dy=rnd(0,k*h*.34)
       cloud.oval(dx,-dy,r*1.35,r,c[0])
    }
    let b=pixel()
    for(let [yy,row] of cloud.rows){
     if(yy>0)continue;
     for(let [xx] of row){
      let depth=0
      for(let j=1;j<=7;j++)if(cloud.rows.get(yy-j)?.has(xx+j))depth++
      b.put(xx,yy,top?(depth>1?c[1]:c[0]):(depth<2?c[0]:depth<=4?c[1]:depth<7?c[2]:c[3]))
     }
    }
    for(let i=0;i<w/10;i++){
     let j=Math.floor(rnd(-4,4));b.box(rnd(-w*.54,w*.4),j,rnd(4,17),1,c[top?0:j<0?1:2])
    }
    return group(b.svg(),x,y)
 }
 return `<g class="drift">${cluster(-20,34,72,16,true)}${cluster(116,12,44,4,true)}${cluster(410,40,47,7,true)}
 ${cluster(455,61,100,30)}${cluster(-10,83,108,19)}${cluster(75,82,96,6)}${cluster(211,82,73,9)}${cluster(301,78,59,7)}</g>`
}
module.exports={satellite,clouds,swifts,twinkle}
