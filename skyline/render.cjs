'use strict'

const { grad, nameplate, group, rect, pathD, pixel, rng } = require('./pixel.cjs')
const { clouds, swifts, satellite, twinkle } = require('./orbit.cjs')
const { far, city, water } = require('./city.cjs')
const { foreground } = require('./season.cjs')
const { colors } = require('./palette.cjs')

const motion = `<style>
@media (prefers-reduced-motion:no-preference) {
 @keyframes breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
 @keyframes drift{from{transform:translateX(-4px)}to{transform:translateX(6px)}}
 @keyframes twinkle{0%,100%{opacity:.35}50%{opacity:1}}
 @keyframes flash{0%,63%,100%{opacity:1}72%,86%{opacity:.12}}
 @keyframes comet{0%,78%{transform:translate(24px,-9px);opacity:0}82%{opacity:1}90%,100%{transform:translate(-21px,8px);opacity:0}}
 .float{animation:breathe 7s ease-in-out infinite}
 .drift{animation:drift 20s steps(10,end) infinite alternate}
 .twinkle{animation:twinkle 3s ease-in-out infinite}
 .comet{animation:comet 9s linear infinite}
 .lakeshine{animation:twinkle 2s steps(3) infinite}
 .cursor{animation:flash 2s ease-in-out infinite}
}
</style>`

function lettering(p, season, phase) {
  const title = nameplate(p.title)
  const layers = group(nameplate(p.shadow).art,0,1) + title.art
  const label = (season + ' ' + phase).toUpperCase()
  const caption = `<text x="26" y="30" font-family="Consolas, Menlo, monospace" font-size="8.5" letter-spacing="1.1" font-weight="bold" fill="${p.caption}">&gt; BEIJING / ${label}</text>`
  return caption + group(`<g transform="scale(2.86)" shape-rendering="crispEdges">${layers}</g>`,25,40)
    + '<g class="cursor">' + rect(25+2.86*title.width,62,12,4,p.cursor) + '</g>'
}

function definitions(p) {
  const stars = grad('tail',[[0,'#fffcd1'],[100,'#293778']],'x2="1" y2="0"')
  const sky = grad('sky',p.sky.map((c,i) => [[0,25,48,70,100][i],c]))
  const lake = grad('water',[[0,p.lake[0]],[100,p.lake[1]]])
  return `<defs>${sky}${lake}${stars}
  <radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="268" cy="${p.sunY}" r="${p.night?56:90}">
    <stop stop-color="${p.halo}" stop-opacity="${p.night?.60:.95}"/>
    <stop offset=".52" stop-color="${p.halo}" stop-opacity="${p.night?.21:.50}"/>
    <stop offset="1" stop-color="${p.halo}" stop-opacity="0"/>
  </radialGradient>
  <clipPath id="frame"><rect width="440" height="132" rx="6"/></clipPath></defs>`
}

function sky(p, season, phase) {
  const random = rng(621)
  let s = rect(0,0,440,132,'url(#sky)')+rect(0,0,440,114,'url(#halo)')
  if (p.night) {
    const stars = pixel()
    for (let i=0; i<230; i++) {
      const x=Math.floor(random(0,440)), y=Math.floor(random(0,77))
      if (x>21 && x<220 && y>19 && y<74) continue
      stars.put(x,y,['#6570bf','#4c69bd','#6895d5','#bdf1fa','#4e5e9e'][Math.floor(random(0,5))])
    }
    s += stars.svg()
    s += '<g class="comet" opacity="0">'+pathD('M203 22l41 -16 -18 8Z','url(#tail)')+rect(202,22,2,1,'#ffffd3')+'</g>'
  }
  if (p.night && season!=='autumn') {
    s += pathD('M266 28a16 16 0 1 0 18 20 14.5 14.5 0 0 1 -18 -20Z',p.sun)
  } else {
    s += `<circle cx="268" cy="${p.sunY}" r="${p.radius}" fill="${p.sun}"/>`
    if (p.night) {
      s += '<path opacity=".36" fill="#edb581" d="M259 38h5v3h-5zM261 42h6v4h-6zM274 49h4v3h-4z"/>'
    }
    if (phase==='dusk' || phase==='dawn') {
      const c = phase==='dusk' ? '#f88661' : '#f6a4b4'
      for (const [x,y,w] of [[-26,3,14],[-7,6,36],[-23,9,47],[-23,13,39]]) {
        s += rect(268+x,p.sunY+y,w,1,c,' opacity=".56"')
      }
    }
  }
  const points=[[39,15,2],[182,9,1.8],[211,22,2.4],[298,15,1.9],[305,41,3.8],[374,20,2.4],[398,9,2.2],[401,49,3],[16,57,2]]
  if (p.night) points.push([67,17,1.5],[226,43,1.8],[254,24,2.6],[346,9,1.5],[194,27,1.5],[136,8,2.5])
  for(const [x,y,size] of points) s+=twinkle(x,y,size,'#fffde9',random(0,4).toFixed(1))
  return s
}

function render(season,phase) {
  const p = colors(season,phase)
  const art = [
    sky(p,season,phase), clouds(p.clouds), p.night ? '' : swifts(false), far(p.hills),
    satellite(p.night), city(p), water(p), foreground(season,phase), lettering(p,season,phase)
  ].join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1760" height="528" viewBox="0 0 440 132" role="img" aria-labelledby="title">
<title id="title">Yufei Wang · ${season} ${phase} in Beijing</title>
${motion}
${definitions(p)}
<g clip-path="url(#frame)">${art}</g>
</svg>\n`
}

function still(svg) {
  return svg.replace(/<style>[\s\S]*?<\/style>/g,'').replace(/ style="animation-delay:[^"]*"/g,'')
}

module.exports = { render, still }
