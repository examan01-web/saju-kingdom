
const ELEMENTS = ["목","화","토","금","수"];
const STEMS = [
  { sym:"갑", el:"목" }, { sym:"을", el:"목" },
  { sym:"병", el:"화" }, { sym:"정", el:"화" },
  { sym:"무", el:"토" }, { sym:"기", el:"토" },
  { sym:"경", el:"금" }, { sym:"신", el:"금" },
  { sym:"임", el:"수" }, { sym:"계", el:"수" }
];
const SHENG = { 목:"화", 화:"토", 토:"금", 금:"수", 수:"목" };
const KE = { 목:"토", 토:"수", 수:"화", 화:"금", 금:"목" };
const KE_BY = { 목:"금", 화:"수", 토:"목", 금:"화", 수:"토" };

const BUILDINGS = [
  { id:"bigeop", name:"비겁 · 병영", elOffset:0, cost:20, desc:"인력 +3, 오행 편중 ↑" },
  { id:"siksang", name:"식상 · 공방", elOffset:1, cost:22, desc:"건설 시 기술 +2, 매 턴 부 +5 및 기술 생산" },
  { id:"jaeseong", name:"재성 · 시전", elOffset:2, cost:24, desc:"매 턴 부 +12, 균형 유지 필요" },
  { id:"gwanseong", name:"관성 · 관아", elOffset:3, cost:24, desc:"매 턴 명예 +11, 위기 방어 +2" },
  { id:"inseong", name:"인성 · 서원", elOffset:4, cost:22, desc:"매 턴 건강 +9, 위기 방어 +3" }
];

let MAX_TURNS = 12;
const BRANCHES = '자 축 인 묘 진 사 오 미 신 유 술 해'.split(' ');
const BE = '수 토 목 목 토 화 화 토 금 금 토 수'.split(' ');
let profile = null;
function mod(n,m){return ((n%m)+m)%m;}
function dayPillar(y,m,d){return mod(Math.floor(Date.UTC(y,m-1,d)/86400000)+17,60);}
function solarLongitude(t){const D=t/86400000-10957.5;const g=(357.529+0.98560028*D)*Math.PI/180;return mod(280.459+0.98564736*D+1.915*Math.sin(g)+0.020*Math.sin(2*g),360);}
function pillars(y,m,d,h,min){const t=Date.UTC(y,m-1,d,h-9,min);const lon=solarLongitude(t);const month= Math.floor(mod(lon-315,360)/30);const sy=m<=2 && lon>=270 && lon<315?y-1:y;const ys=mod(sy-4,10), yb=mod(sy-4,12);const dp=dayPillar(y,m,d);const hb=Math.floor((h+1)/2)%12;return [[ys,yb],[mod(ys*2+2+month,10),mod(month+2,12)],[dp%10,dp%12],[mod((dp%10)*2+hb,10),hb]];}
function applyProfile(){const v=document.getElementById('birth').value, tm=document.getElementById('birthtime').value; if(!v||!tm)return;const [y,m,d]=v.split('-').map(Number),[h,mi]=tm.split(':').map(Number);if(y<1900||y>2099)return alert('1900~2099년을 입력하세요.');const ps=pillars(y,m,d,h,mi);const base=Object.fromEntries(ELEMENTS.map(e=>[e,0]));ps.forEach(([a,b])=>{base[STEMS[a].el]++;base[BE[b]]++;});profile={ps,base,year:Number(document.getElementById('playyear').value)||2027};sel.value=STEMS[ps[2][0]].sym;initGame(sel.value);}
function profileView(){const el=document.getElementById('profileview');if(!profile){el.textContent='자유 모드: 일간만 선택하여 플레이합니다.';return;}const names=['년주','월주','일주','시주'];const day=state.dayStem.el;const support=profile.base[day]+profile.base[ELEMENTS[mod(ELEMENTS.indexOf(day)-1,5)]];el.innerHTML=profile.ps.map(([a,b],i)=>`<div class="stat"><small>${names[i]}</small><b style="display:block;font-size:23px">${STEMS[a].sym}${BRANCHES[b]}</b>${STEMS[a].el} / ${BE[b]}</div>`).join('')+`<div class="meta" style="grid-column:1/-1">원국 오행: ${ELEMENTS.map(e=>e+' '+profile.base[e]).join(' · ')} | 게임용 세력: ${support>=5?'신강형':support<=3?'신약형':'중간형'} | ${profile.year}년 시작 · ${MAX_TURNS/12}년 시나리오</div>`;}

let state = null; let selected = "jaeseong";
const positions={jaeseong:[20,49],gwanseong:[50,65],inseong:[81,45],bigeop:[79,86],siksang:[20,86]};
const colors={목:'#82bc75',화:'#e77863',토:'#d9b66a',금:'#d9dce1',수:'#76b9df'};
function choose(id){selected=id;render();}
function renderMap(){
 document.getElementById('mapspots').innerHTML=BUILDINGS.map(b=>{const [x,y]=positions[b.id];const el=elFromOffset(state.dayStem.el,b.elOffset);return `<button data-level="${state.levels[b.id]}" class="spot ${selected===b.id?'selected':''}" style="left:${x}%;top:${y}%;border-color:${colors[el]}" onclick="choose('${b.id}')">${b.name.split(' · ')[1]} · ${el} Lv.${state.levels[b.id]} ${"★".repeat(state.levels[b.id])}</button>`}).join('');
 const b=BUILDINGS.find(b=>b.id===selected), lv=state.levels[b.id], cost=b.cost+lv*8;
 document.getElementById('district').innerHTML=`<div class="row" style="justify-content:space-between"><div><b>${b.name} · Lv.${lv}</b><div class="meta">${b.desc} | 오행 ${elFromOffset(state.dayStem.el,b.elOffset)}</div></div><button onclick="build('${b.id}')" ${state.over||state.buildLeft<=0||state.wealth<cost||lv>=5?'disabled':''}>시설 건설 · ${cost}부</button></div>`;
}


function elFromOffset(dayEl, offset) {
  return ELEMENTS[(ELEMENTS.indexOf(dayEl) + offset) % 5];
}

function makeLuck(turn) {
  if(profile){const p=pillars(profile.year,turn,15,12,0);const [a,b]=p[1], [ya,yb]=p[0];return {label:`${STEMS[ya].sym}${BRANCHES[yb]}년 · ${STEMS[a].sym}${BRANCHES[b]}월`,el:STEMS[a].el,subEl:BE[b]};}
  const gan = STEMS[(turn * 3 + 1) % STEMS.length];
  const jiEl = ELEMENTS[(turn * 2) % ELEMENTS.length];
  return { label: `${gan.sym}${jiEl === "목" ? "인" : jiEl === "화" ? "오" : jiEl === "토" ? "진" : jiEl === "금" ? "유" : "해"}(${gan.el}/${jiEl})`, el: gan.el, subEl: jiEl };
}

function addLog(html) {
  const el = document.getElementById("log");
  el.insertAdjacentHTML("afterbegin", `<div>${html}</div>`); while(el.children.length>180) el.lastElementChild.remove();
}

function initGame(daySym = "경") {
  const dayStem = STEMS.find(s => s.sym === daySym) || STEMS[6];
  const levels = {};
  BUILDINGS.forEach(b => levels[b.id] = 0);
  levels.inseong = 1;
  state = {
    turn: 1,
    dayStem,
    wealth: profile ? 40+profile.base[elFromOffset(dayStem.el,2)]*5 : 45,
    fame: profile ? 25+profile.base[elFromOffset(dayStem.el,3)]*5 : 30,
    health: profile ? 55+profile.base[elFromOffset(dayStem.el,4)]*5 : 65,
    labor: 4,
    tech: 2,
    buildLeft: 2,
    levels,
    over: false
  };
  document.getElementById("log").innerHTML = "";
  addLog(`<span class="ok">[건국]</span> 일간 <b>${dayStem.sym}(${dayStem.el})</b> 사주국이 출범했습니다. 다음 턴 예고를 보고 건물을 배치하세요.`);
  render();
}

function getElementCounts() {
  const counts = { 목:1, 화:1, 토:1, 금:1, 수:1 };
  if(profile){for(const e of ELEMENTS) counts[e]=profile.base[e];}else counts[state.dayStem.el] += 2;
  for (const b of BUILDINGS) {
    const el = elFromOffset(state.dayStem.el, b.elOffset);
    counts[el] += state.levels[b.id] * 2;
  }
  return counts;
}

function calcBalanceScore(counts) {
  const vals = Object.values(counts);
  const avg = vals.reduce((a,b)=>a+b,0) / 5;
  const spread = vals.reduce((a,b)=>a+Math.abs(b-avg),0) / 5;
  return Math.max(0, Math.min(100, Math.round(100 - spread * 14)));
}

function build(id) {
  if (state.over || state.buildLeft <= 0) return;
  const b = BUILDINGS.find(x => x.id === id);
  if (!b) return;
  const cost = b.cost + state.levels[id] * 8;
  if (state.wealth < cost || state.levels[id]>=5) return;
  state.wealth -= cost;
  state.levels[id] += 1;
  state.buildLeft -= 1;
  if (id === "bigeop") state.labor += 3;
  if (id === "siksang") state.tech += 2;
  addLog(`<b>[건설]</b> ${b.name} Lv.${state.levels[id]} 완공 (-${cost} 부)`);
  render();
}

function balanceAction() {
  if (state.over || state.wealth < 25 || state.buildLeft<=0) return;
  state.wealth -= 25;
  state.health = Math.min(130, state.health + 12);
  const counts = getElementCounts();
  const weakestEl = ELEMENTS.filter(e=>BUILDINGS.some(b=>elFromOffset(state.dayStem.el,b.elOffset)===e && state.levels[b.id]<5)).sort((a,b)=>counts[a]-counts[b])[0];
  const targetB = BUILDINGS.find(b => elFromOffset(state.dayStem.el, b.elOffset) === weakestEl && state.levels[b.id]<5);
  if (targetB) {
    state.levels[targetB.id] += 1; state.buildLeft--;
    if(targetB.id === "bigeop") state.labor += 3;
    if(targetB.id === "siksang") state.tech += 2;
    addLog(`<span class="ok">[조후·억부 정화]</span> 부족한 <b>${weakestEl}</b> 기운 보강 (${targetB.name} Lv.${state.levels[targetB.id]})`);
  }
  render();
}

function endTurn() {
  if (state.over) return;
  const luck = makeLuck(state.turn);
  const counts = getElementCounts();
  const balance = calcBalanceScore(counts);

  // 기본 생산
  const wGain = 10 + state.levels.jaeseong * 12 + state.levels.siksang * 5 + state.tech * 2;
  const fGain = 5 + state.levels.gwanseong * 11 + Math.floor(state.labor * 0.6);
  const hGain = 4 + state.levels.inseong * 9 - Math.max(0, state.levels.bigeop - state.levels.inseong) * 2;

  state.wealth += wGain;
  state.fame += fGain;
  state.health += hGain;

  applySynergy(luck);
  // 세운·월운 상호작용 및 흉살 판정
  const maxEl = ELEMENTS.slice().sort((a,b)=>counts[b]-counts[a])[0];
  const overSkew = counts[maxEl] >= 8;
  const clashLuck = KE[luck.el] === state.dayStem.el || counts[luck.el] >= 8;
  if(SHENG[luck.el]===state.dayStem.el){state.health+=5;addLog("[상생] 일간 지원 · 건강 +5");}
  if(SHENG[state.dayStem.el]===luck.el){state.wealth+=5;addLog("[식상 활성] 생산 보너스 · 부 +5");}

  if (overSkew || clashLuck || balance < 45) {
    const dmg = (overSkew ? 10 : 0) + (clashLuck ? 12 : 0) + (balance < 45 ? 8 : 0);
    const shield = state.levels.inseong * 3 + state.levels.gwanseong * 2;
    const netDmg = Math.max(4, dmg - shield);
    state.health -= netDmg;
    state.wealth = Math.max(0, state.wealth - Math.floor(netDmg * 0.6));
    const reason = overSkew ? `${maxEl} 과다` : clashLuck ? `${luck.label} 충돌` : "오행 불균형";
    addLog(`<span class="bad">[흉살·${reason}]</span> 건강 -${netDmg}, 부 -${Math.floor(netDmg*0.6)} (인성·관성 방어 -${shield})`);
  } else {
    state.fame += 6;
    addLog(`<span class="ok">[순풍·${luck.label}]</span> 생산 +${wGain}부 / +${fGain}명예 / +${hGain}건강`);
  }

  state.health = Math.max(0, Math.min(130, state.health));
  if (state.health <= 0) {
    state.over = true;
    addLog(`<span class="bad"><b>[패배]</b> 건강이 0이 되어 사주국이 쇠락했습니다.</span>`);
  } else if (state.turn >= MAX_TURNS) {
    state.over = true;
    const win = state.wealth >= 120 && state.fame >= 100 && state.health >= 100;
    addLog(`<b class="${win ? "ok" : "warn-t"}">[결산]</b> 부 ${state.wealth} / 명예 ${state.fame} / 건강 ${state.health} → ${win ? "문명 달성 승리!" : "목표 미달"}`);
  } else {
    state.turn += 1;
    state.buildLeft = 2;
  }
  render();
}

function render() {
  profileView();
  renderMap();
  renderWorld();
  renderV4();
  const counts = getElementCounts();
  const balance = calcBalanceScore(counts);
  const curLuck = makeLuck(state.turn);
  const nextLuck = makeLuck(Math.min(MAX_TURNS, state.turn + 1));

  document.getElementById("wealthVal").textContent = state.wealth;
  document.getElementById("fameVal").textContent = state.fame;
  document.getElementById("healthVal").textContent = state.health;
  document.getElementById("wealthBar").style.width = Math.min(100, state.wealth / 1.2) + "%";
  document.getElementById("fameBar").style.width = Math.min(100, state.fame) + "%";
  document.getElementById("healthBar").style.width = Math.min(100, state.health) + "%";

  document.getElementById("turnTxt").textContent = `${state.turn} / ${MAX_TURNS}`;
  document.getElementById("buildLeft").textContent = state.buildLeft;
  document.getElementById("laborTxt").textContent = state.labor;
  document.getElementById("techTxt").textContent = state.tech;
  document.getElementById("balanceTxt").textContent = `${balance}%`;

  document.getElementById("curLuck").textContent = curLuck.label;
  document.getElementById("nextLuck").textContent = state.turn < MAX_TURNS ? nextLuck.label : "마지막 턴";

  document.getElementById("endTurnBtn").disabled = state.over;
  document.getElementById("balanceBtn").disabled = state.over || state.wealth < 25 || state.buildLeft<=0 || Object.values(state.levels).every(v=>v>=5);

  const elBars = document.getElementById("elBars");
  elBars.innerHTML = ELEMENTS.map(el => `
    <div class="el-box">
      <div style="font-weight:700;">${el}</div>
      <div style="font-size:17px;margin-top:2px;color:${counts[el]>=8?"#f87171":"#e2e8f0"}">${counts[el]}</div>
    </div>
  `).join("");

  const bWrap = document.getElementById("buildings");
  bWrap.innerHTML = "";
  for (const b of BUILDINGS) {
    const lv = state.levels[b.id];
    const cost = b.cost + lv * 8;
    const el = elFromOffset(state.dayStem.el, b.elOffset);
    const card = document.createElement("div");
    card.className = "bldg";
    card.innerHTML = `
      <div class="bldg-head"><span>${b.name}</span><span class="pill">${el} · Lv.${lv}</span></div>
      <div class="meta">${b.desc}</div>
      <button ${state.over || state.buildLeft <= 0 || state.wealth < cost || lv>=5 ? "disabled" : ""}>건설 (${cost}부)</button>
    `;
    card.querySelector("button").onclick = () => build(b.id);
    bWrap.appendChild(card);
  }
  saveGame();
}

const sel = document.getElementById("dayStemSelect");
STEMS.forEach(s => {
  const opt = document.createElement("option");
  opt.value = s.sym;
  opt.textContent = `${s.sym}(${s.el})`;
  if (s.sym === "경") opt.selected = true;
  sel.appendChild(opt);
});
sel.onchange = () => {profile=null;initGame(sel.value);};
document.getElementById("applyprofile").onclick=applyProfile;
document.getElementById("endTurnBtn").onclick = endTurn;
document.getElementById("balanceBtn").onclick = balanceAction;
document.getElementById("resetBtn").onclick = () => initGame(sel.value);


function renderWorld(){const season=Math.floor(((state.turn-1)%12)/3);const names=['겨울·봄','봄·여름','여름·가을','가을·겨울'];document.getElementById('season').style.background=['#b7d8ff25','#b9ff6a15','#ffc24718','#c0dcff30'][season];document.querySelector('.maptitle').textContent='四柱國 · '+names[season]+' · '+((state.turn-1)%12+1)+'월';const total=Object.values(state.levels).reduce((a,b)=>a+b,0);const rank=Math.min(5,1+Math.floor(total/6));document.getElementById('palace').innerHTML=`<b class="growth">왕궁 Lv.${rank} · ${['','마을','도시','왕국','제국','천하'][rank]}</b> · 시설 성장 ${total}/50`;document.getElementById('residents').innerHTML=Array.from({length:Math.min(12,3+total)},(_,i)=>`<span class="resident" style="left:${30+(i*13)%42}%;top:${35+(i*17)%48}%;animation-delay:-${i}s">${i%3===0?'🚶':'👤'}</span>`).join('');}
function saveGame(){try{localStorage.setItem('saju-kingdom-v3',JSON.stringify({state,profile,selected,log:document.getElementById('log').innerHTML}));document.getElementById('saveStatus').textContent='자동 저장 완료';}catch(e){document.getElementById('saveStatus').textContent='저장 불가';}}
function restore(){try{const raw=localStorage.getItem('saju-kingdom-v3');if(!raw)return false;const v=JSON.parse(raw);if(!v.state||!v.state.levels||!v.state.dayStem)return false;state=v.state;profile=v.profile;selected=v.selected||'jaeseong';sel.value=state.dayStem.sym;document.getElementById('log').innerHTML=v.log||'';render();return true;}catch(e){return false;}}
const HIDDEN=[[9],[5,9,7],[0,2,4],[1],[4,1,9],[2,4,6],[3,5],[5,3,1],[6,8,4],[7],[4,7,3],[8,0]];
function tenGod(a,b){const off=mod(Math.floor(b/2)-Math.floor(a/2),5);return [['비견','겁재'],['식신','상관'],['편재','정재'],['편관','정관'],['편인','정인']][off][(a%2===b%2)?0:1];}
function applySynergy(luck){const l=state.levels; if(l.siksang&&l.jaeseong){const n=Math.min(l.siksang,l.jaeseong)*4;state.wealth+=n;addLog('[식상생재] 공방과 시전 협력 · 부 +'+n);}if(l.gwanseong&&l.inseong){const n=Math.min(l.gwanseong,l.inseong)*3;state.health+=n;addLog('[관인상생] 관아와 서원 협력 · 건강 +'+n);}if(l.siksang>l.gwanseong+2&&l.gwanseong){state.fame=Math.max(0,state.fame-6);addLog('[식상·관성 갈등] 명예 -6');}if(l.bigeop>l.jaeseong+2){state.wealth=Math.max(0,state.wealth-8);addLog('[비겁 과다] 경쟁 비용 · 부 -8');}}
function buildingArt(lv,c){if(!lv)return '<svg viewBox="0 0 100 75"><ellipse cx="50" cy="58" rx="35" ry="10" fill="#c8a76a" stroke="#62482d" stroke-dasharray="4 3"/></svg>';let out='<svg viewBox="0 0 100 75"><ellipse cx="50" cy="66" rx="42" ry="7" fill="#0005"/>';for(let i=0;i<lv;i++){const x=50+(i%2?1:-1)*Math.ceil(i/2)*14,y=54-Math.floor(i/2)*13;out+=`<g><path d="M${x-15} ${y}h30v15h-30z" fill="#d9b77e" stroke="#563a24"/><path d="M${x-22} ${y+1} Q${x-9} ${y-7} ${x} ${y-17} Q${x+9} ${y-7} ${x+22} ${y+1}Z" fill="${c}" stroke="#382d22" stroke-width="2"/><path d="M${x-3} ${y+5}h6v10h-6z" fill="#65452e"/></g>`;}return out+'</svg>';}
function renderV4(){document.getElementById('structures').innerHTML=BUILDINGS.map(b=>{const [x,y]=positions[b.id],lv=state.levels[b.id];return `<div class="structure" style="left:${x}%;top:${y-8}%">${buildingArt(lv,colors[elFromOffset(state.dayStem.el,b.elOffset)])}</div>`;}).join('');const month=(state.turn-1)%12+1;document.getElementById('weather').innerHTML=Array.from({length:18},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:-${i*.7}s">${[12,1,2].includes(month)?'❄':month>=9?'🍂':month<=5?'✿':'·'}</i>`).join('');const counts=getElementCounts();const weak=ELEMENTS.slice().sort((a,b)=>counts[a]-counts[b])[0];const target=BUILDINGS.find(b=>elFromOffset(state.dayStem.el,b.elOffset)===weak);let detail='';if(profile){const a=profile.ps[2][0];detail='<br>지장간: '+profile.ps.map(([s,b])=>BRANCHES[b]+'('+HIDDEN[b].map(h=>STEMS[h].sym+'·'+tenGod(a,h)).join(', ')+')').join(' / ');}document.getElementById('strategy').innerHTML='<b>책사 · 오행 전략</b><br>균형 보강 후보: '+weak+' · '+target.name+'<br>식상생재: 공방+시전 / 관인상생: 관아+서원'+detail+'<br><small>게임용 균형 조언이며 정밀 용신 판정은 아닙니다.</small>';}

