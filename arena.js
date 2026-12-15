// ---------- 선지서 아레나: 은금성 vs 정반석, 한서연 쟁탈전 ----------
// 퀴즈 버튼 → 검은 화면 → 관중석에서 경기장으로 카메라가 내려오며 배틀 시작.
// quiz_game.js 의 G(게임 상태), ask/next/finish 와 quiz.js 의 SFX 를 씁니다.
const BT = {
  ask:['금성아, 이것도 모르면 서연 선배 옆자리는 내 거다!','받아라, 기말 출제 공격!','이건 절대 못 맞히지?','나 어젯밤 소선지서 다 외웠다고!','선배~ 제가 이기는 거 보세요!','관중 여러분, 제 문제 들어갑니다!'],
  atk:['성구 직격','정독 빔','대조표 슬래시','기말 답안 러시','초성 펀치','핵심 요약 킥','밑줄 쫙 레이저'],
  hurt:['크윽… 제법인데?','말도 안 돼!','어떻게 그걸…!','아직 안 끝났어!','안경 바꾸더니 사람이 변했어!'],
  foeAtk:['함정 선지','오답 카운터','헷갈리게 하기','윙크 교란'],
  taunt:['하하! 서연 선배, 보셨죠?','땡! 다시 정독하고 와!','금성아, 안경만 바꾼다고 되냐?','관중들도 내 편이야!'],
  cheer:['금성아, 잘했어!','정확해!','오~ 정독했네?','멋있다, 은금성!'],
  sigh:['아깝다… 다시 보자.','이건 만화에 나왔잖아~','괜찮아, 다음 거 맞히자!']
};
const SPR = {hero:'assets/chars/s3_hero.png', foe:'assets/chars/s3_rival.png', foeKO:'assets/chars/s3_rival_ko.png', girl:'assets/chars/s3_girl.png', girlWin:'assets/chars/s3_girl_win.png'};

// 시즌 1(교회론·종말론)·시즌 2(계시록)를 모두 해금하면 그만큼 레벨업
function heroLv(){
  const done = se => se.eps.every((_,i) => Score.ok(se.sk+(i+1)));
  const lv = 1 + (done(SERIES.church)?1:0) + (done(SERIES.rev)?1:0);
  return {lv, hp:[3,4,5][lv-1], bonus:[0,5,10][lv-1], crit:[0,.2,.35][lv-1],
    perks:['기본 능력치',
      '시즌 1 해금 보너스: HP 4칸 · 제한시간 +5초 · 치명타 20%',
      '시즌 1·2 해금 보너스: HP 5칸 · 제한시간 +10초 · 치명타 35%'][lv-1]};
}
const hpCol = r => r>.5 ? '#2ecc71' : r>.2 ? '#f5c400' : '#ff3b30';
const hpBar = (id, r) => `<div class="ar-hp"><small>HP</small><div><i id="${id}" style="width:${r*100}%;background:${hpCol(r)}"></i></div></div>`;
function arSet(id, r){ const e = $(id); if(e){ e.style.width = Math.max(0,r)*100+'%'; e.style.background = hpCol(r); } }
function arPop(sel, text, cls){ const host = document.querySelector(sel); if(!host) return;
  const e = document.createElement('b'); e.className = 'ar-dmg '+cls; e.textContent = text; host.append(e); setTimeout(()=>e.remove(),1100); }
function blackout(mid, done){
  const b = document.createElement('div'); b.className = 'ar-black'; document.body.append(b);
  requestAnimationFrame(()=>b.classList.add('on'));
  setTimeout(()=>{ mid(); b.classList.remove('on'); setTimeout(()=>{ b.remove(); done && done(); },650); },650);
}

function battleStart(i){
  const L = heroLv();
  Object.assign(G, {lv:L.lv, maxHp:L.hp, hearts:L.hp, bonus:L.bonus, crit:L.crit, correct:0});
  BGM.stop();
  blackout(() => { buildArena(i, L); }, () => { SFX.btCrowd(3.2); arIntro(i, L); });
}

// 캐릭터 그림을 작게 줄였다가 키워 도트 느낌으로 (원본 파일은 그대로)
function pixelize(img, w){ const go = () => { if(img.dataset.px) return; const c = document.createElement('canvas'), r = img.naturalHeight/img.naturalWidth;
  c.width = w; c.height = Math.round(w*r); const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(img,0,0,c.width,c.height);
  img.dataset.px = 1; img.src = c.toDataURL(); };
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, {once:true}); }
function buildArena(i, L){
  $('qbody').innerHTML = `<div id="arena" class="arena">
    <div class="ar-world has-bg" id="arWorld">
      <div class="ar-roof"><i></i><i></i><i></i><i></i></div>
      <div class="ar-board"><small>선지서 아레나 · 기말 리그 ${i+1}라운드</small><b>은금성 <em>VS</em> 정반석</b><span>${S.stages[i].title}</span></div>
      <div class="ar-stands"><div class="ar-crowd"></div><div class="ar-banner l">금성 화이팅!</div><div class="ar-banner r">반석 사랑해 ♥</div></div>
      <div class="ar-vip"><img src="${SPR.girl}" alt="한서연"><b>한서연</b><i>❤</i></div>
      <div class="ar-field">
        <div class="ar-lines"></div><div class="ar-emblem">📖</div>
        <div class="ar-pad foe"></div><div class="ar-pad me"></div>
        <div class="ar-mon foe sprite" id="foe"><img src="${SPR.foe}" alt="정반석"></div>
        <div class="ar-mon me sprite" id="hero"><img src="${SPR.hero}" alt="은금성"></div>
        <div class="ar-card foe"><b>정반석</b><small>:L${i+1}</small>${hpBar('foehp',1)}</div>
        <div class="ar-card me"><b>은금성</b><small>:L${L.lv}</small>${hpBar('mehp',1)}<span id="hearts">${L.hp*10}/ ${L.hp*10}</span><div class="ar-xp"><i id="clock2"></i></div></div>
      </div>
    </div>
    <div class="ar-flashes" id="arFlashes"></div>
    <div class="ar-top"><span>점수 <b id="score">0</b></span><span id="arTurn">1 / ${G.qs.length}턴</span><button data-menu>도망치기 ✕</button></div>
    <div class="ar-dlg" id="arDlg"><p class="ar-log">관중석이 술렁인다…</p></div>
  </div>`;
  document.querySelectorAll('.ar-mon img').forEach(im => pixelize(im, 200));
  const fl = $('arFlashes'); for(let k=0;k<14;k++){ const s = document.createElement('i'); s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*45}%;animation-delay:${Math.random()*3}s`; fl.append(s); }
}

function arSay(lines, after){
  // 대화창에 한 줄씩 타자 치듯 출력 (레트로 RPG 느낌)
  const box = $('arDlg'); if(!box) return; let n = 0;
  const step = () => { if(!$('arDlg')) return;
    if(n >= lines.length) return after && after();
    const p = document.createElement('p'); p.className = 'ar-log'; box.innerHTML = ''; box.append(p);
    const t = lines[n++]; let c = 0;
    const iv = setInterval(()=>{ p.textContent = t.slice(0, ++c); if(c%2) SFX.btBlip(); if(c>=t.length){ clearInterval(iv); setTimeout(step, 650); } }, 28);
  };
  step();
}

function arIntro(i, L){
  $('arWorld').classList.add('intro');
  setTimeout(()=>{ $('arena') && $('arena').classList.add('ready');
    if(!snd.mute && snd.bgm!==false && snd.vol){ BGM.song('battle'); BGM.start(snd.vol); }
    arSay([`정반석이 승부를 걸어 왔다!`, `은금성 Lv.${L.lv}  ${L.perks}`, `가라, 은금성!`], ()=>ask());
  }, 3300);
}

function battleAsk(k, q, kind, body){
  if(!$('arena')) return;
  $('arTurn').textContent = `${G.n+1} / ${G.qs.length}턴`;
  ['foe','hero'].forEach(id=>$(id).classList.remove('hit','lunge'));
  $('arDlg').innerHTML = `
    <div class="ar-msg"><p class="ar-log foe">정반석: "${pick(BT.ask)}"</p><h3>${q[1]}</h3></div>
    <div class="ar-row">
      <div class="ar-opts t-${q[0]}">${body}</div>
      <div class="ar-info"><b>${G.n+1}/${G.qs.length}</b><p>문제타입</p><p class="r">/${kind}</p><div class="timer"><i id="clock"></i></div></div>
    </div>
    <div id="feed"></div>`;
  runClock();
}

function battleAnswer(ok, msg){
  const q = G.qs[G.n], right = {c:()=>q[2][0], o:()=>q[2]?'O':'X', t:()=>q[2], s:()=>q[2].join(' → '), m:()=>q[2].map(p=>p.join(' – ')).join(', ')}[q[0]]();
  let log;
  if(ok){
    G.correct++; G.combo++;
    const crit = Math.random() < G.crit, pts = 100 + Math.round(G.time)*5 + (G.combo-1)*50 + (crit?100:0);
    G.score += pts; $('score').textContent = G.score.toLocaleString();
    const foe = 1 - G.correct/G.qs.length;
    log = `은금성의 ${pick(BT.atk)}!${crit?' 치명타 정독!!':''}  정반석: "${foe<=0?'으아악… 내가 지다니!':pick(BT.hurt)}"`;
    SFX.btAtk(); $('hero').classList.add('lunge');
    setTimeout(()=>{ if(!$('foe')) return; $('foe').classList.add('hit'); arSet('foehp',foe); arPop('#foe',(crit?'치명타 ':'')+'-'+Math.round(100/G.qs.length),'foe');
      if(crit){ fx.flash('#fff'); $('arena').classList.add('quake'); setTimeout(()=>$('arena') && $('arena').classList.remove('quake'),400); }
      SFX.btCheer(); }, 280);
  } else {
    G.combo = 0; G.hearts--;
    const me = G.hearts/G.maxHp;
    log = `정반석의 ${msg==='시간 초과!'?'시간 압박':pick(BT.foeAtk)}!  정반석: "${G.hearts?pick(BT.taunt):'KO다! 서연 선배는 내 거!'}"`;
    SFX.btFoeAtk(); $('foe').classList.add('lunge');
    setTimeout(()=>{ if(!$('hero')) return; $('hero').classList.add('hit'); arSet('mehp',me); arPop('#hero','-'+Math.round(100/G.maxHp),'me');
      $('hearts').textContent = `${G.hearts*10}/ ${G.maxHp*10}`; SFX.btDrain(); fx.flash('#ff1744'); SFX.btBoo(); }, 280);
  }
  $('arDlg').querySelector('.ar-log').textContent = log;
  $('arDlg').querySelector('.ar-log').className = 'ar-log '+(ok?'me':'foe');
  $('feed').innerHTML = `<div class="ar-say ${ok?'yes':'no'}"><img src="${SPR.girl}" alt=""><div><b>한서연: ${ok?pick(BT.cheer):pick(BT.sigh)}</b>
      ${ok?'':`<p class="ans">정답: ${right}</p>`}<p>${q[3]}</p></div></div>
    <button type="button" class="ar-next" data-next>${G.hearts?(G.n+1<G.qs.length?'다음 턴 ▶':'결과 보기 ▶'):'결과 보기 ▶'} <kbd>Enter</kbd></button>`;
  document.querySelector('[data-next]').focus({preventScroll:true});
}

function battleEnd(i, win, pts, score, hearts, maxHp){
  const ko = win && pts>=PASS, next = i<S.stages.length-1, miss = maxHp-hearts;
  const grade = !win ? 'F' : miss===0 ? 'S' : miss===1 ? 'A' : 'B';
  BGM.stop();
  if(!$('arena')) return;
  const a = $('arena'); a.classList.add(ko?'win':win?'draw':'lose');
  if(ko){ const fi = $('foe').querySelector('img'); fi.src = SPR.foeKO; delete fi.dataset.px; pixelize(fi, 240); $('foe').classList.add('ko'); } if(!win) $('hero').classList.add('down');
  setTimeout(()=>{ ko ? (SFX.btWin(), SFX.btCrowd(2.5)) : SFX.btFaint(); }, 300);
  const say = !win ? '금성아, 괜찮아? 만화 한 번 더 보고 다시 붙어 보자.' : ko ? `금성아, ${i+1}화 완벽했어. 오늘 진짜 멋있다!` : `아깝다! ${PASS}점 넘으면 반석이 KO야. 한 번만 더!`;
  $('arDlg').innerHTML = `
    <p class="ar-log">${!win?'은금성은 눈앞이 캄캄해졌다…':ko?'정반석이 쓰러졌다! 관중석이 들썩인다!':'정반석이 간신히 버텼다!'}</p>
    <div class="ar-end"><div class="grade ${win?'':'f'}">${grade}</div><img src="${ko?SPR.girlWin:SPR.girl}" alt="한서연"><div><b>한서연: "${say}"</b>
      <p>${i+1}화 배틀 <b>${pts}점</b> · ${ko?'해금 조건 달성! 한서연 호감도 상승 ❤':`${PASS}점 이상이어야 해금돼요.`}</p><p>게임 점수 ${score.toLocaleString()}</p></div></div>
    <div class="ar-endbtn">${ko && next?`<a class="ar-next" href="${S.page(i+2)}">${i+2}화 읽으러 가기 ▶</a>`:ko?`<a class="ar-next" href="#quiz">다른 시리즈 퀴즈 ▶</a>`:`<button class="ar-next" data-stage="${i}">재도전</button><a class="ar-next ghost" href="${S.page(i+1)}">${i+1}화 다시 읽기</a>`}
    <button class="ar-next ghost" data-menu>목록으로</button></div>`;
}
