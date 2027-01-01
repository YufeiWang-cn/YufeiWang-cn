'use strict'

// Colors run from the zenith to the horizon. Each season also shifts the lake.
const daylight = {
  dawn: {
    sky: ['#8489db','#ffb3c1','#ffe2c1','#ffcb92','#fcad97'],
    halo: '#ffefac', sun: '#fffee0', sunY: 79, radius: 16,
    clouds: ['#fff8df','#ffdfd1','#f8a9b5','#ce88ad'],
    hills: ['#eea1a0','#ba82a6','#79719f'],
    lake: ['#ffc293','#9583bd'],
    waves: ['#ffbca1','#f398a2','#bc8bad','#8e7eaf','#fff9c1'],
    buildings: [
      ['#b589a3','#e59fa6','#ffc39c','#ffddaa'],
      ['#72638f','#9a7198','#d8969a','#ffda9d'],
      ['#464173','#6d598c','#aa7498','#ffca87'],
      ['#282d56','#4a4672','#82769a','#ffdb95']
    ],
    title: '#3a295c', shadow: '#fff3d6', caption: '#412959', cursor: '#cb3458',
    lights: 0.26
  },
  day: {
    sky: ['#58adf5','#8edafc','#cbf5ff','#fff3d6','#ffc291'],
    halo: '#fffcca', sun: '#fffef0', sunY: 41, radius: 17,
    clouds: ['#ffffff','#fffde8','#d3efff','#aaccea'],
    hills: ['#b2cee2','#8eb1cd','#637fae'],
    lake: ['#8cddf4','#4c8dd2'],
    waves: ['#b5f3f5','#95d0eb','#62add9','#538dc8','#fffbc4'],
    buildings: [
      ['#828fba','#a1b5d4','#c9dee5','#ffe1b2'],
      ['#4f6799','#6888b0','#96b2ce','#ffdc99'],
      ['#324f80','#5578a8','#8ca7c4','#ffcb84'],
      ['#153858','#235e83','#66abc5','#ffd489']
    ],
    title: '#112c56', shadow: '#fffee2', caption: '#184168', cursor: '#f55339',
    lights: 0.10
  },
  dusk: {
    sky: ['#554498','#bf5d9c','#ff896e','#ffb353','#ff7078'],
    halo: '#ffb137', sun: '#fff4a8', sunY: 69, radius: 21,
    clouds: ['#ffe99a','#ff9e61','#ef606f','#b84c85'],
    hills: ['#d9687e','#994881','#563575'],
    lake: ['#ff9569','#502967'],
    waves: ['#ff916d','#e96472','#a35383','#694081','#ffde76'],
    buildings: [
      ['#984476','#cd607b','#f68075','#ffc26c'],
      ['#63336d','#903f78','#ca587b','#ffcd73'],
      ['#35245c','#583074','#9b4e83','#ffb961'],
      ['#191839','#332458','#553471','#ffd586']
    ],
    title: '#251942', shadow: '#ffbd91', caption: '#fffee3', cursor: '#fff9ae',
    lights: 0.45
  },
  night: {
    sky: ['#080e33','#1d2b71','#38579f','#a173bb','#ec98b0'],
    halo: '#afa0ff', sun: '#fff3bd', sunY: 44, radius: 16,
    clouds: ['#9699da','#6567b7','#41529c','#2d3d80'],
    hills: ['#6563ac','#454f9d','#283978'],
    lake: ['#696db5','#102553'],
    waves: ['#9e7bc6','#565ea7','#2d4987','#244379','#fece8f'],
    buildings: [
      ['#353f80','#5767af','#8f9dde','#abb9ed'],
      ['#202f66','#37488e','#6673b8','#f5bd95'],
      ['#151e49','#263a76','#43639a','#fda974'],
      ['#0c1538','#172555','#325686','#ffcc8f']
    ],
    title: '#fff5ce', shadow: '#4374be', caption: '#99ece6', cursor: '#6affe1',
    lights: 0.45
  }
}

const tint = {
  spring: ['#ffe0f4','#ffbad8'],
  summer: ['#12cdda','#38b5c7'],
  autumn: ['#ffa543','#e47834'],
  winter: ['#c5edff','#b3dcff']
}
function mix(a, b, weight) {
  const channel = (hex, index) => parseInt(hex.slice(index,index+2),16)
  return '#' + [1,3,5].map(i => {
    const value = channel(a,i) * (1-weight) + channel(b,i) * weight
    return Math.round(value).toString(16).padStart(2,'0')
  }).join('')
}

function colors(season,phase) {
  const [air, water] = tint[season]
  const p = daylight[phase]
  const amount = { dawn: 0.16, day: 0.21, dusk: 0.1, night: 0.08 }[phase]
  return {
    ...p, night: phase === 'night',
    sky: p.sky.map((c,i) => mix(c,air,i === 0 ? amount / 2 : amount)),
    hills: p.hills.map(c => mix(c,air,amount)),
    lake: p.lake.map(c => mix(c,water,amount)),
    waves: p.waves.map(c => mix(c,water,amount)),
    clouds: p.clouds.map(c => mix(c,air,amount / 2))
  }
}

module.exports = { colors }
