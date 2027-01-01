'use strict'

// Calendar seasons and fixed scene times, independent of the runner's time zone.
const seasons = ['spring', 'summer', 'autumn', 'winter']
const phases = ['dawn', 'day', 'dusk', 'night']
const beijing = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', month: 'numeric', hour: '2-digit', hourCycle: 'h23'
})

function sceneAt(instant = new Date()) {
  const parts = Object.fromEntries(beijing.formatToParts(instant).map(p => [p.type, Number(p.value)]))
  const { month, hour } = parts
  // March is month zero in the spring-first list.
  const season = seasons[Math.floor(((month + 9) % 12) / 3)]
  const phase = hour < 5 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : hour < 19 ? 'dusk' : 'night'
  return { season, phase }
}

module.exports = { seasons, phases, sceneAt }
