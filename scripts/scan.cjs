'use strict';
// Run with Node.js. The only input is a validated list of GitHub calendar days.
// Each cell is exactly one day. GitHub's 0..4 intensity bands choose the terrain.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function validate(data) {
  assert.equal(data.user, 'YufeiWang-cn');
  assert(Array.isArray(data.days) && data.days.length >= 358 && data.days.length <= 371, 'Expected 52 or 53 weeks');
  let previous;
  for (const {date, count, level} of data.days) {
    assert.equal(typeof date, 'string');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    const d = new Date(`${date}T00:00:00Z`);
    assert.equal(d.toISOString().slice(0, 10), date);
    if (previous === undefined) assert.equal(d.getUTCDay(), 0, 'First day must be Sunday');
    else assert.equal(d.getTime() - previous, 86400000, 'Calendar contains a duplicate or gap');
    previous = d.getTime();
    assert(Number.isSafeInteger(count) && count >= 0 && count <= 10000000);
    assert(Number.isInteger(level) && level >= 0 && level <= 4);
    assert.equal(count === 0, level === 0, 'Inconsistent count and intensity');
  }
  return data.days;
}
const rect = (x,y,w,h,fill,rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx?` rx="${rx}"`:''}/>`;
const shape = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
const at = (x,y,content,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
const label = (x,y,str,cls='',anchor='start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${str}</text>`;
const ref = (id,x,y) => `<use xlink:href="#${id}" x="${x}" y="${y}"/>`;
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const human = date => `${months[+date.slice(5,7)-1]} ${+date.slice(8)} ${date.slice(0,4)}`;
const isoMonth = (date) => `${months[+date.slice(5,7)-1]} ${date.slice(0,4)}`;

// Tiny hand-drawn spacecraft, sized to keep its lens on the beam axis.
function spacecraft() {
  const palette={k:'#112550',b:'#28469c',d:'#407de4',l:'#a8ecff',w:'#fffde6',y:'#ffdb65',a:'#f79931',r:'#bd523a',t:'#6596bd',s:'#44f5ee'};
  const sprite=[
    '........................k.........',
    '.......................kwk........',
    '....................k..kk.........',
    '....................kwkk.k........',
    '....................klwwtk........',
    '.............kkkkkkkkkttk.........',
    '.kkkkkkkkkk.kwwwwwwwyakk.kkkkkkkkkk.',
    'kwwwwwwwwwwkkyyyyaaarkkkwwwwwwwwwwk',
    'klddlddlddlkkyayayaarkkklddlddlddlk',
    'klbblbblbblkkyayayaarkkklbblbblbblk',
    'klllllllllltwyaaaaaartttllllllllllk',
    'ktddtddtddtkkwaaaarrkkkktddtddtddtk',
    'ktbbtbbtbbtkkwwwwwwwwkkktbbtbbtbbtk',
    'kttttttttttkkllttttttkkkttttttttttk',
    '.kkkkkkkkkk..kkkkkkkk...kkkkkkkkkk.',
    '..............kwlltk..............',
    '.............kwwllttk.............',
    '.............kksssskk.............',
    '...............kkkk...............'
  ];
  const byColor={};
  for(let y=0;y<sprite.length;y++)for(let x=0;x<sprite[y].length;x++){
    const c=sprite[y][x];
    if(palette[c])byColor[c]=(byColor[c]||'')+`M${x} ${y}h1v1h-1Z`;
  }
  return `<g transform="rotate(8 0 0) scale(2.55) translate(-17 -18)" shape-rendering="crispEdges">${Object.entries(byColor).map(([k,d])=>shape(d,palette[k])).join('')}</g>`;
}

function sky(night) {
  let seed=582;
  const rand=limit=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*limit)};
  let sky=rect(0,0,860,74,'url(#sky)');
  if(night){
    for(let i=0;i<96;i++){
      const x=rand(858),y=rand(61);
      sky+=i%17===0?at(x,y,shape('M0 -4 1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z','#fff2c3')):rect(x,y,1.6,1.6,['#849bd2','#829bfa','#cde4ff'][rand(3)]);
    }
    sky+=shape('M739 11a13 13 0 1 0 14 17 12 12 0 0 1 -14 -17Z','#ffebb5');
  } else {
    sky+='<circle cx="733" cy="33" r="20" fill="#fffae5"/>';
    const cloud=shape('M0 0h8v-3h10v-4h5v-3h14v4h9v3h12v3h9v2H0Z M-11 5h21v2h-21Z','#fff9ec');
    for(let [x,y,k] of [[45,20,.86],[277,35,1.22],[553,17,.67],[678,43,.86],[804,20,1.04]])
      sky+=at(x,y,cloud,k);
  }
  // Layered horizon and a few scattered lights along the foothills.
  const ranges=night?['#575b9d','#334878','#24355a']:['#91c7d2','#63a6b0','#41869a'];
  for(let j=0;j<3;j++){
    let d='M0 74',walk=0;
    for(let x=0;x<860;x+=4){
      walk=walk*.71+rand(5)-2;
      const z=5*Math.sin(x/58+2*j)+4*Math.cos(x/23+j)+walk;
      const edge=Math.max(0,1-Math.min(x,860-x)/180);
      const y=Math.min(74,Math.round(54+j*8-z-24*edge));
      d+=`V${y}h4`;
    }
    sky+=shape(d+'V74Z',ranges[j]);
  }
  for(let x=0;x<860;x+=4) if(rand(9)===0) sky+=rect(x,70-rand(3),2+rand(5),1.4,night?'#ffd18e':'#a0e3c9');
  return sky;
}

function tiles(n) {
  const blues=n?['#1b436b','#1b4168','#1f456b']:['#bee4f7','#c3e6f8','#bfe4f8'];
  const water=n?'#427dac':'#88c3e3';
  const base=n?['#27394f','#2b755d','#39a373','#77c980','#bafa9a']:['#dbe6f2','#a3dead','#69c776','#309756','#136844'];
  const tile=(key,c,d='')=>`<g id="${key}">${rect(0,0,12.6,12.6,c,2)}${d}</g>`;
  const empty=blues.map((c,i)=>tile(`t0-${i}`,c,i===0?'':i===1?
    shape('M2 5h4V4h3v1h2v1H8V5H6v1H2Z',water):
    shape('M4 8h4v1H4Z M2 4h3v1H2Z',water))).join('');
  const beach=tile('t1','#ffcf77',shape('M1 9H4V8H9V7H12V10H11V12H2V11H1Z','#e7a54e')+shape('M2 3h4v1H2Z M8 5h2v1H8Z','#fff2c5'));
  const field=tile('t2','#9eda68',shape('M1 10H4V8H8V7H12V10H11V12H2V11H1ZM3 5H5V7H3Z M6 2H7V5H6Z M9 4H11V5H9Z','#49a766')+rect(2,2,2,1,'#edfd9c'));
  const forest=tile('t3',n?'#35bf97':'#26b598',shape('M5 2H8V4H9V6H8V7H10V9H7V12H6V9H3V7H4V6H3V5H5Z','#094a50')+shape('M5 2H7V4H6V6H4V5H5Z M5 7H7V8H4Z','#97e79c'));
  const peak=tile('t4','#8471ea',shape('M1 10H2V8H4V6H5V4H8V6H9V8H11V10H12V11H11V12H2V11H1Z','#483b98')+shape('M5 3H8V5H9V7H10V8H7V7H6V6H5V8H3V6H4V5H5Z','#fff6db'));
  return base.map((c,i)=>tile('r'+i,c)).join('')+empty+beach+field+forest+peak;
}

function render(input,night) {
  const days=validate(input);
  const W=860,H=249, pitch=14, cols=Math.ceil(days.length/7), span=cols*pitch;
  const left=64+Math.floor((53-cols)*pitch/2),top=82;
  const fg=night?'#e7f2ff':'#183955', muted=night?'#abc5e7':'#4a6982';
  const beam=night?'#8afae8':'#008f97', bg=night?'#101e33':'#f3f9ff';
  const count=days.reduce((a,d)=>a+d.count,0),active=days.filter(d=>d.count>0).length;
  const end=days.at(-1).date;
  let dots='',terrain='',calendarLabels='',key='';
  const labels=[];
  // Label the first Sunday of each month, suppress crowded partial months at the ends.
  for(let i=0;i<days.length;i++){
    const {date,level}=days[i],week=Math.floor(i/7),row=i%7;
    const x=left+week*pitch,y=top+row*pitch;
    if(row===0 && (week===0 || date.slice(5,7)!==days[i-7].date.slice(5,7))){
      if(labels.length===1 && week<4)labels.shift();
      if(cols-week>=2) labels.push({week,x,month:months[Number(date.slice(5,7))-1]});
    }
    const variant=(row*31+week*13+week*week+row*week*11)%10;
    const kind=level?'t'+level:'t0-'+(variant<6?0:variant<9?1:2);
    dots+=ref('r'+level,x,y);
    terrain+=ref(kind,x,y);
  }
  labels.forEach(({x,month},i)=>{calendarLabels+=label(x,201,month,i%2?'even':'odd')});
  for(let i=0;i<3;i++) {
    const dy=top+(i*2+1)*pitch+11;
    calendarLabels+=label(left-11,dy,['Mon','Wed','Fri'][i],'wide','end')+label(left-13,dy,['M','W','F'][i],'narrow','end');
  }
  key+=label(585,230,'Less','wide','end')+label(618,232,'Less','narrow','end');
  for(let i=0;i<5;i++){
    const id=i?'t'+i:'t0-1';
    key+=`<g class="wide">${at(599+i*28,214,ref(id,0,0),1.6)}</g>`;
    key+=`<g class="narrow">${at(632+i*25,214,ref(id,0,0),1.6)}</g>`;
  }
  key+=label(745,230,'More','wide')+label(765,232,'More','narrow');
  const description=`${input.user} · ${human(days[0].date)} – ${human(end)} · ${count} contributions over ${active} active days. From low to high activity: water, sand, grass, forest, peak.`;
  const css=`
    text{font:500 14px -apple-system,"Segoe UI",sans-serif;fill:${muted}}
    .count{font-size:16px;fill:${fg};font-weight:650} .narrow{display:none}
    .ship{transform:translateX(${left+Math.round(.7*span)}px)}
    @media (max-width:620px){
      text{font-size:22px} .wide,.even{display:none} .narrow{display:inline}
      .count{font-size:23px}
    }
    @keyframes scan {0%,4%{transform:translateX(${left-2}px)}82%,100%{transform:translateX(${left+span+1}px)}}
    @keyframes hold {0%,94%{opacity:1}99%,100%{opacity:0}}
    @keyframes fade {0%,95%{opacity:1}100%{opacity:0}}
    @media (prefers-reduced-motion:no-preference){
      .ship,.boundary{animation:scan 15s linear -9s infinite}
      .fly{animation:hold 15s linear -9s infinite}
      .paint{animation:fade 15s linear -9s infinite}
    }
    #still:target *{animation:none!important}
  `;
  const sweep=shape('M-3 49L-12 80H12L3 49Z','url(#beam)')+
    ['#ffa672','#ffe192','#64fbd8','#6ed3ff','#a0acff'].map((col,i)=>shape(`M${i-2} 49L${i*5-12} 80h3L${i-1} 49Z`,col)).join('');
  return `<svg id="still" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-labelledby="title text" width="${2*W}" height="${2*H}" viewBox="0 0 ${W} ${H}">
<title id="title">Satellite contribution scan</title>
<desc id="text">${description}</desc>
<style>${css}</style>
<defs>
<clipPath id="frame">${rect(0,0,W,H,'white',12)}</clipPath>
<clipPath id="done"><rect class="boundary" x="-930" width="930" height="250" style="transform:translateX(900px)"/></clipPath>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${night?'#0c193f':'#74bcfc'}"/><stop offset="60%" stop-color="${night?'#334686':'#b8e4fa'}"/><stop offset="1" stop-color="${night?'#aa74aa':'#ffe6b6'}"/></linearGradient>
<linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fffdd5" stop-opacity=".85"/><stop offset="1" stop-color="${beam}" stop-opacity=".22"/></linearGradient>
<linearGradient id="shine"><stop stop-color="${beam}" stop-opacity="0"/><stop offset="1" stop-color="${beam}" stop-opacity=".34"/></linearGradient>
${tiles(night)}
</defs>
<g clip-path="url(#frame)">
${rect(0,0,W,H,bg)}${sky(night)}
${calendarLabels}
<g id="activity">${dots}</g>
<g class="paint" clip-path="url(#done)">${terrain}</g>
<g class="fly"><g class="ship">
${sweep}${rect(-32,top-1,32,98,'url(#shine)')}${rect(-1,top-2,2,100,beam)}
${shape('M-5 78H5L0 83Z M-5 183H5L0 178Z',beam)}
${at(0,50,spacecraft())}</g></g>
${label(63,230,count+' contributions','count wide')}${label(63,233,count+' contributions','count narrow')}
${label(236,230,active+' active days   ·   '+isoMonth(days[0].date)+' – '+isoMonth(end),'wide')}
${label(321,233,active+' active days','narrow')}${key}
</g>
<rect x=".5" y=".5" width="859" height="248" rx="12" fill="none" stroke="${night?'#314664':'#d0e3f2'}"/>
</svg>\n`;
}
function still(svg) {
  // A separate fallback also works if a browser ignores motion settings in embedded SVGs.
  return svg.replace(/@keyframes scan[\s\S]*?<\/style>/,'</style>')
            .replace(/<g id="activity">.*?<\/g>/,'');
}
module.exports={render,validate,spacecraft,still};
if(require.main===module){
  const grid=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  const assets=path.resolve(__dirname,'..','assets');
  const day=render(grid,false),night=render(grid,true);
  fs.mkdirSync(assets,{recursive:true});
  fs.writeFileSync(path.join(assets,'scan-day.svg'),day);
  fs.writeFileSync(path.join(assets,'scan-night.svg'),night);
  fs.writeFileSync(path.join(assets,'scan-day-still.svg'),still(day));
  fs.writeFileSync(path.join(assets,'scan-night-still.svg'),still(night));
  console.log(`Rendered ${grid.days.length} daily tiles through ${grid.days.at(-1).date}.`);
}
