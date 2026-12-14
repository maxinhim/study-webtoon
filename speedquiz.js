// "두근두근 선배와 함께" 스피드퀴즈: 5초 안에 단답 → 정답이면 사진의 검은 막대가 모자이크 1칸씩 노랗게 번쩍이고 사라지며 원본(x_orig.jpg) 픽셀 공개
// 문제 형식: [분류, 질문, 정답, [허용 표기…]]
const SQ_Q = [
 ['계시록','요한이 유배되어 계시를 받은 섬은?','밧모섬',['밧모']],
 ['계시록','일곱 교회 중 첫 번째 교회는?','에베소'],
 ['계시록','일곱 금 촛대가 뜻하는 것은?','교회',['일곱교회']],
 ['계시록','"알파와 ○○○" 하나님','오메가'],
 ['계시록','이기는 자에게 약속된 나무는?','생명나무'],
 ['계시록','새 ○○○이 하늘에서 내려온다','예루살렘'],
 ['계시록','계시록의 용은 누구?','사탄',['마귀','옛뱀']],
 ['계시록','죽임 당한 사자 같은 어린 양은 누구?','예수',['예수님','그리스도','예수그리스도']],
 ['계시록','666은 무엇의 수?','짐승'],
 ['계시록','일곱 인, 나팔, ○○ 재앙','대접'],
 ['계시록','미지근하다고 책망받은 교회는?','라오디게아'],
 ['계시록','죽도록 충성하라 하신 교회는?','서머나'],
 ['계시록','사탄의 보좌가 있는 곳의 교회는?','버가모'],
 ['계시록','이세벨이 있던 교회는?','두아디라'],
 ['계시록','살았으나 죽은 교회는?','사데'],
 ['계시록','작은 능력으로 말씀을 지킨 교회는?','빌라델비아'],
 ['계시록','편지를 받은 교회는 모두 몇 개?','일곱',['7','7개','일곱개','일곱교회']],
 ['계시록','불과 유황이 타는 둘째 사망의 장소는?','불못'],
 ['계시록','새 하늘과 새 땅엔 ○○도 없다','바다'],
 ['계시록','계 20장에서 왕 노릇하는 기간은 ○년','천',['1000','천년','일천']],
 ['계시록','어린 양의 혼인 잔치의 신부는?','교회',['성도']],
 ['계시록','이십사 장로 = 12지파 + 12○○','사도'],
 ['계시록','인·나팔·대접은 같은 심판의 ○○','반복'],
 ['계시록','144,000이 상징하는 것은?','성도',['교회','하나님의백성']],
 ['계시록','계시록의 마지막 기도: 주 예수여 ○○○○','오시옵소서'],
 ['계시록','계시록을 기록한 사도는?','요한'],
 ['계시록','생명나무 열매는 달마다 ○두 가지','열',['열두','12']],
 ['계시록','계시록은 몇 장까지 있을까?','22',['22장','이십이','이십이장']],
 ['교회론','교회의 머리는 누구?','그리스도',['예수','예수님','예수그리스도']],
 ['교회론','개혁교회의 성례는 몇 가지?','두',['2','둘','두개','두가지','2개','2가지']],
 ['교회론','세례와 ○○','성찬'],
 ['교회론','성찬의 두 요소: 떡과 ○○','포도주',['잔','포도즙']],
 ['교회론','세례에 쓰는 요소는?','물'],
 ['교회론','"이미" 와 짝을 이루는 말은?','아직'],
 ['교회론','직분자는 주인이 아니라 ○○ (ㅌㄹ)','통로'],
 ['교회론','참 교회의 표지: 말씀, 성례, ○○','권징'],
 ['교회론','교회의 세 직분: 목사, 장로, ○○','집사'],
 ['교회론','교회를 어머니라 부른 개혁자는?','칼빈',['깔뱅','캘빈','칼뱅']],
 ['교회론','천국의 ○○ (마 16:19)','열쇠'],
 ['교회론','교회(에클레시아)는 ○○ 받은 무리','부름',['부르심','부름받은']],
 ['교회론','유아세례는 하나님의 ○○에 근거','언약'],
 ['교회론','사도신경: 거룩한 ○○와 성도의 교제','공회',['공교회']],
 ['교회론','성도의 교제는 서로의 ○을 덜어 줌 (ㅈ)','짐'],
 ['교회론','표(Signum)와 ○(Sigillum) (ㅇ)','인'],
 ['교회론','히 11:1 믿음은 바라는 것들의 ○○ (ㅅㅅ)','실상'],
 ['교회론','고전 15장 부활체를 설명하는 ○○ 비유','씨앗',['씨','씨뿌림']],
 ['교회론','고전 15장 부활의 첫 열매는?','그리스도',['예수','예수님']],
 ['교회론','주의 임하심을 뜻하는 헬라어 (ㅍㄹㅅㅇ)','파루시아'],
 ['교회론','최후 심판, 만유 ○○','갱신'],
 ['교회론','롬 11장: 온 이스라엘이 ○○ 받으리라','구원'],
 ['교회론','계 20장 성도는 그리스도와 함께 ○ 노릇 한다','왕'],
 ['교회론','계 20장 천년을 현재로 보는 입장은? (○천년설)','무',['무천년','무천년설']],
 ['교회론','개혁의 주체는 그리스도, 대상은 누구? (ㅇㄹ)','우리'],
 ['교회론','하나님이 우리 눈높이로 낮추심: 칼빈의 ○○ (ㅈㅇ)','적응',['맞추심']]
];
const SQ_TIME = 5000;
// x_base.jpg 의 검은 막대 영역 [x0,y0,x1,y1] / 그 아래 원본은 x_orig.jpg (같은 400x560, 위치 일치)
const SQ_BARS = [[95,205,336,356],[80,445,346,560]];
const XO = new Image(); XO.src = 'images/x_orig.jpg';
const sqReady = Promise.all([XO.decode().catch(()=>{}), ready]);
// 막대와 겹치는 모자이크 칸만 [x, y, 막대와 겹친 영역 ix,iy,iw,ih]. 막대 중심에서 바깥으로, 두 막대를 번갈아 공개
const SQ_CELLS = (() => {
  const lists = SQ_BARS.map(([a,b,c,d]) => { const cx=(a+c)/2, cy=(b+d)/2, out=[];
    for(const [x,y] of CELLS){ const ix=Math.max(x,a), iy=Math.max(y,b), jx=Math.min(x+CELL,c), jy=Math.min(y+CELL,d);
      if(jx>ix && jy>iy) out.push([x,y,ix,iy,jx-ix,jy-iy]); }
    return out.sort((p,q)=>Math.hypot(p[0]+10-cx,p[1]+10-cy)-Math.hypot(q[0]+10-cx,q[1]+10-cy)); });
  const out = []; for(let k=0;k<Math.max(...lists.map(l=>l.length));k++) lists.forEach(l => l[k] && out.push(l[k]));
  return out;
})();
const sqNorm = s => String(s).toLowerCase().replace(/[\s·.,!?'"~\-]/g,'');

const SpeedQuiz = (() => {
  let root, cv, g, loop = 0, st;
  const key = () => 'sq2_' + (Auth.user ? Auth.user.id : 'anon');
  const store = () => Object.assign({n:0, best:0}, load(key())||{});
  const persist = () => save(key(), {n:st.n, best:st.best});
  const $q = s => root.querySelector(s);

  function stop(){ cancelAnimationFrame(loop); loop = 0; st && (st.phase = 'idle'); }
  function mount(el){
    stop(); root = el; const s = store();
    st = {n:Math.min(s.n,SQ_CELLS.length), best:s.best, combo:0, tries:0, right:0, phase:'idle', deck:[], q:null, fx:null, parts:[]};
    root.innerHTML = `<div class="sq">
      <h3 class="sq-h">⚡ 두근두근 스피드퀴즈</h3>
      <p class="sq-sub">5초 안에 단답을 입력! 정답이면 <b>검은 막대 1칸</b>이 노랗게 번쩍이며 사라져요</p>
      <div class="sq-stage"><canvas width="${W}" height="${H}"></canvas><div class="sq-big"></div></div>
      <div class="sq-hud"><span>🔓 <b data-n></b></span><span>🔥 콤보 <b data-c>0</b></span><span>🏆 최고 <b data-b></b></span><span>🎯 <b data-r>-</b></span></div>
      <div class="sq-prog"><i></i></div>
      <div class="sq-play" hidden>
        <div class="sq-qbox"><span class="sq-cat"></span><p class="sq-q"></p></div>
        <div class="sq-clock"><i></i></div>
        <form class="sq-form" autocomplete="off"><input name="a" placeholder="정답 입력 후 Enter" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">확인</button></form>
        <p class="sq-feed"></p>
      </div>
      <button class="sq-start btn">▶ 시작하기</button></div>`;
    cv = $q('canvas'); g = cv.getContext('2d');
    $q('.sq-start').onclick = begin;
    $q('.sq-form').onsubmit = e => { e.preventDefault(); submit(); };
    sqReady.then(() => { hud(); frame(); });
  }
  function hud(){
    $q('[data-n]').textContent = `${st.n} / ${SQ_CELLS.length}`;
    $q('[data-c]').textContent = st.combo; $q('[data-b]').textContent = st.best;
    $q('[data-r]').textContent = st.tries ? Math.round(st.right/st.tries*100)+'%' : '-';
    $q('.sq-prog i').style.width = st.n/SQ_CELLS.length*100+'%';
  }
  function begin(){
    if(st.n >= SQ_CELLS.length){ st.n = 0; persist(); }
    $q('.sq-start').hidden = true; $q('.sq-play').hidden = true;
    SFX.click(); st.phase = 'count'; hud();
    let c = 3; const big = $q('.sq-big');
    const tick = () => { if(!root.isConnected || st.phase!=='count') return;
      if(c<=0){ big.textContent=''; return nextQ(); }
      big.textContent = c; big.className='sq-big pop'; void big.offsetWidth; SFX.tick(); c--; setTimeout(tick, 650); };
    tick();
  }
  function nextQ(){
    if(st.n >= SQ_CELLS.length) return finish();
    if(!st.deck.length) st.deck = SQ_Q.map((_,i)=>i).sort(()=>Math.random()-.5).filter(i=>i!==st.last);
    st.last = st.deck.pop(); const q = st.q = SQ_Q[st.last];
    st.phase = 'ask'; st.t0 = performance.now(); st.tickAt = 4;
    $q('.sq-play').hidden = false; $q('.sq-cat').textContent = q[0]; $q('.sq-q').textContent = q[1];
    $q('.sq-feed').textContent = ''; const inp = $q('input'); inp.value = ''; inp.disabled = false; inp.focus({preventScroll:true});
    $q('.sq-clock').classList.remove('low');
  }
  function submit(){
    if(st.phase!=='ask') return;
    const v = sqNorm($q('input').value); if(!v) return;
    const q = st.q, ok = [q[2],...(q[3]||[])].some(a => sqNorm(a)===v);
    resolve(ok, performance.now()-st.t0);
  }
  function resolve(ok, ms){
    st.phase = 'fx'; st.tries++; $q('input').disabled = true;
    const feed = $q('.sq-feed'), [cx,cy] = SQ_CELLS[st.n];
    if(ok){
      st.right++; st.combo++; st.best = Math.max(st.best, st.combo);
      st.fx = {kind:'yes', i:st.n, t0:performance.now()};
      feed.innerHTML = `<b class="yes">정답! ${ms<2000?'⚡ 번개같이 빨라요! ':''}</b>`;
      SFX.good(st.combo); typeof fx!=='undefined' && fx.flash('#ffe25966');
      if(st.combo>=2) typeof fx!=='undefined' && fx.combo(st.combo);
      setTimeout(() => burst(cx+CELL/2, cy+CELL/2), 480);
      setTimeout(() => { st.n++; persist(); hud(); }, 480);
    } else {
      st.combo = 0; st.fx = {kind:'no', i:st.n, t0:performance.now()};
      feed.innerHTML = `<b class="no">${ms>=SQ_TIME?'⏰ 시간 초과!':'땡!'} 정답: ${st.q[2]}</b>`;
      SFX.bad(); typeof fx!=='undefined' && fx.flash('#ff3b3066'); cv.classList.remove('shake'); void cv.offsetWidth; cv.classList.add('shake');
    }
    hud(); setTimeout(() => root.isConnected && st.phase==='fx' && nextQ(), ok ? 1250 : 1700);
  }
  function burst(x,y){
    for(let k=0;k<26;k++){ const a = Math.random()*6.28, v = 1.5+Math.random()*4;
      st.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,life:1,c:['★','✦','♥','✨'][k%4]}); }
    if(window.confetti){ const r = cv.getBoundingClientRect();
      confetti({particleCount:40+st.combo*8,spread:80,startVelocity:35,zIndex:100,colors:['#ffe259','#ff6fa5','#fff','#7b4dff'],
        origin:{x:(r.left+x/W*r.width)/innerWidth, y:(r.top+y/H*r.height)/innerHeight}}); }
  }
  function finish(){
    st.phase = 'done'; $q('.sq-play').hidden = true; const b = $q('.sq-start'); b.hidden = false; b.textContent = '🎉 전부 공개! 처음부터 다시';
    SFX.clear(); typeof fx!=='undefined' && fx.confetti({particleCount:200,spread:120,zIndex:100});
  }
  function quit(){ stop(); }
  function frame(){
    if(!root || !root.isConnected) return stop();
    const now = performance.now(), last = Math.min(st.n,SQ_CELLS.length-1), [cx,cy,ix,iy,iw,ih] = SQ_CELLS[last];
    g.drawImage(XB,0,0);                                   // 검은 막대가 그려진 사진
    for(let i=0;i<st.n;i++){ const [x,y] = SQ_CELLS[i]; g.drawImage(XO,x,y,CELL,CELL,x,y,CELL,CELL); }   // 공개된 칸: 원본 픽셀
    g.fillStyle = '#000'; g.strokeStyle = '#2a2a2a'; g.lineWidth = 1;
    for(let i=st.n;i<SQ_CELLS.length;i++){ const [,,x,y,w,h] = SQ_CELLS[i]; g.fillRect(x,y,w,h); g.strokeRect(x+.5,y+.5,w-1,h-1); }
    if(st.phase==='ask' && st.n<SQ_CELLS.length){   // 현재 칸 깜빡임
      const p = .5+.5*Math.sin(now/120); g.strokeStyle = `rgba(255,226,89,${.4+.6*p})`; g.lineWidth = 3; g.strokeRect(ix+1.5,iy+1.5,iw-3,ih-3);
      const left = Math.max(0, SQ_TIME-(now-st.t0)), clock = $q('.sq-clock i');
      clock.style.width = left/SQ_TIME*100+'%'; $q('.sq-clock').classList.toggle('low', left<2000);
      const sec = Math.ceil(left/1000); if(sec<=3 && sec<st.tickAt){ st.tickAt = sec; SFX.tick(); }
      if(left<=0) resolve(false, SQ_TIME);
    }
    if(st.fx){
      const e = now-st.fx.t0, [,,x,y,w,h] = SQ_CELLS[st.fx.i];
      if(st.fx.kind==='yes'){
        if(e<480){ const on = Math.floor(e/80)%2===0;           // 노랗게 번쩍번쩍
          g.save(); g.shadowColor = '#ffe259'; g.shadowBlur = 26; g.fillStyle = on ? '#ffe259' : '#000'; g.fillRect(x-1,y-1,w+2,h+2); g.restore(); }
        else if(e<1000){ g.save(); g.shadowColor = '#ffe259'; g.shadowBlur = 30*(1-(e-480)/520); g.fillStyle = `rgba(255,226,89,${1-(e-480)/520})`; g.fillRect(x,y,w,h); g.restore(); }
      } else if(e<900){ const on = Math.floor(e/110)%2===0 && e<660;   // 오답: 빨갛게 떨다가 다시 검게
        g.fillStyle = on ? '#ff3b30' : '#000'; g.fillRect(x,y,w,h); g.fillStyle = '#fff'; g.font = '900 16px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; if(on) g.fillText('✕',x+w/2,y+h/2+1); }
    }
    st.parts = st.parts.filter(p => p.life>0);
    g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#ffe259';
    for(const p of st.parts){ p.x+=p.vx; p.y+=p.vy; p.vy+=.12; p.life-=.02; g.globalAlpha = Math.max(0,p.life); g.font = `${14+p.life*10}px sans-serif`; g.fillText(p.c,p.x,p.y); }
    g.globalAlpha = 1;
    loop = requestAnimationFrame(frame);
  }
  return {mount, stop:quit};
})();
