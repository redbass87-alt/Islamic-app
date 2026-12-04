<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>இஸ்லாமிய ஆப்</title>
<style>
:root{--f:1}
body{font-family:sans-serif;margin:0;background:#f4f9f6;color:#222}
header{background:#0b6e4f;color:#fff;padding:14px;text-align:center;font-size:calc(var(--f)*20px)}
#fs{text-align:right}
.item{background:#fff;margin:8px;padding:14px;border-radius:10px;font-size:calc(var(--f)*18px)}
.dt{font-weight:bold;color:#0b6e4f;padding:10px 12px 0;font-size:calc(var(--f)*16px)}
.ar{font-size:calc(var(--f)*26px);direction:rtl;text-align:right;line-height:2;padding:0 12px}
.ta{font-size:calc(var(--f)*16px);color:#444;padding:0 12px 4px}
.src{font-size:calc(var(--f)*13px);color:#0b6e4f;padding:0 12px 10px;border-bottom:1px solid #ddd}
button{margin:8px;padding:8px 14px;border:0;border-radius:8px;background:#0b6e4f;color:#fff;font-size:calc(var(--f)*15px)}
.hide .ta{display:none}
</style>
<script src="duas.js"></script>
</head>
<body>
<header>🕌 இஸ்லாமிய ஆப்</header>
<div id="fs"><button onclick="size(-0.1)">A−</button><button onclick="size(0.1)">A+</button></div>
<div id="bar"></div>
<div id="app"></div>
<script>
const app=document.getElementById('app');
const bar=document.getElementById('bar');
const names={Fajr:'ஃபஜ்ர்',Dhuhr:'ளுஹர்',Asr:'அஸ்ர்',Maghrib:'மஃரிப்',Isha:'இஷா'};
let autoT={};
function setF(v){document.documentElement.style.setProperty('--f',v)}
function size(d){
  let f=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--f'))||1;
  f=Math.min(2,Math.max(0.8,Math.round((f+d)*10)/10));
  setF(f);
  try{localStorage.setItem('fsize',f)}catch(e){}
}
try{const s=localStorage.getItem('fsize');if(s)setF(s)}catch(e){}
function to12(t){
  let [h,m]=t.split(':').map(Number);
  const s=h>=12?'PM':'AM';
  h=h%12||12;
  return h+':'+String(m).padStart(2,'0')+' '+s;
}
function getCustom(){
  try{return JSON.parse(localStorage.getItem('custom')||'{}')}catch(e){return {}}
}
function home(){
  bar.innerHTML='';
  app.className='';
  app.innerHTML='<div class="item" onclick="surahs()">📖 குர்ஆன்</div><div class="item" onclick="prayer()">🕌 தொழுகை நேரம்</div><div class="item" onclick="duaList()">🤲 துஆக்கள்</div>';
}
function duaList(){
  bar.innerHTML='<button onclick="home()">⬅ பின்</button><button onclick="app.classList.toggle(\'hide\')">தமிழ் ஆன்/ஆஃப்</button>';
  app.className='';
  app.innerHTML=duas.map(d=>`<div class="dt">${d.t}</div><div class="ar">${d.a}</div><div class="ta">${d.ta}</div><div class="src">${d.src}</div>`).join('');
}
async function surahs(){
  bar.innerHTML='<button onclick="home()">⬅ பின்</button>';
  app.className='';
  app.innerHTML='ஏற்றுகிறது...';
  const r=await fetch('https://api.alquran.cloud/v1/surah');
  const d=(await r.json()).data;
  app.innerHTML=d.map(s=>`<div class="item" onclick="openSurah(${s.number})"><b>${s.number}. ${s.name}</b> (${s.englishName})</div>`).join('');
}
async function openSurah(n){
  app.innerHTML='ஏற்றுகிறது...';
  const r=await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,ta.tamil`);
  const [ar,ta]=(await r.json()).data;
  bar.innerHTML='<button onclick="surahs()">⬅ பின்</button><button onclick="app.classList.toggle(\'hide\')">தமிழ் ஆன்/ஆஃப்</button>';
  app.innerHTML=ar.ayahs.map((a,i)=>`<div class="ar">${a.text} ﴿${a.numberInSurah}﴾</div><div class="ta">${ta.ayahs[i].text}</div>`).join('');
}
function prayer(){
  bar.innerHTML='<button onclick="home()">⬅ பின்</button>';
  app.className='';
  app.innerHTML='<div class="item">இடம் எடுக்கிறது...</div>';
  navigator.geolocation.getCurrentPosition(async p=>{
    const r=await fetch(`https://api.aladhan.com/v1/timings?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&method=1`);
    autoT=(await r.json()).data.timings;
    showTimes();
  },()=>{app.innerHTML='<div class="item">இடம் அனுமதி கொடுக்கலை. பிரவுசர்ல Location அனுமதி கொடு.</div>';});
}
function showTimes(){
  const c=getCustom();
  app.innerHTML=Object.keys(names).map(k=>{
    const t=c[k]||autoT[k].slice(0,5);
    return `<div class="item"><b>${names[k]}</b> — ${to12(t)} ${c[k]?'✏️':''}</div>`;
  }).join('')+'<button onclick="editTimes()">✏️ நேரம் மாற்று</button>';
}
function editTimes(){
  const c=getCustom();
  app.innerHTML=Object.keys(names).map(k=>`<div class="item"><b>${names[k]}</b><br><input type="time" id="t_${k}" value="${c[k]||autoT[k].slice(0,5)}" style="font-size:20px;margin-top:6px"></div>`).join('')+'<button onclick="saveTimes()">💾 சேமி</button><button onclick="resetTimes()">↺ தானியங்கி</button>';
}
function saveTimes(){
  const c={};
  Object.keys(names).forEach(k=>{c[k]=document.getElementById('t_'+k).value;});
  localStorage.setItem('custom',JSON.stringify(c));
  showTimes();
}
function resetTimes(){
  localStorage.removeItem('custom');
  showTimes();
}
home();
</script>
</body>
</html>
