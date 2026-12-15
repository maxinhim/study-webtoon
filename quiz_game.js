// ---------- 게임 (웹툰 컷 스타일) ----------
const CAST = Array(5).fill({mentor:'한서연', role:'신학 고수 선배'});
const LINES = {
  ask:['금성아, 이건 알지?','자, 다음 문제!','집중해, 시험에 나온다?','이거 틀리면 혼난다~','오케이, 이것도 풀어 봐.'],
  good:['오~ 정독했네!','완벽해!','역시 은금성!','그렇지! 바로 그거야.'],
  bad:['금성아… 다시 읽고 와.','어허, 땡!','이거 만화에 나왔잖아!','졸면서 읽었구나?'],
  heroGood:['후훗, 이 정도쯤이야','정독의 힘!','외웠다!'],
  heroBad:['헉…','망했다…','아 그거였어?!']
};
const SFXTXT = {good:['쾅!','슈욱!','번쩍!','딩동댕!'], bad:['땡!','쿠궁…','삐빅!']};
const pick = a => a[Math.floor(Math.random()*a.length)];
// 시리즈별 설정 (rev: 계시록, church: 교회론·종말론, seoji: 선지서 배틀)
const SET = {
  rev:{sk:'r', se:'rev', tab:'계시록 5화', stages:STAGES, q:'quiz', store:'stages', pg:'ep', read:n=>n, page:n=>'#'+n, label:'계시록 기말고사', chars:(k,who)=>`assets/chars/ep${k+1}_${who}.jpg`, bg:k=>`ep${k+1}_0${k<2?6:3}`},
  church:{sk:'c', se:'church', tab:'교회론·종말론 12화', stages:CSTAGES, q:'quizc', store:'cstages', pg:'ch', read:n=>'c'+n, page:n=>'#c'+n, label:'교회론·종말론', chars:(k,who)=>`assets/chars/ch_${who}.jpg`, bg:k=>`ch${k+1}_06`},
  seoji:{sk:'s', se:'seoji', tab:'선지서 배틀 13화', battle:true, stages:SSTAGES, q:'quizs', store:'sstages', pg:'s', read:n=>'s'+n, page:n=>'#s'+n, label:'선지서', chars:(k,who)=>`assets/chars/s3_${who==='mentor'?'girl':who}.jpg`, bg:k=>`s${k+1}_06`}
};
// 선지서 배틀 화면은 arena.js 에 있습니다.
for(const s of Object.values(SET)) s.cleared = new Set(load(s.store)||[]);
const allCleared = () => Object.values(SET).every(s => s.stages.every((_,i) => s.cleared.has(i)));
let S = SET.rev;
const img = (k,who) => S.chars(k,who);
let G = null, timer = null;
const mix = a => a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function toMenu(){ location.hash==='#'+S.q ? showQuiz() : location.hash = S.q; }
function quizStop(){ clearInterval(timer); G = null; if(typeof TrackBgm!=='undefined') TrackBgm.stop(); }
function bgmSync(){ if(typeof TrackBgm!=='undefined'){ if(G && G.track && $('arena')){ BGM.stop(); return TrackBgm.play(G.track, G.rate); } TrackBgm.stop(); }
  const inQuiz = /^#quiz/.test(location.hash); BGM.song(/^#quizs/.test(location.hash) ? 'battle' : 'main');
  if(inQuiz && !snd.mute && snd.bgm!==false && snd.vol) BGM.start(snd.vol); else BGM.stop(); }
addEventListener('hashchange', bgmSync);
document.addEventListener('pointerdown', bgmSync);
const soundBar = () => `<div class="wt-sound"><button type="button" data-bgm aria-label="배경음악" class="${snd.bgm===false?'off':''}">🎵</button><button type="button" data-mute aria-label="음소거">${snd.mute?'🔇':'🔊'}</button><input type="range" min="0" max="1" step="0.05" value="${snd.vol}" data-vol aria-label="음량"></div>`;
const shell = (k, inner) => `<div class="wt" style="--bg:url(images/${S.bg(k)}.jpg)">${soundBar()}${inner}</div>`;

function showQuiz(){
  quizStop();
  const m = /^#quiz([cs]?)(\d*)$/.exec(location.hash) || [];
  S = m[1]==='c' ? SET.church : m[1]==='s' ? SET.seoji : SET.rev;
  const k = Number(m[2]) - 1;
  const SE = SERIES[S.se];
  const can = S.stages[k] && read.has(S.read(k+1)) && canView(SE,k+1);
  if(can && !S.battle) return start(k);
  const total = S.stages.length, passedN = S.cleared.size;
  $('qbody').innerHTML = `<div class="wt wt-menu">${soundBar()}
    <div class="wt-title"><small>은금성의</small>${S.label}<br><b>${S.battle?'한서연 쟁탈전':'서바이벌'}</b></div>
    <p class="wt-sub wt-tabs">${Object.values(SET).map(x=>`<a class="wt-btn ${S===x?'':'ghost'}" href="#${x.q}">${x.tab}</a>`).join(' ')}</p>
    <p class="wt-sub">${S.battle?`맞히면 공격, 틀리면 반격! 정반석 HP를 0으로 만들면 KO · 난이도가 높을수록 어렵고 빨라요 · 은금성 ${LV(heroLv().lv)}`:'화마다 선배의 질문 8개 · 목숨 3개'}</p>
    <div class="wt-eps">${S.stages.map((s,i)=>{const open = read.has(S.read(i+1)) && canView(SE,i+1), ok = S.cleared.has(i);
      return `<button class="wt-ep ${open?'':'locked'} ${ok?'ok':''}" ${open?`data-stage="${i}"`:`data-read="${i+1}"`}>
        <img src="images/${S.pg}${i+1}_01.jpg" loading="lazy" alt=""><span class="no">${i+1}화</span>
        <span class="nm">${s.title.split('· ')[1]}<small>${open?(S.battle?(bestTier(i)?`최고 기록: ${TIERS[bestTier(i)-1].n} 격파`:'정반석의 도전장'):CAST[0].mentor+'의 질문 8개'):(canView(SE,i+1)?'먼저 '+(i+1)+'화를 정독하세요':'먼저 '+i+'화 퀴즈를 통과하세요')}</small></span>
        ${ok?'<i class="stamp">합격</i>':open?'<i class="go">도전 ▶</i>':'<i class="lock">🔒</i>'}</button>`}).join('')}</div>
    <div class="wt-prog"><i style="width:${passedN/total*100}%"></i><span>${passedN} / ${total} 통과</span></div>
    </div>`;
  if(can) tierPick(k);   // 배틀은 목록 위에 난이도 선택 창을 띄움
}

function start(i, tier){
  if(S.battle && !tier) return tierPick(i);
  G = {i, n:0, hearts:3, score:0, combo:0, qs:mix(S.stages[i].q), tier:tier||1};
  if(S.battle) return battleStart(i);
  SFX.click(); ask();
}

function ask(){
  const k = G.i, q = G.qs[G.n], [type,text,data] = q;
  G.lock = false; G.picked = []; G.left = null;
  const ti = (type==='s'||type==='m') ? 2 : type==='t' ? 1 : 0;
  G.time = G.max = (G.sec ? G.sec[ti] : [25,40,60][ti]) + (G.bonus||0);
  const kind = {c:'객관식',o:'O / X',t:'초성 퀴즈',s:'순서대로 터치',m:'짝 맞추기'}[type];
  let body = '';
  if(type==='c') body = mix(data).map((c,j)=>`<button class="wt-opt" data-a="${encodeURIComponent(c)}"><kbd>${'ABCD'[j]}</kbd>${c}</button>`).join('');
  if(type==='o') body = `<div class="wt-ox"><button class="wt-opt" data-ox="1">O</button><button class="wt-opt" data-ox="0">X</button></div>`;
  if(type==='t') body = `<form class="wt-type"><input id="ans" autocomplete="off" placeholder="정답을 입력하세요"><button class="wt-opt">제출</button></form>`;
  if(type==='s') body = `<div class="wt-grid">${mix(data).map(c=>`<button class="wt-opt" data-s="${encodeURIComponent(c)}">${c}</button>`).join('')}</div>`;
  if(type==='m') body = `<div class="wt-match"><div>${mix(data).map(p=>`<button class="wt-opt" data-l="${data.indexOf(p)}">${p[0]}</button>`).join('')}</div><div>${mix(data).map(p=>`<button class="wt-opt" data-r="${data.indexOf(p)}">${p[1]}</button>`).join('')}</div></div>`;
  if(S.battle) return battleAsk(k, q, kind, body);
  $('qbody').innerHTML = shell(k, `
    <div class="wt-hud">
      <span class="hearts" id="hearts">${'♥'.repeat(G.hearts)}<s>${'♥'.repeat(3-G.hearts)}</s></span>
      <span class="cut">#${String(G.n+1).padStart(2,'0')} <small>/ ${G.qs.length}컷</small></span>
      <span class="score" id="score">${G.score.toLocaleString()}</span>
    </div>
    <div class="wt-panel wt-q">
      <div class="who"><img src="${img(k,'mentor')}" alt=""><b>${CAST[0].mentor}</b><small>${CAST[0].role}</small></div>
      <div class="bubble"><span class="kind">${kind}</span><small class="aside">${pick(LINES.ask)}</small><h3>${text}</h3></div>
      <div class="timer"><i id="clock"></i></div>
    </div>
    <div class="wt-answers">${body}</div>
    <div class="wt-panel wt-hero" id="hero"><img src="${img(k,'hero')}" alt=""><div class="think" id="think">음… 뭐였더라?</div></div>
    <div id="feed"></div>
    <button class="wt-quit" data-menu>← 목록 (Esc)</button>`);
  runClock();
}
function runClock(){
  $('ans') && $('ans').focus();
  clearInterval(timer);
  timer = setInterval(()=>{
    if(!G || G.lock) return;
    G.time -= 0.1;
    const c = $('clock'); if(c){ c.style.width = G.time/G.max*100+'%'; c.classList.toggle('low',G.time<6) }
    const c2 = $('clock2'); if(c2) c2.style.width = G.time/G.max*100+'%';
    const sl = $('secLeft'); if(sl) sl.textContent = Math.max(0, Math.ceil(G.time));
    if(G.time<6 && Math.abs(G.time-Math.round(G.time))<0.05) SFX.tick();
    if(G.time<=0) answer(false,'시간 초과!');
  },100);
}

function onoma(text, good){
  const e = document.createElement('div');
  e.className = 'wt-onoma '+(good?'good':'bad'); e.textContent = text;
  e.style.left = (good?55:45)+Math.random()*20+'%';
  document.body.append(e); setTimeout(()=>e.remove(),900);
}

function answer(ok, msg){
  if(!G || G.lock) return;
  G.lock = true;
  if(S.battle) return battleAnswer(ok, msg);
  const q = G.qs[G.n], wt = document.querySelector('.wt');
  if(ok){
    G.combo++; G.correct = (G.correct||0)+1;
    const pts = 100 + Math.round(G.time)*5 + (G.combo-1)*50;
    G.score += pts; SFX.good(G.combo); setTimeout(()=>SFX.hit(),120);
    onoma(pick(SFXTXT.good), true); fx.flash('#fff');
    $('think').textContent = pick(LINES.heroGood);
    $('hero').classList.add('happy');
    if(G.combo>1){ fx.combo(G.combo); SFX.combo(); wt.classList.add('speed'); fx.confetti({particleCount:30+G.combo*15}); }
    const s = $('score'); s.textContent = G.score.toLocaleString(); s.classList.add('up');
  } else {
    G.combo = 0; G.hearts--; SFX.bad(); fx.flash('#ff1744');
    onoma(msg || pick(SFXTXT.bad), false);
    $('think').textContent = pick(LINES.heroBad);
    $('hero').classList.add('sad'); shake(wt);
    $('hearts').innerHTML = '♥'.repeat(G.hearts)+'<s>'+'♥'.repeat(3-G.hearts)+'</s>';
  }
  $('feed').innerHTML = `<div class="wt-panel wt-say ${ok?'yes':'no'}">
      <img src="${img(G.i,'mentor')}" alt=""><div><b>${ok?pick(LINES.good):pick(LINES.bad)}</b>
      ${ok?'':`<p class="ans">정답: ${right}</p>`}<p>${q[3]}</p></div></div>
    <button type="button" class="wt-btn next" data-next>${G.hearts?'다음 컷 ▶':'결과 보기'} <kbd>Enter</kbd></button>`;
  $('feed').scrollIntoView({behavior:'smooth',block:'nearest'});
  document.querySelector('[data-next]').focus({preventScroll:true});
}

function next(){
  if(!G.hearts) return finish(false);
  if(S.battle){ if(G.correct>=G.hits) return finish(true);
    if(++G.n >= G.qs.length) G.qs.push(...mix(G.set)); return ask(); }
  if(++G.n >= G.qs.length) return finish(true);
  ask();
}

function finish(win){
  clearInterval(timer);
  const {i,score,hearts,maxHp,wasOk,lv,tier,correct,hits} = G, pts = S.battle ? (win ? 100 : Math.round((G.correct||0)/G.hits*99)) : Math.round((G.correct||0)/G.qs.length*100); G = null;
  const rec = recordScore(S.sk+(i+1), pts, `${S.label} ${i+1}화`);
  if(win){
    S.cleared.add(i); save(S.store,[...S.cleared]);
    if(allCleared()){ passed = true; save('passed3',true); }
    if(!S.battle) SFX.clear();
    [0,250,500,750,1000].forEach((t,k)=>setTimeout(()=>fx.confetti({particleCount:120,spread:100,angle:k%2?60:120,origin:{x:k%2?0:1,y:.7}}),t));
  } else if(!S.battle) SFX.over();
  const grade = !win ? 'F' : hearts===3 ? 'S' : hearts===2 ? 'A' : 'B';
  if(S.battle) return battleEnd(i, win, pts, score, hearts, maxHp, {wasOk, lv, tier, correct, hits});
  $('qbody').innerHTML = shell(i, `<div class="wt-result ${win?'win':'lose'}">
    <div class="wt-panel big"><img src="${img(i,win?'hero':'mentor')}" alt="">
      <div class="grade">${grade}</div>
      <div class="wt-onoma static ${win?'good':'bad'}">${win?'합격!!':'불합격…'}</div></div>
    <div class="wt-panel wt-say"><img src="${img(i,'mentor')}" alt=""><div><b>${CAST[0].mentor}</b>
      <p>${i+1}화 퀴즈 <b>${pts}점</b>${pts>=PASS?' — 해금 조건 달성!':' — 95점 이상이어야 해금돼. 다시 도전!'}</p><p>${win?`게임 점수 ${score.toLocaleString()} · 남은 목숨 ${hearts}개`:'전도사님, 다시 정독하고 오세요 ㅋㅋ'}</p></div></div>
    ${win && pts>=PASS && i<S.stages.length-1?`<a class="wt-btn" href="${S.page(i+2)}">${i+2}화 읽으러 가기 ▶</a>`:win && pts>=PASS?`<a class="wt-btn" href="#${S===SET.rev?'quizc':'quiz'}">다른 시리즈 퀴즈 ▶</a>`:`<button class="wt-btn" data-stage="${i}">다시 도전</button><a class="wt-btn ghost" href="${S.page(i+1)}">${i+1}화 다시 읽기</a>`}
    <button class="wt-quit" data-menu>목록으로</button></div>`);
}

$('qbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  const d = b.dataset;
  if('mute' in d){ snd.mute = !snd.mute; save('snd',snd); b.textContent = snd.mute?'🔇':'🔊'; SFX.click(); return bgmSync(); }
  if('bgm' in d){ snd.bgm = snd.bgm===false; save('snd',snd); b.classList.toggle('off', snd.bgm===false); return bgmSync(); }
  if('menu' in d){ SFX.click(); return toMenu(); }
  if('read' in d){ location.hash = S.page(+d.read); return; }
  if('tier' in d){ SFX.click(); return start(+d.stage, +d.tier); }
  if('pickx' in d){ document.querySelector('.wt-pick')?.remove(); return; }
  if('stage' in d) return start(+d.stage);
  if(!G) return;
  if('next' in d){ SFX.click(); return next(); }
  if(G.lock) return;
  const q = G.qs[G.n];
  const mark = (el,ok) => el.classList.add(ok?'right':'wrong');
  if('a' in d){ const ok = decodeURIComponent(d.a)===q[2][0]; mark(b,ok);
    if(!ok) document.querySelectorAll('[data-a]').forEach(x=>decodeURIComponent(x.dataset.a)===q[2][0]&&mark(x,true));
    answer(ok); }
  else if('ox' in d){ const ok = (d.ox==='1')===q[2]; mark(b,ok); answer(ok); }
  else if('s' in d){
    if(decodeURIComponent(d.s)!==q[2][G.picked.length]){ mark(b,false); return answer(false); }
    G.picked.push(d.s); b.disabled = true; b.dataset.n = G.picked.length; SFX.click();
    if(G.picked.length===q[2].length) answer(true);
  }
  else if('l' in d){ G.left = b; document.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('sel',x===b)); SFX.click(); }
  else if('r' in d && G.left){
    if(d.r!==G.left.dataset.l){ mark(b,false); return answer(false); }
    b.disabled = G.left.disabled = true; G.left.classList.remove('sel'); G.left = null; SFX.click();
    if(!document.querySelector('[data-l]:not(:disabled)')) answer(true);
  }
});
$('qbody').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('ans').value.replace(/\s/g,'');
  if(G && !G.lock && v) answer(v===G.qs[G.n][2]);
});
$('qbody').addEventListener('input', e => {
  if(!('vol' in e.target.dataset)) return;
  snd.vol = +e.target.value; snd.mute = false; save('snd',snd);
  document.querySelector('[data-mute]').textContent = '🔊'; BGM.volume(snd.vol); bgmSync();
});
addEventListener('keydown', e => {
  if(!G) return;
  if(e.code==='Escape') return toMenu();
  const n = /^(Digit|Numpad)([1-4])$/.exec(e.code) || {KeyA:[,,1],KeyB:[,,2],KeyC:[,,3],KeyD:[,,4]}[e.code];
  const opts = document.querySelectorAll('[data-a]');
  if(n && opts[n[2]-1] && !G.lock && document.activeElement.id!=='ans') opts[n[2]-1].click();
});
