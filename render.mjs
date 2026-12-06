// Fresh renderer for News Image 6 Dec 2026: stories.json -> /tmp SVG -> entry.png (SVG is a build intermediate, never committed)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'stories.json'), 'utf8'));
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const INK='#16213a', PAPER='#f6f0e2', RED='#b3232a', NAVY='#14213d', GOLD='#c99700', TEAL='#0f766e';
const STATUS={CONFIRMED:'#16794c',OFFICIAL:'#1d4ed8',REPORTED:'#b45309',CLAIM:'#b3232a'};

function wrap(text, max){
  const words=String(text).split(/\s+/); const lines=[]; let cur='';
  for(const w of words){ if((cur+' '+w).trim().length>max){ if(cur)lines.push(cur); cur=w; } else cur=(cur+' '+w).trim(); }
  if(cur)lines.push(cur); return lines;
}
function textLines(x,y,lines,size,fill=INK,weight=400,lh=1.18,anchor='start',family='Liberation Sans, DejaVu Sans, sans-serif'){
  return lines.map((l,i)=>`<text x="${x}" y="${y+i*size*lh}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" font-family="${family}">${esc(l)}</text>`).join('');
}
function badge(x,y,status,scale=1){
  const w=(status.length*5.4+10)*scale;
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${11*scale}" rx="2" fill="${STATUS[status]}"/><text x="${x+w/2}" y="${y+8.5*scale}" font-size="${7.5*scale}" font-weight="700" fill="#fff" text-anchor="middle" font-family="Liberation Sans">${status}</text></g>`;
}
function pin(x,y,n){return `<g><circle cx="${x}" cy="${y}" r="8" fill="${RED}" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="${y+3}" font-size="8" font-weight="800" fill="#fff" text-anchor="middle" font-family="Liberation Sans">${n}</text></g>`;}

// 15 hand-drawn SVG scenes, each in a 100x62 box at (x,y)
function scene(kind,x,y,w=100,h=62){
  const s=w/100, t=h/62;
  const g=inner=>`<g transform="translate(${x},${y}) scale(${s},${t})"><rect width="100" height="62" fill="#e9e2cf"/>${inner}</g>`;
  switch(kind){
    case 'fort': return g(`<rect y="42" width="100" height="20" fill="#8a7a5c"/><rect x="8" y="18" width="34" height="26" fill="#5b4a35"/><polygon points="4,18 25,6 46,18" fill="#3c2f22"/><rect x="21" y="30" width="8" height="14" fill="#221a12"/><line x1="78" y1="8" x2="78" y2="46" stroke="#333" stroke-width="2"/><rect x="78" y="8" width="18" height="10" fill="${RED}"/><rect x="78" y="12" width="18" height="3" fill="#fff"/><circle cx="60" cy="34" r="5" fill="${INK}"/><rect x="56" y="39" width="8" height="12" fill="${INK}"/>`);
    case 'tunnel': return g(`<rect width="100" height="62" fill="#3a3f4a"/><path d="M12,62 L12,30 Q50,-6 88,30 L88,62 Z" fill="#171a20"/><path d="M24,62 L24,34 Q50,8 76,34 L76,62 Z" fill="#5c1a12"/><polygon points="38,52 50,26 62,52" fill="#f97316"/><polygon points="44,52 50,36 56,52" fill="#fbbf24"/><rect x="30" y="52" width="40" height="7" fill="#111"/><circle cx="38" cy="60" r="3" fill="#999"/><circle cx="62" cy="60" r="3" fill="#999"/>`);
    case 'mine': return g(`<polygon points="0,62 30,22 55,62" fill="#a16207"/><polygon points="35,62 68,14 100,62" fill="#854d0e"/><rect x="60" y="30" width="5" height="32" fill="#444"/><line x1="62" y1="30" x2="88" y2="42" stroke="#444" stroke-width="3"/><circle cx="88" cy="44" r="4" fill="${GOLD}"/><rect x="8" y="48" width="26" height="10" fill="#57534e"/><circle cx="15" cy="59" r="3" fill="#222"/><circle cx="28" cy="59" r="3" fill="#222"/>`);
    case 'jet': return g(`<rect width="100" height="40" fill="#bae6fd"/><rect y="40" width="100" height="22" fill="#0369a1"/><polygon points="18,30 62,20 84,26 60,32 44,42 40,33 24,36" fill="#334155"/><polygon points="44,26 56,12 62,13 54,27" fill="#475569"/><path d="M6,50 q8,-5 16,0 q8,5 16,0 q8,-5 16,0 q8,5 16,0 q8,-5 16,0" stroke="#e0f2fe" fill="none" stroke-width="2"/><rect x="70" y="46" width="18" height="6" fill="#f8fafc"/><circle cx="79" cy="43" r="3" fill="${RED}"/>`);
    case 'spy': return g(`<rect width="100" height="62" fill="#1e293b"/><circle cx="50" cy="26" r="15" fill="#fbbf24"/><path d="M35,26 a15,15 0 0 1 30,0 Z" fill="#0f172a"/><rect x="30" y="24" width="40" height="5" fill="#0f172a"/><circle cx="44" cy="30" r="2.4" fill="#0f172a"/><circle cx="56" cy="30" r="2.4" fill="#0f172a"/><path d="M28,62 q22,-18 44,0 Z" fill="#0f172a"/><text x="50" y="58" font-size="9" font-weight="800" fill="#fbbf24" text-anchor="middle" font-family="Liberation Sans">AI?</text>`);
    case 'tents': return g(`<rect width="100" height="62" fill="#93c5fd"/><polygon points="6,50 26,26 46,50" fill="#e7e5e4"/><polygon points="38,52 58,28 78,52" fill="#d6d3d1"/><polygon points="66,50 84,32 98,50" fill="#e7e5e4"/><path d="M0,52 q12,-6 25,0 q12,6 25,0 q12,-6 25,0 q12,6 25,0 L100,62 L0,62 Z" fill="#2563eb" opacity="0.85"/><line x1="16" y1="6" x2="12" y2="18" stroke="#1d4ed8" stroke-width="2"/><line x1="44" y1="4" x2="40" y2="16" stroke="#1d4ed8" stroke-width="2"/><line x1="74" y1="6" x2="70" y2="18" stroke="#1d4ed8" stroke-width="2"/>`);
    case 'ballot': return g(`<rect x="22" y="30" width="56" height="26" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="38" y="26" width="24" height="6" fill="${INK}"/><rect x="40" y="8" width="20" height="20" fill="#fff" stroke="${INK}"/><path d="M44,18 l4,5 l8,-10" stroke="${RED}" stroke-width="3" fill="none"/><text x="50" y="49" font-size="9" font-weight="800" fill="${INK}" text-anchor="middle" font-family="Liberation Sans">6 DEC</text>`);
    case 'temple': return g(`<rect width="100" height="62" fill="#fde68a"/><polygon points="50,4 58,20 42,20" fill="#92400e"/><polygon points="50,14 64,32 36,32" fill="#b45309"/><polygon points="50,26 72,46 28,46" fill="#92400e"/><rect x="40" y="46" width="20" height="14" fill="#78350f"/><circle cx="84" cy="14" r="8" fill="#f59e0b"/><text x="50" y="60" font-size="8" font-weight="800" fill="#78350f" text-anchor="middle" font-family="Liberation Sans">$194BN</text>`);
    case 'podium': return g(`<rect width="100" height="62" fill="#dbeafe"/><rect x="34" y="34" width="32" height="24" fill="#7c2d12"/><rect x="30" y="30" width="40" height="6" fill="#9a3412"/><circle cx="50" cy="20" r="9" fill="#f2c49b"/><path d="M38,34 q12,-10 24,0 Z" fill="${NAVY}"/><line x1="62" y1="32" x2="74" y2="18" stroke="#111" stroke-width="2"/><circle cx="75" cy="17" r="3.5" fill="#111"/><circle cx="50" cy="46" r="6" fill="#fff"/><text x="50" y="49" font-size="7" font-weight="800" fill="${NAVY}" text-anchor="middle" font-family="Liberation Sans">WH</text>`);
    case 'flag': return g(`<rect width="100" height="62" fill="#fef3c7"/><line x1="26" y1="6" x2="26" y2="58" stroke="#444" stroke-width="3"/><rect x="26" y="8" width="42" height="24" fill="#facc15"/><circle cx="47" cy="20" r="7" fill="#166534"/><circle cx="16" cy="50" r="5" fill="${INK}"/><circle cx="40" cy="52" r="5" fill="${INK}"/><circle cx="64" cy="50" r="5" fill="${INK}"/><circle cx="86" cy="52" r="5" fill="${INK}"/><rect x="8" y="55" width="84" height="7" fill="${INK}"/>`);
    case 'boat': return g(`<rect width="100" height="38" fill="#e0f2fe"/><path d="M0,38 q12,-7 25,0 q12,7 25,0 q12,-7 25,0 q12,7 25,0 L100,62 L0,62 Z" fill="#0284c7"/><polygon points="24,42 76,42 66,54 34,54" fill="#7c2d12"/><line x1="50" y1="42" x2="50" y2="16" stroke="#444" stroke-width="2"/><polygon points="50,16 50,38 68,38" fill="#fff"/><circle cx="84" cy="12" r="6" fill="#f59e0b"/>`);
    case 'f1': return g(`<rect width="100" height="62" fill="#111827"/><rect y="44" width="100" height="18" fill="#374151"/><line x1="0" y1="53" x2="100" y2="53" stroke="#f9fafb" stroke-dasharray="8 6" stroke-width="2"/><path d="M10,44 L34,36 L58,34 L78,40 L92,44 Z" fill="${RED}"/><rect x="44" y="28" width="16" height="8" rx="3" fill="#991b1b"/><rect x="8" y="30" width="6" height="14" fill="#111"/><circle cx="28" cy="46" r="7" fill="#030712"/><circle cx="28" cy="46" r="3" fill="#d1d5db"/><circle cx="76" cy="46" r="7" fill="#030712"/><circle cx="76" cy="46" r="3" fill="#d1d5db"/><text x="86" y="16" font-size="11" font-weight="800" fill="#fbbf24" text-anchor="middle" font-family="Liberation Sans">P1</text>`);
    case 'football': return g(`<rect width="100" height="62" fill="#15803d"/><line x1="50" y1="0" x2="50" y2="62" stroke="#fff" stroke-width="2"/><circle cx="50" cy="31" r="13" fill="none" stroke="#fff" stroke-width="2"/><circle cx="50" cy="31" r="10" fill="#fff"/><polygon points="50,24 56,29 54,36 46,36 44,29" fill="#111"/><text x="16" y="20" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" font-family="Liberation Sans">3</text><text x="84" y="20" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" font-family="Liberation Sans">0</text>`);
    case 'chip': return g(`<rect width="100" height="62" fill="#052e16"/><rect x="30" y="14" width="40" height="34" rx="4" fill="#14532d" stroke="#4ade80" stroke-width="2"/><rect x="42" y="24" width="16" height="14" fill="#052e16" stroke="#4ade80"/>${[36,46,56,64].map(px=>`<line x1="${px}" y1="6" x2="${px}" y2="14" stroke="#4ade80" stroke-width="2"/><line x1="${px}" y1="48" x2="${px}" y2="56" stroke="#4ade80" stroke-width="2"/>`).join('')}<path d="M14,14 L34,30 L50,26 L70,44 L88,52" stroke="${RED}" stroke-width="3" fill="none"/><text x="50" y="60" font-size="8" font-weight="800" fill="#4ade80" text-anchor="middle" font-family="Liberation Sans">-7.8%</text>`);
    default: return g('');
  }
}

// simplified world map blobs + 15 pins (leads+features)
function worldMap(x,y,w,h){
  const pins=[[55,45],[70,58],[278,62],[232,66],[212,72],[158,38],[198,66],[172,44],[272,98],[88,52],[196,58],[168,74],[218,80],[154,32],[38,50]];
  // pin order maps to story ids 1..15 roughly by geography
  const order=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
  const px=i=>x+pins[i][0]/340*w, py=i=>y+pins[i][1]/150*h;
  let s=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dbeafe" stroke="${INK}"/>`;
  const land=(pts)=>`<polygon points="${pts.map(p=>`${x+p[0]/340*w},${y+p[1]/150*h}`).join(' ')}" fill="#a7c49a" stroke="#6b8f5e"/>`;
  s+=land([[18,30],[70,18],[112,26],[104,52],[78,58],[66,78],[48,62],[24,52]]); // N America
  s+=land([[72,82],[94,80],[100,104],[86,132],[74,112]]); // S America
  s+=land([[150,26],[196,18],[214,34],[196,50],[168,52],[150,42]]); // Europe/Russia west
  s+=land([[196,18],[300,14],[326,36],[300,58],[258,54],[224,44],[206,34]]); // Asia
  s+=land([[158,58],[196,56],[208,82],[190,116],[168,104],[156,80]]); // Africa
  s+=land([[238,86],[272,84],[282,100],[258,108],[240,100]]); // SE Asia
  s+=land([[284,106],[322,104],[328,126],[296,132],[282,120]]); // Oceania
  for(let i=0;i<15;i++) s+=pin(px(i),py(i),order[i]);
  return s+'</g>';
}

let out=[];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">`);
out.push(`<rect width="1024" height="1024" fill="${PAPER}"/>`);
// header
out.push(`<rect width="1024" height="60" fill="${NAVY}"/>`);
out.push(textLines(14,26,['THE WORLD IN ONE DAY'],25,'#fff',800,1,'start','Liberation Serif, DejaVu Serif, serif'));
out.push(textLines(14,50,['45 stories  ·  13 regions  ·  15 scenes  ·  every story status-badged'],11,'#fbbf24',700));
out.push(textLines(700,28,['SUNDAY 6 DECEMBER 2026'],21,'#fff',800,1,'middle','Liberation Serif, DejaVu Serif, serif'));
out.push(`<rect x="884" y="8" width="128" height="44" fill="#fff" stroke="${GOLD}" stroke-width="2"/>`);
out.push(textLines(948,22,['DATE CHECK ✓','6 DEC 2026','reported 5-6 Dec, all TZ'],9.5,NAVY,800,1.25,'middle'));
// stats band
const stats=[['$40,907','BTC low'],['26','tunnel dead'],['600k+','RU killed: MI6'],['1.4M','Gaza in tents'],['66,748','Slovenia early votes'],['$194BN','Bali pipeline'],['3-0','Chelsea-Liverpool'],['-6,000','US jobs Nov']];
out.push(`<rect y="60" width="1024" height="34" fill="${RED}"/>`);
stats.forEach((st,i)=>{ const cx=64+i*128; out.push(textLines(cx,79,[st[0]],16,'#fff',800,1,'middle')); out.push(textLines(cx,91,[st[1]],8.5,'#ffe4e6',700,1,'middle')); });

// lead chart
const lc=data.leadChart;
out.push(`<rect x="10" y="100" width="492" height="232" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`);
out.push(badge(18,108,lc.status,1.15));
out.push(textLines(470,118,['1 · '+lc.region.toUpperCase()],9,RED,800,1,'end'));
out.push(textLines(18,140,wrap(lc.headline,34),19,INK,800,1.12,'start','Liberation Serif, DejaVu Serif, serif'));
// bars
const maxV=60000, bx=34, by=268, bw=62, gap=38;
lc.chart.forEach((c,i)=>{
  const bh=(c.value/maxV)*82, x=bx+i*(bw+gap);
  out.push(`<rect x="${x}" y="${by-bh}" width="${bw}" height="${bh}" fill="${i===2?RED:NAVY}"/>`);
  out.push(textLines(x+bw/2,by-bh-5,['$'+c.value.toLocaleString('en-US')],10.5,i===2?RED:INK,800,1,'middle'));
  out.push(textLines(x+bw/2,by+14,[c.label],9,INK,700,1,'middle'));
});
out.push(`<line x1="24" y1="${by}" x2="470" y2="${by}" stroke="${INK}" stroke-width="1.5"/>`);
out.push(textLines(18,302,wrap(lc.body,86),10,INK,400,1.22));
out.push(textLines(18,326,['Source: '+lc.source+'  ·  '+lc.date],8.5,'#555',700));

// illustrated leads
data.leads.forEach((s,i)=>{
  const x=510+i*256;
  out.push(`<rect x="${x}" y="100" width="248" height="232" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`);
  out.push(scene(s.scene,x+8,106,232,86));
  out.push(pin(x+20,118,s.id));
  out.push(badge(x+8,198,s.status,1.05));
  out.push(textLines(x+240,207,[s.region.toUpperCase()],8,RED,800,1,'end'));
  out.push(textLines(x+8,226,wrap(s.headline,25),13,INK,800,1.12,'start','Liberation Serif, DejaVu Serif, serif'));
  const hl=wrap(s.headline,25).length;
  out.push(textLines(x+8,226+hl*14.5+4,wrap(s.body,46).slice(0,4),9.3,INK,400,1.2));
  out.push(textLines(x+8,326,[s.source+' · '+s.date],8,'#555',700));
});

// map + legend
out.push(`<rect x="10" y="338" width="330" height="308" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`);
out.push(textLines(18,356,['WHERE IT HAPPENED — 15 PINNED LEADS & FEATURES'],10.5,INK,800));
out.push(worldMap(18,362,314,138));
const legend=['1 BTC rout','2 Fort Hood','3 Fujian tunnel','4 Reko Diq mine','5 Hormuz F-16','6 MI6 Doha','7 Gaza floods','8 Slovenia vote','9 Bali $194bn','10 Waltz WH','11 Beirut protests','12 Tunisia boat','13 Abu Dhabi F1','14 Chelsea 3-0','15 Nvidia rout'];
legend.forEach((l,i)=>{
  const col=i<8?0:1, row=i%8;
  out.push(textLines(22+col*162,516+row*15,[l],9.5,INK,600));
});
out.push(textLines(18,640,['Pins = stories 1-15. Wire 16-45 below, by region.'],8.5,'#555',700));

// feature cards 3x4
data.features.forEach((s,i)=>{
  const col=i%3,row=Math.floor(i/3), x=348+col*224, y=338+row*78;
  out.push(`<rect x="${x}" y="${y}" width="218" height="72" fill="#fff" stroke="#9aa3b2"/>`);
  out.push(scene(s.scene,x+4,y+4,58,36));
  out.push(pin(x+14,y+14,s.id));
  out.push(badge(x+66,y+5,s.status,0.92));
  out.push(textLines(x+66,y+30,wrap(s.headline,24).slice(0,2),9.6,INK,800,1.1,'start','Liberation Serif, DejaVu Serif, serif'));
  out.push(textLines(x+5,y+50,wrap(s.body,52).slice(0,2),8.2,INK,400,1.15));
  out.push(textLines(x+213,y+68,[s.region+' · '+s.source],7.2,'#555',700,1,'end'));
});

// wire
out.push(`<rect x="10" y="652" width="1004" height="278" fill="#fffdf6" stroke="${INK}" stroke-width="1.5"/>`);
out.push(textLines(18,670,['THE WIRE — 30 MORE, EACH WITH OUTLET + STATUS'],11.5,INK,800));
data.wire.forEach((s,i)=>{
  const col=Math.floor(i/10), row=i%10, x=16+col*336, y=682+row*24.6;
  out.push(`<circle cx="${x+5}" cy="${y-3}" r="4.5" fill="${STATUS[s.status]}"/>`);
  out.push(textLines(x+14,y,[`${s.id}. ${s.text}`],8.7,INK,500));
  if(row<9) out.push(`<line x1="${x}" y1="${y+7}" x2="${x+322}" y2="${y+7}" stroke="#e5ddc8"/>`);
});

// footer: timeline, chips, badge legend
out.push(`<rect y="936" width="1024" height="88" fill="${NAVY}"/>`);
out.push(textLines(14,954,['UTC TIMELINE'],9,'#fbbf24',800));
out.push(`<line x1="14" y1="972" x2="560" y2="972" stroke="#fbbf24" stroke-width="2"/>`);
[['5 Dec 13:05Z','BTC $41,400'],['5 Dec 19:15Z','Fort Hood'],['5 Dec eve','Reko Diq end'],['6 Dec 00:10Z','BTC $43,168'],['6 Dec day','Slovenia votes'],['6 Dec 13:00Z','Abu Dhabi GP']].forEach((t,i)=>{
  const x=40+i*100;
  out.push(`<circle cx="${x}" cy="972" r="4" fill="#fff"/>`);
  out.push(textLines(x,962,[t[0]],8,'#fff',800,1,'middle'));
  out.push(textLines(x,986,[t[1]],8,'#dbeafe',600,1,'middle'));
});
const chipNames={'N. America':'N.America','Latin America':'Latin Am.','UK & Ireland':'UK/Ireland','Middle East':'Mid East','South Asia':'S.Asia','East Asia':'E.Asia','Russia & C. Asia':'Russia/C.Asia','Global & Climate':'Global','Science & Space':'Science'};
let cx=580, chipRow=0;
data.regions.forEach((r,idx)=>{
  const label=chipNames[r]||r;
  const w=label.length*5.0+11;
  if(cx+w>1016){ cx=580; chipRow++; }
  const y=940+chipRow*20;
  out.push(`<rect x="${cx}" y="${y}" width="${w}" height="15" rx="7" fill="#24365e" stroke="#fbbf24"/>`);
  out.push(textLines(cx+w/2,y+11,[label],7.6,'#fff',700,1,'middle'));
  cx+=w+4;
});
const legY=996;
Object.entries(STATUS).forEach(([k,v],i)=>{
  const x=584+i*108;
  out.push(`<circle cx="${x+5}" cy="${legY-3}" r="5" fill="${v}"/>`);
  out.push(textLines(x+14,legY,[k],8.5,'#fff',800));
});
out.push(textLines(584,1016,['CONFIRMED 2+ outlets · OFFICIAL authority · REPORTED 1 outlet · CLAIM unverified side'],8,'#dbeafe',600));
out.push(textLines(14,1016,['Compiled 6 Dec 2026 from named outlets. Figures as reported; claims labelled.'],8.5,'#dbeafe',600));
out.push('</svg>');

const svg=out.join('\n');
const svgPath='/tmp/news-image-20261206-poster.svg';
writeFileSync(svgPath,svg);
const candidates=[process.env.CHROME_BIN,
  process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell',
  process.env.HOME+'/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  '/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].filter(Boolean);
const chrome=candidates.find(p=>existsSync(p));
if(!chrome){ console.error('No chromium found; SVG written to '+svgPath); process.exit(1); }
execFileSync(chrome,['--headless','--disable-gpu','--no-sandbox','--hide-scrollbars',
  '--window-size=1024,1024','--force-device-scale-factor=1',
  '--screenshot='+join(here,'entry.png'),'file://'+svgPath],{stdio:'inherit'});
console.log('entry.png rendered via',chrome);
