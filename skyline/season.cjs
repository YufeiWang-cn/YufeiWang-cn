'use strict'

const { pixel, rng, group, rect } = require('./pixel.cjs')

// Low, layered banks frame the lake. Only the corners grow into the skyline.
function banks(p, colors, random) {
  for (const [edge, direction, width] of [[0, 1, 150], [439, -1, 108]]) {
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < width; i += 3) {
        const x = edge + i * direction
        const y = Math.round(134 - 21 * (1 - i / width) ** 2 + 2 * Math.sin(i / 10) + 7 * layer + random(-2, 1))
        const radius = Math.round(random(3, 7))
        p.oval(x, y, radius, 3, colors[3 - layer])
        p.oval(x, y + 2, radius + 1, 3, colors[2 - layer])
        p.box(x - radius, y + 3, radius * 2, 132 - y, colors[1 - layer])
        if (random() < .75) p.box(x, y - 3, 2, 1, colors[4 - layer])
      }
    }
  }
}

function limb(p, points, color) {
  for (let i = 1; i < points.length; i++) {
    const [x, y, w = 1] = points[i]
    p.stroke(points[i - 1][0], points[i - 1][1], x, y, color, w)
  }
}

function branches(p, autumn, night, random) {
  const wood = night ? '#131733' : '#342035'
  const petals = autumn
    ? night ? ['#6b2845', '#aa373d', '#de543a', '#f99139', '#ffcc61']
            : ['#92213b', '#d73923', '#fa671e', '#ffac22', '#ffe887']
    : night ? ['#702859', '#aa447c', '#df73a7', '#ffb9cf', '#ffeedf']
            : ['#b23969', '#e65c86', '#ff91ad', '#ffc5cc', '#fff4df']
  const clusters = autumn ? [
    [0,86,17], [14,86,13], [24,83,10], [28,97,8], [39,91,12], [57,86,8],
    [61,95,5], [15,103,9], [32,105,6], [43,102,5],
    [440,91,14], [423,91,11], [412,93,7], [400,100,6], [430,109,13]
  ] : [
    [0,90,13], [14,87,9], [19,79,8], [28,91,9], [43,87,10], [56,82,6],
    [56,91,5], [12,103,7], [32,105,6], [43,102,4],
    [440,91,11], [423,96,7], [412,93,6], [403,99,5], [431,106,9]
  ]
  for (const [x,y,w] of clusters) p.oval(x,y+3,w,Math.ceil(w*.62),petals[0])
  limb(p,[[-6,119],[10,102,6],[24,95,4],[33,94,3],[47,90,2],[60,82]],wood)
  limb(p,[[10,104],[10,89,3],[20,79,2],[21,74]],wood)
  limb(p,[[3,112],[21,108,3],[36,107,2],[46,102]],wood)
  limb(p,[[446,121],[434,107,5],[420,101,3],[412,95,2],[402,99]],wood)
  limb(p,[[428,105],[436,90,2],[437,83]],wood)
  for (const [x,y,w] of clusters) {
    for (let j = 0; j < w * 1.5; j++) {
      const a = random(0, Math.PI * 2), r = random(.2, 1) * w
      const cx = Math.round(x + r * Math.cos(a)), cy = Math.round(y + r * .63 * Math.sin(a))
      const light = autumn && x>390 && cy<=y ? 3 : cy<y || random()<.2 ? 2 : 1
      p.oval(cx, cy, 3, 2, petals[light])
      p.box(cx - 1, cy - 2, 3, 1, petals[light + 1])
      p.put(cx + 2, cy - 1, petals[light + 1])
    }
  }
  for (const [x,y] of [[4,84],[16,79],[25,88],[39,84],[52,80],[28,102],[420,91],[431,101],[435,84]]) {
    if (autumn) {
      p.sprite(x,y,`
      ...a...
      .a.a.a.
      .abbba.
      abbbbba
      .abbba.
      ...c...`,{a:petals[4],b:petals[3],c:petals[1]})
    } else {
      p.sprite(x,y,`
      .ww..
      .wp.w
      wpyww
      wwwp.
      ..ww.`,{w:petals[4],p:petals[3],y:'#ffb03d'})
    }
  }
}

function willow(p, colors, random) {
  limb(p,[[-5,110],[9,91,4],[25,80,3],[41,80,2],[58,87]], colors[0])
  limb(p,[[-4,64],[7,76,5],[19,79,4],[36,79,3]], colors[0])
  for (let x = -2; x < 58; x += 2) {
    const y = Math.round(79 + (x-29)**2 / 105 + random(-2,2))
    const length = Math.round(random(4,17) + 10 * (1-x/58))
    p.oval(x,y,5,4,colors[2])
    p.oval(x+1,y-3,3,2,colors[3])
    for (let j=0; j < length; j++) {
      const cx = x + Math.round(2 * Math.sin(3 + j / 5 + x / 7))
      p.put(cx, y+j, colors[x%4 ? 1 : 3])
      if (j % 3 === 0) p.box(cx+1,y+j,1,2,colors[random()<.3?4:2])
    }
  }
}

function lotus(p, colors, night) {
  for (const [x,y,w] of [[22,124,11],[39,127,13],[60,121,9],[70,126,14],[96,128,9],[119,125,6],[371,124,8],[397,122,10],[412,126,11],[427,124,9]]) {
    p.oval(x,y+1,w,2,colors[0])
    p.oval(x,y-1,w,2,colors[3])
    p.box(x-w+1,y,w*2-2,1,colors[2])
    p.box(x-w+3,y-2,w-3,1,colors[4])
  }
  for (const [x,y] of [[45,123],[85,126],[390,122]]) {
    p.box(x,y-4,1,7,colors[1])
    p.sprite(x-6,y-11,`
    ......w......
    ...w.wpw.w...
    ...pwpwpwp...
    w..pwwpwwp..w
    .wwppwywppww.
    .ppwwyyywwpp.
    ..rppwwwppr..
    ...rrppprr...
    .....rrr.....`, { w:night?'#ffd3e9':'#fff4eb', p:'#ff85a9', r:'#c3376b', y:'#ffde68' })
  }
}

function pine(p, x, y, size, colors, snow, random) {
  p.box(x-1,y,3,size,colors[0])
  for (let tier=0;tier<5;tier++) {
    const height = Math.round(size*(.19 + tier*.025)), start = Math.round(y + tier*size*.155)
    for (let j=0;j<height;j++) {
      const w = Math.round((.64 + tier*.08)*j + random(-.6,.6))
      const cap = j < height*.66
      p.box(x-w,start+j,2*w+1,1,cap?snow[1]:colors[1])
      p.box(x-w,start+j,w+1,1,cap?snow[0]:colors[0])
      if (cap && j>0) p.box(x+w-1,start+j,2,1,snow[2])
      if (!cap && random()<.7) p.box(x+w-2,start+j,2,1,colors[2])
    }
  }
}

function winter(p, colors, night, random) {
  const snow = night ? ['#6385c7','#a2c6fc','#e0f7ff'] : ['#98bce3','#dbf1ff','#ffffff']
  for (const [x,y,size] of [[38,96,30],[25,84,38],[6,72,51],[435,83,40],[418,93,33],[403,107,20]]) {
    pine(p,x,y,size,colors,snow,random)
  }
  for (const [x,y,w] of [[4,122,26],[28,126,27],[56,129,28],[88,132,27],[439,121,25],[415,126,26],[384,130,32]]) {
    p.oval(x,y+3,w,5,snow[0])
    p.oval(x,y,w,4,snow[1])
    p.oval(x+3,y-2,w-4,2,snow[2])
  }
  // A tiny snowman on the left bank.
  p.sprite(51,106,`
  .......ww......
  .....rrrrr.....
  ....rrrrrrr....
  ....ddddddd....
  ...rrrrrrrrr...
  ....bwwwwww....
  ....bwwkwkw....
  ....bwwwwwoo...
  .....bwwww.....
  .....rrrrrr....
  .k..ddrrddrr..k
  ..k.bwwwwwwrrk.
  ...bbwwwkwwww..
  ...bbwwwwwwww..
  ...bbwwwkwwww..
  ....bbbbbbbb...`, {w:snow[2],b:snow[0],r:'#f44852',d:'#8e2447',o:'#ff8a26',k:'#112445'})
}

function particles(season, phase) {
  const random = rng(3643)
  const glow = season==='summer'
  if (glow && phase!=='dusk' && phase!=='night') return ''
  const snow = season==='winter'
  const color = {spring:'#ffadcf',summer:'#fff992',autumn:'#ffad36',winter:'#ffffff'}[season]
  const frames = glow
    ? '0%,100%{opacity:.15}50%{opacity:1;transform:translate(3px,-4px)}'
    : '0%,100%{opacity:0}15%,80%{opacity:1}50%{transform:translate(8px,7px)}100%{transform:translate(5px,16px)}'
  let svg='<style>@media (prefers-reduced-motion:no-preference){@keyframes seasons{'+frames+'}.season-bit{animation:seasons 7s ease-in-out infinite}}</style>'
  for(let i=0;i<(snow?48:glow?13:10);i++){
    const x = Math.round(snow ? random(2,430) : i%3===0?random(382,431):random(5,139))
    let y = Math.round(glow?random(94,121):random(75,110))
    if(snow && (x>382 || x<13 || (x>216 && x<293))) y=Math.round(random(2,95))
    const unit = glow
      ? rect(-1,-1,4,4,color,' opacity=".22"')+rect(0,0,2,2,color)
      : rect(0,0,snow?1:2,1,color)+(snow?'':rect(1,-1,1,1,season==='spring'?'#ffdee6':'#ef6429'))
    const delay=random(0,7).toFixed(2)
    svg+=group('<g class="season-bit" style="animation-delay:-'+delay+'s">'+unit+'</g>',x,y)
  }
  return svg
}

function foreground(season, phase) {
  const p = pixel(), random = rng(7063)
  const night = phase==='night', late = phase==='dusk'
  const colors = {
    spring: night ? ['#111935','#292553','#553564','#a04b79','#e78aa9'] : ['#20284a','#503355','#af4a73','#e97898','#ffbfc7'],
    summer: night ? ['#08192b','#123453','#155365','#328675','#86bc89'] : ['#0c3040','#0d544e','#197958','#51ad58','#b9db63'],
    autumn: night ? ['#1e1938','#522142','#942949','#d34835','#f59542'] : ['#422038','#86213a','#be361d','#ef7823','#ffcf59'],
    winter: night ? ['#0e193d','#1b365c','#385f93','#6590cb','#acf1ff'] : ['#183351','#2a5074','#4885a2','#98bfdd','#f0f9ff']
  }[season]
  if(late && season==='summer') colors.splice(0,5,'#16263d','#214656','#3c6b5b','#739753','#fac761')
  banks(p,colors,random)
  if(season==='winter')winter(p,colors,night,random)
  else if(season==='summer'){
    willow(p,colors,random)
    lotus(p,colors,night)
  } else branches(p,season==='autumn',night,random)
  return p.svg()+particles(season,phase)
}

module.exports = {foreground}
