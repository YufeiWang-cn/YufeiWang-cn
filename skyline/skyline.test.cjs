'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { seasons, phases, sceneAt } = require('./clock.cjs')
const { render, still } = require('./render.cjs')
const { build } = require('./build.cjs')

test('Beijing clock switches at the four local boundaries on any host', () => {
  for (const [hour,before,after] of [[5,'night','dawn'],[8,'dawn','day'],[17,'day','dusk'],[19,'dusk','night']]) {
    const t = Date.UTC(2027,0,1,hour-8)
    assert.equal(sceneAt(new Date(t-1)).phase,before)
    assert.equal(sceneAt(new Date(t)).phase,after)
  }
  assert.equal(sceneAt(new Date('2027-01-01T16:00:00Z')).phase,'night')
  assert.throws(() => sceneAt(new Date(NaN)))
})

test('Month boundaries include Beijing midnight, leap day and New Year', () => {
  const months = ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter']
  for (const yr of [2027,2028]) {
    for (const [m, expected] of months.entries()) {
      const t = Date.UTC(yr,m,1,-8)
      assert.equal(sceneAt(new Date(t-1)).season,months[(m+11)%12])
      assert.deepEqual(sceneAt(new Date(t)),{season:expected,phase:'night'})
    }
  }
})

function checkSVG(svg) {
  assert.match(svg,/^<svg[^>]*xmlns="http:\/\/www.w3.org\/2000\/svg"/)
  assert.ok(svg.trimEnd().endsWith('</svg>'))
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<foreignObject|\shref=|\sonload=/i)
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size)
  for(const [,id] of svg.matchAll(/(?:url\(#|aria-labelledby=")([\w-]+)/g)) assert.ok(ids.includes(id),id)
}

test('All 16 skies are distinct, reproducible, self-contained and motion-aware', () => {
  const seen = new Set()
  for (const season of seasons) for (const phase of phases) {
    const svg = render(season,phase)
    assert.equal(svg,render(season,phase))
    checkSVG(svg)
    assert.ok(svg.includes(season+' '+phase+' in Beijing'))
    assert.match(svg,/prefers-reduced-motion:no-preference/)
    assert.match(svg,/class="float"/)
    const frozen = still(svg)
    assert.doesNotMatch(frozen,/animation|@keyframes|<style>/)
    checkSVG(frozen)
    seen.add(frozen.replace(/<title.*?<\/title>|<text.*?<\/text>/g,''))
  }
  assert.equal(seen.size,16)
})

test('Publishing the same scene twice is a no-op, and the next phase replaces both covers', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'beijing-'))
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  const read = f => fs.readFileSync(path.join(dir,f),'utf8')
  assert.equal(build(dir,new Date('2027-08-31T16:01:00Z')),'autumn-night')
  const night = read('current.svg')
  assert.equal(night,read('autumn-night.svg'))
  assert.equal(still(night),read('current-still.svg'))
  assert.equal(fs.readdirSync(dir).length,20)
  const album = read('seasons.svg')
  checkSVG(album)
  assert.doesNotMatch(album,/animation|@keyframes/)
  assert.equal((album.match(/<svg /g)||[]).length,5)
  const links = [...read('README.md').matchAll(/src="\.\/([^"]+.svg)"/g)].map(m=>m[1])
  assert.equal(new Set(links).size,16)
  for (const link of links) checkSVG(read(link))
  const snapshot = fs.readdirSync(dir).sort().map(read)
  build(dir,new Date('2027-08-31T20:59:59Z'))
  assert.deepEqual(fs.readdirSync(dir).sort().map(read),snapshot)
  assert.equal(build(dir,new Date('2027-08-31T21:00:00Z')),'autumn-dawn')
  assert.equal(read('current.svg'),read('autumn-dawn.svg'))
  assert.equal(read('current-still.svg'),still(read('current.svg')))
  assert.equal(read('seasons.svg'),album)
})

test('The profile uses the published scene and its accessible fallback in every theme', () => {
  const readme = fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8')
  const banner = readme.split('</picture>')[0]
  const branch = 'https://raw.githubusercontent.com/YufeiWang-cn/YufeiWang-cn/refs/heads/codex/beijing/'
  assert.ok(banner.includes('media="(prefers-reduced-motion: reduce)" srcset="'+branch+'current-still.svg"'))
  assert.ok(banner.includes('src="'+branch+'current.svg"'))
  assert.doesNotMatch(banner,/prefers-color-scheme/)
  assert.ok(readme.includes('src="'+branch+'seasons.svg"'))
  assert.ok(readme.includes('https://github.com/YufeiWang-cn/YufeiWang-cn/tree/codex/beijing'))
})
