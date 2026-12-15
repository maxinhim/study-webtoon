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
// ---------- 선지서 배틀: 정반석이 문제를 내고, 은금성이 맞히면 공격 ----------
const BT = {
  ask:['금성아, 이것도 모르면 서연 선배 옆자리는 내 거다!','받아라, 기말 출제 공격!','이건 절대 못 맞히지?','나 어젯밤 소선지서 다 외웠다고!','선배~ 제가 이기는 거 보세요!'],
  atk:['성구 직격!','정독 빔!','대조표 슬래시!','기말 답안 러시!','초성 펀치!','핵심 요약 킥!'],
  hurt:['크윽… 제법인데?','말도 안 돼!','어떻게 그걸…!','아직 안 끝났어!'],
  foeAtk:['함정 선지!','오답 카운터!','헷갈리게 하기!'],
  taunt:['하하! 서연 선배, 보셨죠?','땡! 다시 정독하고 와!','금성아, 안경만 바꾼다고 되냐?'],
  cheer:['금성아, 잘했어!','정확해!','오~ 정독했네?'],
  sigh:['아깝다… 다시 보자.','이건 만화에 나왔잖아~']
};
const hpCol = r => r>.5 ? '#2ecc71' : r>.2 ? '#f5c400' : '#ff3b30';
const hpBar = (id, r) => `<div class="bt-hp"><small>HP</small><div><i id="${id}" style="width:${r*100}%;background:${hpCol(r)}"></i></div></div>`;
function btSet(id, r){ const e = $(id); if(e){ e.style.width = Math.max(0,r)*100+'%'; e.style.background = hpCol(r); } }
function btPop(sel, text, cls){ const host = document.querySelector(sel); if(!host) return;
  const e = document.createElement('b'); e.className = 'bt-dmg '+cls; e.textContent = text; host.append(e); setTimeout(()=>e.remove(),1000); }
for(const s of Object.values(SET)) s.cleared = new Set(load(s.store)||[]);
const allCleared = () => Object.values(SET).every(s => s.stages.every((_,i) => s.cleared.has(i)));
let S = SET.rev;
const img = (k,who) => S.chars(k,who);
let G = null, timer = null;
const mix = a => a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function toMenu(){ location.hash==='#'+S.q ? showQuiz() : location.hash = S.q; }
function quizStop(){ clearInterval(timer); G = null; }
function bgmSync(){ const inQuiz = /^#quiz/.test(location.hash); BGM.song(/^#quizs/.test(location.hash) ? 'battle' : 'main');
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
  if(S.stages[k] && read.has(S.read(k+1)) && canView(SE,k+1)) return start(k);
  const total = S.stages.length, passedN = S.cleared.size;
  $('qbody').innerHTML = `<div class="wt wt-menu">${soundBar()}
    <div class="wt-title"><small>은금성의</small>${S.label}<br><b>${S.battle?'한서연 쟁탈전':'서바이벌'}</b></div>
    <p class="wt-sub wt-tabs">${Object.values(SET).map(x=>`<a class="wt-btn ${S===x?'':'ghost'}" href="#${x.q}">${x.tab}</a>`).join(' ')}</p>
    <p class="wt-sub">${S.battle?'정반석의 문제 8개를 맞혀 공격! 틀리면 내 HP가 깎여요 (3번 맞으면 KO)':'화마다 선배의 질문 8개 · 목숨 3개'}</p>
    <div class="wt-eps">${S.stages.map((s,i)=>{const open = read.has(S.read(i+1)) && canView(SE,i+1), ok = S.cleared.has(i);
      return `<button class="wt-ep ${open?'':'locked'} ${ok?'ok':''}" ${open?`data-stage="${i}"`:`data-read="${i+1}"`}>
        <img src="images/${S.pg}${i+1}_01.jpg" loading="lazy" alt=""><span class="no">${i+1}화</span>
        <span class="nm">${s.title.split('· ')[1]}<small>${open?(S.battle?'정반석의 도전장':CAST[0].mentor+'의 질문 8개'):(canView(SE,i+1)?'먼저 '+(i+1)+'화를 정독하세요':'먼저 '+i+'화 퀴즈를 통과하세요')}</small></span>
        ${ok?'<i class="stamp">합격</i>':open?'<i class="go">도전 ▶</i>':'<i class="lock">🔒</i>'}</button>`}).join('')}</div>
    <div class="wt-prog"><i style="width:${passedN/total*100}%"></i><span>${passedN} / ${total} 통과</span></div>
    </div>`;
}

function start(i){
  G = {i, n:0, hearts:3, score:0, combo:0, qs:mix(S.stages[i].q)};
  S.battle ? SFX.btIntro() : SFX.click(); ask();
}

function ask(){
  const k = G.i, q = G.qs[G.n], [type,text,data] = q;
  G.lock = false; G.picked = []; G.left = null;
  G.time = G.max = (type==='s'||type==='m') ? 60 : type==='t' ? 40 : 25;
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
function battleAsk(k, q, kind, body){
  const me = G.hearts/3, foe = 1 - (G.correct||0)/G.qs.length;
  $('qbody').innerHTML = shell(k, `
    <div class="bt">
      <div class="bt-field ${G.n?'':'intro'}">
        <div class="bt-card foe"><b>정반석</b><small>Lv.${k+1} 직진 라이벌</small>${hpBar('foehp',foe)}</div>
        <div class="bt-mon foe" id="foe"><img src="assets/chars/s3_rival.jpg" alt="정반석"></div>
        <div class="bt-prize" title="한서연"><img src="assets/chars/s3_girl.jpg" alt="한서연"><i>❤</i></div>
        <div class="bt-mon me" id="hero"><img src="assets/chars/s3_hero.jpg" alt="은금성"><div class="think" id="think">${pick(['정독한 만큼 이긴다','서연 선배가 보고 있어…','침착하게!'])}</div></div>
        <div class="bt-card me"><b>은금성</b><small>Lv.${k+1} 스타일 변신 중</small>${hpBar('mehp',me)}<span class="bt-num" id="hearts">${Math.round(me*100)} / 100</span></div>
      </div>
      <div class="bt-box">
        <p class="bt-log" id="btlog">정반석: "${pick(BT.ask)}"</p>
        <span class="kind">${kind}</span><h3>${q[1]}</h3>
        <div class="timer"><i id="clock"></i></div>
      </div>
      <div class="wt-answers">${body}</div>
      <span class="bt-score">점수 <b id="score">${G.score.toLocaleString()}</b> · ${G.n+1} / ${G.qs.length}턴</span>
      <div id="feed"></div>
      <button class="wt-quit" data-menu>← 도망치기 (Esc)</button>
    </div>`);
  runClock();
}
function runClock(){
  $('ans') && $('ans').focus();
  clearInterval(timer);
  timer = setInterval(()=>{
    if(!G || G.lock) return;
    G.time -= 0.1;
    const c = $('clock'); if(c){ c.style.width = G.time/G.max*100+'%'; c.classList.toggle('low',G.time<6) }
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
  const q = G.qs[G.n], wt = document.querySelector('.wt');
  if(ok){
    G.combo++; G.correct = (G.correct||0)+1;
    const pts = 100 + Math.round(G.time)*5 + (G.combo-1)*50;
    G.score += pts; if(S.battle) SFX.btAtk(); else { SFX.good(G.combo); setTimeout(()=>SFX.hit(),120); }
    onoma(pick(SFXTXT.good), true); fx.flash('#fff');
    $('think').textContent = pick(LINES.heroGood);
    $('hero').classList.add('happy');
    if(G.combo>1 && !S.battle){ fx.combo(G.combo); SFX.combo(); wt.classList.add('speed'); fx.confetti({particleCount:30+G.combo*15}); }
    const s = $('score'); s.textContent = G.score.toLocaleString(); s.classList.add('up');
  } else {
    G.combo = 0; G.hearts--; if(S.battle){ SFX.btFoeAtk(); SFX.btDrain(); } else SFX.bad(); fx.flash('#ff1744');
    onoma(msg || pick(SFXTXT.bad), false);
    $('think').textContent = pick(LINES.heroBad);
    $('hero').classList.add('sad'); shake(wt);
    if(!S.battle) $('hearts').innerHTML = '♥'.repeat(G.hearts)+'<s>'+'♥'.repeat(3-G.hearts)+'</s>';
  }
  if(S.battle){
    const foe = 1 - (G.correct||0)/G.qs.length, me = G.hearts/3;
    if(ok){ $('btlog').textContent = `은금성의 ${pick(BT.atk)} 정반석: "${foe<=0?'으아악… 내가 지다니!':pick(BT.hurt)}"`;
      $('hero').classList.add('lunge'); setTimeout(()=>{ if(!$('foe')) return; $('foe').classList.add('hit'); btSet('foehp',foe); btPop('#foe','-'+Math.round(100/G.qs.length),'foe'); },250); }
    else { $('btlog').textContent = `정반석의 ${msg==='시간 초과!'?'시간 압박!':pick(BT.foeAtk)} 정반석: "${G.hearts?pick(BT.taunt):'KO다! 서연 선배는 내 거!'}"`;
      $('foe').classList.add('lunge'); setTimeout(()=>{ if(!$('hero')) return; $('hero').classList.add('hit'); btSet('mehp',me); btPop('#hero','-33','me'); $('hearts').textContent = Math.round(me*100)+' / 100'; },250); }
  }
  const right = {c:()=>q[2][0], o:()=>q[2]?'O':'X', t:()=>q[2], s:()=>q[2].join(' → '), m:()=>q[2].map(p=>p.join(' – ')).join(', ')}[q[0]]();
  $('feed').innerHTML = `<div class="wt-panel wt-say ${ok?'yes':'no'}">
      <img src="${img(G.i,'mentor')}" alt=""><div><b>${S.battle?'한서연: '+(ok?pick(BT.cheer):pick(BT.sigh)):ok?pick(LINES.good):pick(LINES.bad)}</b>
      ${ok?'':`<p class="ans">정답: ${right}</p>`}<p>${q[3]}</p></div></div>
    <button type="button" class="wt-btn next" data-next>${G.hearts?(S.battle?'다음 턴 ▶':'다음 컷 ▶'):'결과 보기'} <kbd>Enter</kbd></button>`;
  $('feed').scrollIntoView({behavior:'smooth',block:'nearest'});
  document.querySelector('[data-next]').focus({preventScroll:true});
}

function next(){
  if(!G.hearts) return finish(false);
  if(++G.n >= G.qs.length) return finish(true);
  ask();
}

function finish(win){
  clearInterval(timer);
  const {i,score,hearts} = G, pts = Math.round((G.correct||0)/G.qs.length*100); G = null;
  const rec = recordScore(S.sk+(i+1), pts, `${S.label} ${i+1}화`);
  if(win){
    S.cleared.add(i); save(S.store,[...S.cleared]);
    if(allCleared()){ passed = true; save('passed3',true); }
    if(!S.battle) SFX.clear();
    [0,250,500,750,1000].forEach((t,k)=>setTimeout(()=>fx.confetti({particleCount:120,spread:100,angle:k%2?60:120,origin:{x:k%2?0:1,y:.7}}),t));
  } else if(!S.battle) SFX.over();
  const grade = !win ? 'F' : hearts===3 ? 'S' : hearts===2 ? 'A' : 'B';
  if(S.battle) return battleEnd(i, win, pts, score, hearts, grade);
  $('qbody').innerHTML = shell(i, `<div class="wt-result ${win?'win':'lose'}">
    <div class="wt-panel big"><img src="${img(i,win?'hero':'mentor')}" alt="">
      <div class="grade">${grade}</div>
      <div class="wt-onoma static ${win?'good':'bad'}">${win?'합격!!':'불합격…'}</div></div>
    <div class="wt-panel wt-say"><img src="${img(i,'mentor')}" alt=""><div><b>${CAST[0].mentor}</b>
      <p>${i+1}화 퀴즈 <b>${pts}점</b>${pts>=PASS?' — 해금 조건 달성!':' — 95점 이상이어야 해금돼. 다시 도전!'}</p><p>${win?`게임 점수 ${score.toLocaleString()} · 남은 목숨 ${hearts}개`:'전도사님, 다시 정독하고 오세요 ㅋㅋ'}</p></div></div>
    ${win && pts>=PASS && i<S.stages.length-1?`<a class="wt-btn" href="${S.page(i+2)}">${i+2}화 읽으러 가기 ▶</a>`:win && pts>=PASS?`<a class="wt-btn" href="#${S===SET.rev?'quizc':'quiz'}">다른 시리즈 퀴즈 ▶</a>`:`<button class="wt-btn" data-stage="${i}">다시 도전</button><a class="wt-btn ghost" href="${S.page(i+1)}">${i+1}화 다시 읽기</a>`}
    <button class="wt-quit" data-menu>목록으로</button></div>`);
}

function battleEnd(i, win, pts, score, hearts, grade){
  const ko = win && pts>=PASS, next = i<S.stages.length-1;
  BGM.stop(); setTimeout(()=>{ ko ? SFX.btWin() : SFX.btFaint(); }, 200);
  const title = !win ? '은금성이 쓰러졌다…' : ko ? '정반석을 쓰러뜨렸다!' : '정반석이 간신히 버텼다!';
  const say = !win ? '금성아, 괜찮아? 만화 한 번 더 보고 다시 붙어 보자.' : ko ? `금성아, ${i+1}화 완벽했어. 오늘 진짜 멋있다!` : `아깝다! ${PASS}점 넘으면 반석이 KO야. 한 번만 더!`;
  $('qbody').innerHTML = shell(i, `<div class="bt bt-end ${!win?'lose':ko?'win':'draw'}">
    <div class="wt-panel big bt-endart">
      <img class="r ${ko?'down':''}" src="assets/chars/s3_rival.jpg" alt="정반석">
      <img class="g" src="assets/chars/s3_girl.jpg" alt="한서연">
      <img class="h ${!win?'down':''}" src="assets/chars/s3_hero.jpg" alt="은금성">
      <div class="grade">${grade}</div>
      <div class="wt-onoma static ${ko?'good':'bad'}">${ko?'KO!!':!win?'패배…':'아깝다!'}</div></div>
    <div class="bt-box"><p class="bt-log">${title}</p><h3>한서연: "${say}"</h3></div>
    <div class="wt-panel wt-say"><img src="assets/chars/s3_girl.jpg" alt=""><div><b>${i+1}화 배틀 ${pts}점</b>
      <p>${ko?'해금 조건 달성! 한서연 호감도 상승 ❤':`${PASS}점 이상이어야 해금돼요.`}</p><p>게임 점수 ${score.toLocaleString()} · 남은 HP ${Math.round(hearts/3*100)}</p></div></div>
    ${ko && next?`<a class="wt-btn" href="${S.page(i+2)}">${i+2}화 읽으러 가기 ▶</a>`:ko?`<a class="wt-btn" href="#quiz">다른 시리즈 퀴즈 ▶</a>`:`<button class="wt-btn" data-stage="${i}">재도전</button><a class="wt-btn ghost" href="${S.page(i+1)}">${i+1}화 다시 읽기</a>`}
    <button class="wt-quit" data-menu>목록으로</button></div>`);
}

$('qbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  const d = b.dataset;
  if('mute' in d){ snd.mute = !snd.mute; save('snd',snd); b.textContent = snd.mute?'🔇':'🔊'; SFX.click(); return bgmSync(); }
  if('bgm' in d){ snd.bgm = snd.bgm===false; save('snd',snd); b.classList.toggle('off', snd.bgm===false); return bgmSync(); }
  if('menu' in d){ SFX.click(); return toMenu(); }
  if('read' in d){ location.hash = S.page(+d.read); return; }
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
