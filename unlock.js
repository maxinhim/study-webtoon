// 화별 점수 · 해금 진행도 · 비키니 카드 공개 · 로그인
const PASS = 95;
const ALL_KEYS = [...EPISODES.map((_,i)=>'r'+(i+1)), ...CHURCH.map((_,i)=>'c'+(i+1))];
const Score = {
  data: load('scores') || {},
  get: k => Score.data[k],
  ok: k => (Score.data[k]||0) >= PASS,
  pct: () => ALL_KEYS.filter(Score.ok).length / ALL_KEYS.length,
  set(k, v){ const prev = Score.pct(), was = Score.ok(k);
    if(!(Score.data[k] >= v)){ Score.data[k] = v; save('scores', Score.data); Auth.push(k, v); }
    return {prev, now: Score.pct(), newly: !was && Score.ok(k)}; }
};

// ---------- 모자이크 단계 공개 ----------
// x_base.jpg: 가슴·사타구니만 영구 모자이크된 그림 / x_mosaic.jpg: 전체 모자이크 + 눈 띠
const XB = new Image(), XM = new Image(); XB.src = 'images/x_base.jpg'; XM.src = 'images/x_mosaic.jpg';
const CELL = 20, W = 400, H = 560, CELLS = [];
for(let y=0;y<H;y+=CELL) for(let x=0;x<W;x+=CELL) CELLS.push([x,y]);
CELLS.sort((a,b)=>Math.hypot(a[0]+10-232,(a[1]+10-82)*0.8)-Math.hypot(b[0]+10-232,(b[1]+10-82)*0.8));
const ready = Promise.all([XB,XM].map(i=>i.decode().catch(()=>{})));
function drawReveal(cv, pct){
  cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.drawImage(XM,0,0);
  if(pct<=0) return;
  const n = Math.round(CELLS.length * Math.min(1,pct));
  for(let i=0;i<n;i++){ const [x,y] = CELLS[i]; g.drawImage(XB,x,y,CELL,CELL,x,y,CELL,CELL); }
}
function animateReveal(cv, from, to, ms=2200){
  const t0 = performance.now();
  return new Promise(res => { const step = t => { const k = Math.min(1,(t-t0)/ms), e = 1-Math.pow(1-k,3);
    drawReveal(cv, from+(to-from)*e); k<1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
}
async function paintThumbs(){
  await ready; const cv = document.createElement('canvas'); drawReveal(cv, Score.pct());
  const url = cv.toDataURL('image/jpeg',.85);
  document.querySelectorAll('[data-xthumb]').forEach(e=>e.style.backgroundImage=`url(${url})`);
  const big = document.getElementById('xreveal'); if(big) drawReveal(big, Score.pct());
}
const heartBar = pct => `<div class="hgauge"><div class="hg-fill" style="width:${pct*100}%"></div><span class="hg-heart">❤</span><b class="hg-num">${Math.round(pct*100)}%</b></div>`;

// ---------- 해금 카드 발동 연출 ----------
async function cardUnlock(label, prev, now){
  await ready;
  const o = document.createElement('div'); o.className = 'uc';
  o.innerHTML = `<div class="uc-rays"></div><div class="uc-ring"></div><div class="uc-ring r2"></div><div class="uc-ring r3"></div>
    <div class="uc-slam">SPECIAL<br>UNLOCK!!</div>
    <div class="uc-card"><div class="uc-inner"><div class="uc-front"><canvas></canvas><div class="uc-holo"></div>
      <div class="uc-name"><span class="age">19</span>두근두근 선배와 함께</div><div class="uc-sub">${label} 해금 조건 달성!</div></div>
      <div class="uc-back">★</div></div></div>
    <div class="uc-gauge">${heartBar(prev)}<p>전체 해금 조건 <b>${Math.round(prev*100)}%</b> → <b>${Math.round(now*100)}%</b></p></div>
    <button class="wt-btn glow uc-ok">확인 ♥</button>`;
  document.body.append(o);
  const cv = o.querySelector('canvas'); drawReveal(cv, prev);
  window.SFX && SFX.combo(); window.SFX && setTimeout(()=>SFX.clear(),500);
  if(window.confetti){
    const c = (opt) => confetti(Object.assign({zIndex:10001,colors:['#ff3d7f','#ffe259','#7b4dff','#00e5ff','#fff']},opt));
    setTimeout(()=>{ c({particleCount:150,spread:120,origin:{y:.55},startVelocity:55}); }, 900);
    [0,1,2,3,4,5].forEach(k=>setTimeout(()=>{ c({particleCount:60,angle:60,spread:60,origin:{x:0,y:.8}}); c({particleCount:60,angle:120,spread:60,origin:{x:1,y:.8}}); }, 1100+k*350));
    const star = confetti.shapeFromText ? confetti.shapeFromText({text:'❤',scalar:2}) : null;
    star && setTimeout(()=>c({shapes:[star],scalar:2,particleCount:40,spread:160,origin:{y:.4}}), 1600);
    setTimeout(()=>c({particleCount:200,spread:360,startVelocity:30,ticks:120,origin:{x:.5,y:.35},shapes:['star']}), 2400);
  }
  setTimeout(()=>document.body.animate([0,-18,15,-10,8,-4,0].map(x=>({transform:`translate(${x}px,${-x/2}px)`})),{duration:600}), 850);
  setTimeout(async ()=>{
    o.querySelector('.uc-card').classList.add('lit');
    const fill = o.querySelector('.hg-fill'), num = o.querySelector('.hg-num'), t0 = performance.now();
    const tick = t => { const k = Math.min(1,(t-t0)/2200), v = prev+(now-prev)*(1-Math.pow(1-k,3));
      fill.style.width = v*100+'%'; num.textContent = Math.round(v*100)+'%'; if(k<1) requestAnimationFrame(tick); else o.querySelector('.uc-gauge').classList.add('done'); };
    requestAnimationFrame(tick);
    await animateReveal(cv, prev, now);
  }, 1500);
  o.querySelector('.uc-ok').onclick = () => { o.classList.add('out'); setTimeout(()=>o.remove(),400); paintThumbs(); if(typeof render==='function' && /^#work/.test(location.hash)) render(); };
}

// ---------- 퀴즈 결과 기록 (quiz_game.js 가 부름) ----------
function recordScore(key, score, label){
  const r = Score.set(key, score);
  if(r.newly) setTimeout(()=>cardUnlock(label, r.prev, r.now), 1400);
  return r;
}

// ---------- 해금 달성도 랭킹 ----------
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Rank = {
  async load(){
    const box = document.getElementById('rank10'); if(!box) return;
    if(!Auth.sb){ box.innerHTML = '<p class="rk-empty">랭킹 준비 중</p>'; return; }
    const { data, error } = await Auth.sb.rpc('leaderboard');
    if(error){ console.warn('leaderboard', error.message); box.innerHTML = '<p class="rk-empty">랭킹 준비 중</p>'; return; }
    const me = Auth.profile && Auth.profile.nickname, total = ALL_KEYS.length;
    box.innerHTML = (data||[]).length ? data.map((r,i) => { const pct = Math.round(r.cleared/total*100);
      return `<div class="rk ${i<3?'rk-top':''} ${r.nickname===me?'me':''}"><b class="rk-no">${i+1}</b><span class="rk-nm">${esc(r.nickname)}</span>
        <div class="rk-bar"><i style="width:${pct}%"></i></div><em>${pct}%</em></div>`; }).join('') : '<p class="rk-empty">아직 순위가 없어요. 첫 번째 주인공이 되어 보세요!</p>';
  }
};

// ---------- 로그인 (Supabase) ----------
const Auth = {
  sb: null, user: null, ready: false, profile: null, noProfiles: false,
  async init(){
    const box = document.getElementById('authbox'); if(!box) return;
    if(!window.SUPABASE_URL || !window.supabase){ box.innerHTML = '<small class="au-off">로그인 준비 중</small>'; Auth.ready = true; render(); Rank.load(); return; }
    Auth.sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data } = await Auth.sb.auth.getSession(); Auth.user = data.session && data.session.user;
    Auth.sb.auth.onAuthStateChange((_e, s) => { const prev = Auth.user && Auth.user.id; Auth.user = s && s.user; Auth.ui();
      if(prev !== (Auth.user && Auth.user.id)){ Auth.profile = null; Auth.ui(); Auth.user ? Auth.pull() : render(); } });
    Auth.ui(); Auth.ready = true; Rank.load(); Auth.user ? Auth.pull() : render();
  },
  ui(){
    const box = document.getElementById('authbox');
    box.innerHTML = Auth.user ? `<button class="au-btn" data-nick title="닉네임 바꾸기">${esc(Auth.profile ? Auth.profile.nickname : '닉네임 정하기')}</button><button class="au-btn" data-out>로그아웃</button>` : `<button class="au-btn" data-login>로그인 / 회원가입</button>`;
  },
  async pull(){
    const { data, error } = await Auth.sb.from('scores').select('ep,score'); if(error) return console.warn(error);
    // 다른 계정이면 이 브라우저의 이전 점수를 이어받지 않는다 (순서 해금 우회 방지)
    if(load('scores_uid') && load('scores_uid') !== Auth.user.id) Score.data = {};
    save('scores_uid', Auth.user.id);
    (data||[]).forEach(r => { if(!(Score.data[r.ep] >= r.score)) Score.data[r.ep] = r.score; });
    save('scores', Score.data);
    const up = Object.entries(Score.data).filter(([k,v]) => !(data||[]).some(r=>r.ep===k && r.score>=v)).map(([ep,score])=>({user_id:Auth.user.id, ep, score}));
    if(up.length) await Auth.sb.from('scores').upsert(up);
    paintThumbs(); render();
    await Auth.loadProfile(); if(Auth.user && !Auth.profile && !Auth.noProfiles) Auth.nickModal(true);
  },
  async loadProfile(){
    const { data, error } = await Auth.sb.from('profiles').select('nickname').eq('user_id', Auth.user.id).maybeSingle();
    if(error){ Auth.noProfiles = true; return console.warn('profiles', error.message); }   // 테이블이 아직 없으면 닉네임 기능만 건너뜀
    Auth.noProfiles = false; Auth.profile = data; Auth.ui();
  },
  nickModal(force){
    if(document.querySelector('.au-modal.nick')) return;
    const m = document.createElement('div'); m.className = 'au-modal nick';
    m.innerHTML = `<form class="au-form"><h3>닉네임 정하기</h3><p style="font-size:13px;color:#666">랭킹에 표시되는 이름이에요.<br>한글·영문·숫자·_ 2~12자</p>
      <input name="n" maxlength="12" placeholder="닉네임" required autocomplete="off" value="${esc(Auth.profile ? Auth.profile.nickname : '')}">
      <p class="au-msg"></p><button class="btn">저장</button> ${force?'':'<button class="btn" type="button" data-x style="background:#999">닫기</button>'}</form>`;
    document.body.append(m);
    const f = m.querySelector('form'), msg = m.querySelector('.au-msg'); f.n.focus();
    if(!force) m.querySelector('[data-x]').onclick = () => m.remove();
    const OK = /^[가-힣A-Za-z0-9_]{2,12}$/, saveBtn = f.querySelector('.btn'); let taken = false, timer, seq = 0;
    const dup = () => { taken = true; saveBtn.disabled = true; msg.className = 'au-msg bad'; msg.textContent = '⚠ 이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해 주세요.'; };
    f.n.oninput = () => {      // 입력하는 동안 중복 확인 (서버 함수가 아직 없으면 저장할 때 확인)
      clearTimeout(timer); taken = false; saveBtn.disabled = false; msg.className = 'au-msg'; msg.textContent = ''; const v = f.n.value.trim(), my = ++seq;
      if(!OK.test(v)) return;
      timer = setTimeout(async () => { const { data, error } = await Auth.sb.rpc('nickname_taken', {n:v});
        if(my === seq && !error && data === true) dup(); else if(my === seq && !error){ msg.className = 'au-msg good'; msg.textContent = '✓ 사용할 수 있는 닉네임이에요.'; } }, 350);
    };
    f.onsubmit = async e => {
      e.preventDefault(); const nickname = f.n.value.trim();
      if(taken) return dup();
      if(!OK.test(nickname)) return msg.textContent = '한글·영문·숫자·_ 로 2~12자만 가능해요.';
      msg.className = 'au-msg'; msg.textContent = '저장 중…';
      const { error } = await Auth.sb.from('profiles').upsert({user_id:Auth.user.id, nickname});
      if(error && error.code==='23505') return dup();
      if(error) return msg.textContent = /schema cache|does not exist/.test(error.message) ? '서버에 닉네임 테이블이 아직 없어요. Supabase에서 SQL(supabase_nickname_ranking.sql)을 실행해야 해요.' : '저장하지 못했어요: ' + error.message;
      Auth.profile = {nickname}; Auth.ui(); m.remove(); Rank.load();
    };
  },
  push(ep, score){ if(Auth.sb && Auth.user) Auth.sb.from('scores').upsert({user_id:Auth.user.id, ep, score}).then(({error})=>error ? console.warn(error) : Rank.load()); },
  modal(gate){
    if(document.querySelector('.au-modal')) return;
    const m = document.createElement('div'); m.className = 'au-modal' + (gate ? ' gate' : '');
    m.innerHTML = `<form class="au-form"><h3>로그인 / 회원가입</h3>${gate?'<p style="font-size:13px;color:#666">웹툰과 퀴즈는 로그인 후 이용할 수 있어요.</p>':''}
      <input type="email" name="e" placeholder="이메일" required autocomplete="email">
      <input type="password" name="p" placeholder="비밀번호 (6자 이상)" required minlength="6" autocomplete="current-password">
      <p class="au-msg"></p>
      <button class="btn" name="in">로그인</button> <button class="btn alt" type="button" data-up>회원가입</button> <button class="btn" type="button" data-x style="background:#999">${gate?'홈으로':'닫기'}</button></form>`;
    document.body.append(m);
    const f = m.querySelector('form'), msg = m.querySelector('.au-msg');
    const go = async up => {
      if(!Auth.sb) return msg.textContent = '로그인 서비스에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.';
      msg.textContent = '잠시만요…';
      const cred = {email:f.e.value.trim(), password:f.p.value};
      const { error } = up ? await Auth.sb.auth.signUp(cred) : await Auth.sb.auth.signInWithPassword(cred);
      if(error) return msg.textContent = error.message.includes('Invalid login') ? '이메일 또는 비밀번호가 틀렸어요.' : error.message.includes('already') ? '이미 가입된 이메일이에요. 로그인을 눌러 주세요.' : error.message;
      if(up){ const r = await Auth.sb.auth.signInWithPassword(cred); if(r.error) return msg.textContent = '가입은 됐는데 로그인이 안 돼요: '+r.error.message; }
      m.remove();
    };
    f.onsubmit = e => { e.preventDefault(); go(false); };
    m.querySelector('[data-up]').onclick = () => f.reportValidity() && go(true);
    m.querySelector('[data-x]').onclick = () => { m.remove(); if(gate) location.hash = ''; };
  }
};
addEventListener('click', e => {
  if(e.target.closest('[data-login]')) Auth.modal();
  if(e.target.closest('[data-out]')) Auth.sb.auth.signOut();
  if(e.target.closest('[data-nick]')) Auth.nickModal(false);
});
addEventListener('DOMContentLoaded', ()=>{});
Auth.init(); paintThumbs();
