// App logic: builds the Pokédex from data.js, renders the page and saves progress.
import { TY, RAW, DEX, SPR, FN, CATCH, NOTE, EGG, HOW, EVO, ONLY, ENOTE, LEG, GUEST, SPEC } from './data.js';

const MON=RAW.split(',').map((s,i)=>{const [n,t]=s.split(' ');return {i,n,t:t.split('/'),ways:[],dex:DEX[i]}});
const BY={};MON.forEach(m=>BY[m.n]=m);

CATCH.forEach(([f,a,list])=>list.split(' ').forEach(tok=>{const [n,fl='']=tok.split(':');BY[n].ways.push({k:'catch',f:[f],a,fl})}));

const eggF={};for(const f in EGG)EGG[f].split(' ').forEach(n=>(eggF[n]=eggF[n]||[]).push(f));
for(const n in eggF)BY[n].ways.push({k:'hatch',f:eggF[n]});

const FROM={},KIDS={};
EVO.split(',').forEach(s=>{const [a,b]=s.split('<');const [p,h]=b.split(' ');FROM[a]={p,h};(KIDS[p]=KIDS[p]||[]).push(a)});

for(const n in SPEC)BY[n].ways.push({k:'special',f:SPEC[n][0],a:SPEC[n][1],t:SPEC[n][2]});
for(const n in FROM)BY[n].ways.push({k:'evolve',p:FROM[n].p,h:FROM[n].h});

const fieldsOf=(n,seen={})=>{if(seen[n])return[];seen[n]=1;const s=new Set();for(const w of BY[n].ways){if(w.k==='evolve')fieldsOf(w.p,seen).forEach(f=>s.add(f));else w.f.forEach(f=>s.add(f))}let r=[...s];if(ONLY[n])r=r.filter(f=>ONLY[n].includes(f));return r.sort()};
MON.forEach(m=>{m.fields=fieldsOf(m.n);m.kinds=[...new Set(m.ways.map(w=>w.k))];m.areas=[...new Set(m.ways.filter(w=>w.k==='catch').map(w=>w.a))]});

const KEY='pinballRS.caught.v1';
let caught=new Set();
try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(v))v.forEach(i=>{if(MON[i])caught.add(i)})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...caught]))}catch(e){}};

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=m=>m.i<201?'#'+String(m.i+1).padStart(3,'0'):'Bonus';
const chips=m=>m.t.map(t=>`<span class="ty" style="background:${TY[t][1]}">${TY[t][0]}</span>`).join('');
const fk=m=>'f'+m.fields.join('');
const FBL={fR:'Ruby only',fS:'Sapphire only',fRS:'Both fields'};
const fbadge=m=>`<span class="fb ${fk(m)}">${m.fields.map(f=>`<svg><use href="#g${f}"/></svg>`).join('')}${FBL[fk(m)]}</span>`;
const pic=m=>`<img src="${SPR}versions/generation-iii/emerald/${m.dex}.png" alt="" loading="lazy" data-alt="${SPR}${m.dex}.png"><span class="ph" style="--tc:${TY[m.t[0]][1]}">${m.n[0]}</span>`;
const AIC={'Petalburg Forest':'aForest','Chimney Mountain':'aVolc','Plains':'aPlains','Lilycove':'aHarbor','Safari Zone':'aSafari','Granite Cave':'aCave','Lake':'aLake','Desert':'aDesert','Beach':'aBeach','Ruins':'aRuins'};
const MIC={catch:'mCatch',hatch:'mEgg',evolve:'mEvo',special:'mSpec'};
const ico=id=>`<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
const short=m=>{const w=m.ways.find(w=>w.k==='catch')||m.ways.find(w=>w.k==='hatch')||m.ways.find(w=>w.k==='evolve')||m.ways[0];
  if(w.k==='catch'){const n=m.areas.length;return ico(AIC[m.areas[0]])+'<span>'+esc(m.areas[0])+(n>1?' +'+(n-1):'')+'</span>'}
  if(w.k==='hatch')return ico('mEgg')+'<span>Hatch from an egg</span>';
  if(w.k==='evolve')return ico('mEvo')+'<span>Evolve '+esc(w.p)+'</span>';
  return ico(w.a==='Ruins slot machine'?'aRuins':'mSpec')+'<span>'+esc(w.a)+'</span>'};
const places=(n,only)=>{const r=[];BY[n].ways.filter(w=>w.k!=='evolve').map(w=>({ic:w.k==='catch'?AIC[w.a]:w.k==='hatch'?'mEgg':(w.a==='Ruins slot machine'?'aRuins':'mSpec'),label:w.k==='catch'?w.a:w.k==='hatch'?'Egg Mode':w.a,f:only?w.f.filter(f=>only.includes(f)):w.f,area:w.k==='catch'?w.a:''})).filter(x=>x.f.length).forEach(x=>{const o=r.find(y=>y.label===x.label);if(o)o.f=[...new Set([...o.f,...x.f])].sort();else r.push(x)});return r};
const starts=m=>{const out=[];let p=FROM[m.n]&&FROM[m.n].p;while(p){const pl=places(p,m.fields);if(pl.length)out.push({n:p,pl});p=FROM[p]&&FROM[p].p}return out};
MON.forEach(m=>m.starts=starts(m));
const gem=fs=>fs.map(f=>`<svg class="gm" aria-label="${FN[f]}"><use href="#g${f}"/></svg>`).join('');
const fromLine=m=>{const s=m.starts[0];if(!s)return '';const ics=[...new Set(s.pl.map(x=>x.ic))].slice(0,3);const p0=s.pl[0];
  return `<div class="from" title="${esc(s.pl.map(x=>x.label).join(', '))}">${ics.map(ico).join('')}<span>Start: <b>${esc(s.n)}</b>${p0.area?' in '+esc(p0.area)+(s.pl.length>1?' +'+(s.pl.length-1):''):p0.label==='Egg Mode'?' from an egg':''}</span></div>`};
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

const st={q:'',status:'all',field:'',method:'',area:''};
const AREAS=[...new Set(CATCH.map(c=>c[1]))];
const inArea=(m,a,f)=>m.ways.some(w=>w.k==='catch'&&w.a===a&&(!f||w.f[0]===f))||m.starts.some(s=>s.pl.some(x=>x.area===a&&(!f||x.f.includes(f))));
const MCH=[['','Any method',''],['catch',"Catch 'Em",'mCatch'],['hatch','Egg Mode','mEgg'],['evolve','Evo Mode','mEvo'],['special','Special','mSpec']];
const renderChips=()=>{
  const fieldAreas=AREAS.filter(a=>!st.field||CATCH.some(c=>c[1]===a&&c[0]===st.field));
  if(st.area&&!fieldAreas.includes(st.area))st.area='';
  $('crMethod').innerHTML='<span>Method</span>'+MCH.map(([v,l,ic])=>`<button class="chip${ic?'':' plain'}" data-v="${v}" aria-pressed="${st.method===v}">${ic?ico(ic):''}${l}</button>`).join('');
  $('crArea').innerHTML='<span>Area</span>'+`<button class="chip plain" data-v="" aria-pressed="${!st.area}">All areas</button>`+fieldAreas.map(a=>`<button class="chip" data-v="${esc(a)}" aria-pressed="${st.area===a}">${ico(AIC[a])}${esc(a)}</button>`).join('');
};

const match=m=>{
  if(st.status==='missing'&&caught.has(m.i))return false;
  if(st.status==='caught'&&!caught.has(m.i))return false;
  if(st.field&&!m.fields.includes(st.field))return false;
  if(st.method&&!m.kinds.includes(st.method))return false;
  if(st.area&&!inArea(m,st.area,st.field))return false;
  if(st.q){const q=st.q.toLowerCase();if(!(m.n.toLowerCase().includes(q)||m.t.some(t=>TY[t][0].toLowerCase().includes(q))))return false}
  return true};

const renderGrid=()=>{
  const list=MON.filter(match);
  $('count').textContent=list.length+' shown';
  $('grid').innerHTML=list.length?list.map(m=>`<div class="card ${fk(m)}${caught.has(m.i)?' got':''}" data-i="${m.i}">
    <button class="chk" data-i="${m.i}" aria-pressed="${caught.has(m.i)}" aria-label="Mark ${m.n} as caught">${CHECK}</button>
    <span class="num">${num(m)}</span>
    <div class="pic">${pic(m)}</div>
    <button class="open" data-i="${m.i}">${m.n}</button>
    <div class="types">${chips(m)}</div>
    ${fbadge(m)}
    <div class="how">${short(m)}</div>${m.ways.some(w=>w.k!=='evolve')?'':fromLine(m)}</div>`).join(''):'<p class="empty">No Pokémon match these filters.</p>';
};

const renderTop=()=>{
  const c=caught.size,pct=Math.round(c/205*1000)/10;
  $('scoreN').innerHTML=`${c}<small>/205</small>`;
  $('scoreL').textContent=pct+'% complete';
  $('barFill').style.width=(c/205*100)+'%';
  $('bar').setAttribute('aria-valuenow',c);
  const K=[['catch',"Catch 'Em"],['hatch','Egg Mode'],['evolve','Evo Mode'],['special','Special']];
  $('stats').innerHTML=K.map(([k,l])=>{const all=MON.filter(m=>m.kinds.includes(k));const g=all.filter(m=>caught.has(m.i)).length;return `<div class="stat">${ico(MIC[k])}<b>${g}/${all.length}</b><span>${l}</span></div>`}).join('');
  $('fields').innerHTML=['R','S'].map(f=>{
    const rows=CATCH.filter(c=>c[0]===f).map(c=>{const names=c[2].split(' ').map(t=>t.split(':')[0]);return {a:c[1],miss:names.filter(n=>!caught.has(BY[n].i)).length}});
    const eggMiss=EGG[f].split(' ').filter(n=>!caught.has(BY[n].i)).length;
    rows.push({a:'Egg Mode',miss:eggMiss,egg:1});
    const max=Math.max(1,...rows.map(r=>r.miss));
    return `<div class="fld" style="--c:var(--${f==='R'?'ruby':'sap'})"><h3><svg><use href="#g${f}"/></svg>${FN[f]}</h3>${rows.map(r=>`<button class="row${r.miss?'':' done'}" data-f="${f}" data-a="${esc(r.a)}" ${r.egg?'data-egg="1"':''}><span class="nm">${ico(r.egg?'mEgg':AIC[r.a])}${esc(r.a)}</span><span class="t"><i style="width:${r.miss/max*100}%"></i></span><b>${r.miss||'✓'}</b></button>`).join('')}</div>`}).join('');
  const code=btoa(JSON.stringify([...caught].sort((a,b)=>a-b)));
  $('code').value=code;
};
const render=()=>{renderTop();renderChips();renderGrid()};

const toggle=i=>{caught.has(i)?caught.delete(i):caught.add(i);save();render();if($('dlg').open)openDlg(i)};

const famOf=n=>{let r=n;while(FROM[r])r=FROM[r].p;const out=[];const walk=(x,d)=>{out.push([x,d]);(KIDS[x]||[]).forEach(k=>walk(k,d+1))};walk(r,0);return out};
const openDlg=i=>{
  const m=MON[i];$('dNum').textContent=num(m);
  $('dPic').className='pic';$('dPic').innerHTML=pic(m);$('dField').innerHTML=fbadge(m);
  $('dName').textContent=m.n;$('dTypes').innerHTML=chips(m);
  const li=(c,icons,body)=>`<li style="--c:${c}"><span class="ib">${icons}</span><div>${body}</div></li>`;
  $('dWays').innerHTML=m.ways.map(w=>{
    if(w.k==='catch')return li(`var(--${w.f[0]==='R'?'ruby':'sap'})`,ico(AIC[w.a])+ico('mCatch'),`<b>${esc(w.a)} · ${FN[w.f[0]]}</b><small>Catch 'Em Mode. ${NOTE[w.fl]}${w.a==='Ruins'?'. Reach the Ruins by traveling through six areas.':'.'}</small>`);
    if(w.k==='hatch')return li('var(--lite)',ico('mEgg'),`<b>Egg Mode · ${w.f.map(f=>FN[f]).join(' & ')}</b><small>${m.n==='Pichu'?"A rare egg: about 1 in 50 once you've caught or evolved 5 Pokémon this game.":(w.f.length===1?'Only hatches on the '+FN[w.f[0]]+'.':'Hatches on either field.')}</small>`);
    if(w.k==='evolve'){const p=BY[w.p];const src=m.starts.map(s=>s.pl.map(x=>`<span class="tag">${ico(x.ic)}<span>${esc(s.n)} · ${esc(x.label)}</span>${gem(x.f)}</span>`).join('')).join('');
      return li('#7a5cff',ico('mEvo')+(m.starts[0]?ico(m.starts[0].pl[0].ic):''),`<b>Evo Mode · evolve ${w.p} (${HOW[w.h]})</b><small>Get ${w.p} during a game, then evolve it in that same game${p.fields.length?', on the '+(ONLY[m.n]||p.fields).map(f=>FN[f]).join(' or '):''}.${ENOTE[m.n]?' '+ENOTE[m.n]:''}${caught.has(p.i)?'':' You haven\'t ticked off '+w.p+' yet.'}</small>${src?'<div class="srcl">Where to start the chain</div><div class="srcs">'+src+'</div>':''}`)}
    return li('#ffc83d',w.a==='Ruins slot machine'?ico('aRuins')+ico('mSpec'):ico('mSpec'),`<b>${esc(w.a)} · ${w.f.map(f=>FN[f]).join(' & ')}</b><small>${esc(w.t)}</small>`)}).join('');
  const fam=famOf(m.n);
  $('dFamWrap').hidden=fam.length<2;
  const stages=[];fam.forEach(([n,d])=>(stages[d]=stages[d]||[]).push(n));
  $('dFam').innerHTML=stages.map(s=>s.map(n=>`<button data-i="${BY[n].i}" class="${caught.has(BY[n].i)?'got':''}${n===m.n?' me':''}">${n}</button>`).join('<i>or</i>')).join('<i>›</i>');
  const g=caught.has(i);const b=$('dToggle');b.textContent=g?'Caught ✓  Tap to unmark':'Mark as caught';b.className='big'+(g?' got':'');b.dataset.i=i;
  if(!$('dlg').open){try{$('dlg').showModal()}catch(e){$('dlg').setAttribute('open','')}}
};

$('grid').addEventListener('click',e=>{const c=e.target.closest('.chk');if(c){toggle(+c.dataset.i);return}const o=e.target.closest('.open');if(o)openDlg(+o.dataset.i)});
$('dToggle').addEventListener('click',e=>toggle(+e.currentTarget.dataset.i));
$('dFam').addEventListener('click',e=>{const b=e.target.closest('button');if(b)openDlg(+b.dataset.i)});
$('dClose').addEventListener('click',()=>$('dlg').close());
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});

$('q').addEventListener('input',e=>{st.q=e.target.value.trim();renderGrid()});
$('segStatus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.status=b.dataset.v;[...$('segStatus').children].forEach(x=>x.setAttribute('aria-pressed',x===b));renderGrid()});
const setField=v=>{st.field=v;[...$('segField').children].forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v))};
$('segField').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setField(b.dataset.v);renderChips();renderGrid()});
document.addEventListener('error',e=>{const im=e.target;if(im.tagName!=='IMG'||!im.closest('.pic'))return;
  if(im.dataset.alt){im.src=im.dataset.alt;im.dataset.alt=''}else im.closest('.pic').classList.add('noimg')},true);
$('crMethod').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;st.method=b.dataset.v;renderChips();renderGrid()});
$('crArea').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;st.area=st.area===b.dataset.v?'':b.dataset.v;renderChips();renderGrid()});
$('fields').addEventListener('click',e=>{const r=e.target.closest('.row');if(!r)return;
  setField(r.dataset.f);st.status='missing';[...$('segStatus').children].forEach(x=>x.setAttribute('aria-pressed',x.dataset.v==='missing'));
  if(r.dataset.egg){st.area='';st.method='hatch'}else{st.area=r.dataset.a;st.method=''}
  renderChips();renderGrid();$('grid').scrollIntoView({behavior:'smooth',block:'start'})});

$('copy').addEventListener('click',async()=>{const t=$('code');try{await navigator.clipboard.writeText(t.value);$('msg1').textContent='Copied.'}catch(e){t.select();$('msg1').textContent='Selected. Press Ctrl+C or Cmd+C to copy.'}});
let armed=0;
$('reset').addEventListener('click',e=>{if(!armed){armed=1;e.currentTarget.textContent='Tap again to erase everything';setTimeout(()=>{armed=0;$('reset').textContent='Reset all'},4000);return}
  armed=0;$('reset').textContent='Reset all';const backup=$('code').value;caught.clear();save();render();$('msg1').textContent='Progress cleared. Your old code was kept in the restore box in case you want it back.';$('paste').value=backup});
$('restore').addEventListener('click',()=>{try{const v=JSON.parse(atob($('paste').value.trim()));if(!Array.isArray(v))throw 0;caught=new Set(v.filter(i=>Number.isInteger(i)&&MON[i]));save();render();$('msg2').textContent='Restored '+caught.size+' Pokémon.'}catch(e){$('msg2').textContent="That code doesn't look right. Copy it again and paste the whole thing."}});

const WHERE={};CATCH.forEach(([f,a])=>(WHERE[a]=WHERE[a]||[]).push(f));
$('areaKey').innerHTML=AREAS.map(a=>`<div>${ico(AIC[a])}<span>${esc(a)}<small>${WHERE[a].length>1?'Both fields':(WHERE[a][0]==='R'?'Ruby':'Sapphire')+' only'}</small></span></div>`).join('');
render();
