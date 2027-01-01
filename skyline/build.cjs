'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { render, still } = require('./render.cjs')
const { sceneAt, seasons, phases } = require('./clock.cjs')

// A still, two-by-two contact sheet for the profile's expandable note.
// Each nested image needs its own gradient, clip path and accessible title IDs.
function postcards(panels) {
  const tiles = panels.map((svg,i) => still(svg)
    .replace(/(id="|aria-labelledby="|url\(#)/g, '$1panel'+i+'-')
    .replace('width="1760" height="528"', `x="${i%2*448}" y="${Math.floor(i/2)*140}" width="440" height="132"`))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1776" height="544" viewBox="0 0 888 272" role="img">
<title>Spring dawn, summer day, autumn dusk and winter night in Beijing</title>
${tiles.join('\n')}</svg>\n`
}

function gallery() {
  const rows = seasons.map((season,i) => {
    const title = season[0].toUpperCase()+season.slice(1)
    const dates = ['March to May','June to August','September to November','December to February'][i]
    const cards = phases.map(phase => {
      const file = season+'-'+phase+'.svg'
      return `<a href="./${file}"><img width="49%" src="./${file}" alt="${title} ${phase} in Beijing"></a>`
    })
    return '## '+title+' · '+dates+'\n\n<p>\n'+cards.slice(0,2).join('\n')+'<br>\n'+cards.slice(2).join('\n')+'\n</p>'
  })
  return `# Beijing through the seasons

[Back to my profile](https://github.com/YufeiWang-cn) · [How I draw the skyline](https://github.com/YufeiWang-cn/YufeiWang-cn/tree/main/skyline)

Look for the same satellite in all 16 skies. Each row of scenes starts at dawn or dusk. Select any image for a closer look.

| Beijing time (UTC+8) | Dawn | Day | Dusk | Night |
| --- | --- | --- | --- | --- |
| Starts at | 05:00 | 08:00 | 17:00 | 19:00 |

${rows.join('\n\n')}
`
}

function build(destination, instant = new Date()) {
  const { season, phase } = sceneAt(instant)
  const current = season+'-'+phase
  const files = new Map()
  const panels = []
  for (const [i,s] of seasons.entries()) {
    for (const p of phases) {
      const svg = render(s,p)
      files.set(s+'-'+p+'.svg',svg)
      if (p === phases[i]) panels.push(svg)
    }
  }
  files.set('seasons.svg',postcards(panels))
  files.set('current.svg',files.get(current+'.svg'))
  files.set('current-still.svg',still(files.get('current.svg')))
  files.set('README.md',gallery())

  fs.mkdirSync(destination,{recursive:true})
  for (const [file, content] of files) {
    fs.writeFileSync(path.join(destination,file),content)
  }
  return current
}

if (require.main === module) {
  const destination = process.argv[2]
  if (!destination) throw new Error('Provide an output directory')
  console.log('Beijing scene selected at run time: ' + build(destination))
}

module.exports = { build }
