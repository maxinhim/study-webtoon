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
const SPR = {hero:'assets/chars/s3_hero.png', foe:'assets/chars/s3_rival.png', foeKO:'assets/chars/s3_rival_ko.png', girl:'assets/chars/s3_girl_full.png', girlWin:'assets/chars/s3_girl_win.png', girlYes:'assets/chars/s3_girl_yes.png', girlNo:'assets/chars/s3_girl_no.png', foeT:[null,null,'assets/chars/s3_rival_t2.png','assets/chars/s3_rival_t3.png','assets/chars/s3_rival_t4.png','assets/chars/s3_rival_t5.png']};

// 시즌 1(교회론·종말론)·시즌 2(계시록)를 모두 해금하면 그만큼 레벨업
// 난이도: 높을수록 어려운 문제·짧은 시간·높은 정반석 레벨·강한 이펙트, 잡으면 은금성 레벨이 더 많이 오름
const TIERS = [
  // sec: 문제 유형별 제한시간(초) [객관식·OX, 초성, 순서·짝맞추기]
  {n:'루키', foe:1, hits:4, sec:[25,40,60], gain:1},
  {n:'프로', foe:20, hits:5, sec:[17,28,42], gain:2},
  {n:'챔피언', foe:40, hits:5, sec:[12,20,30], gain:3},
  {n:'마스터', foe:60, hits:5, sec:[8,14,21], gain:4},
  {n:'전설', foe:99, hits:5, sec:[5,9,14], gain:5}];
// 화마다 문제를 쉬운 것부터 정렬해 난이도 수만큼 나눔 → 난이도끼리 문제가 겹치지 않음
const tierSet = (i, tier) => { const qs = S.stages[i].q.map((q,k)=>[qDiff(q),k,q]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  const n = Math.ceil(qs.length/TIERS.length); return qs.slice((tier-1)*n, tier*n); };
const MAXLV = 99;
// 배틀 BGM: 칩튠 모음집에서 자른 12곡. 같은 화에서는 난이도마다, 같은 난이도에서는 화마다 다른 곡(13화만 1화와 겹침)
const TRACKS = 12;
const trackOf = (i, tier) => (i + (tier-1)*5) % TRACKS + 1;
const TrackBgm = { a:null, cur:0,
  play(n, rate){ if(this.cur !== n){ this.stop(); this.a = new Audio(`assets/bgm/track${String(n).padStart(2,'0')}.m4a`); this.a.loop = true; this.cur = n; }
    this.a.preservesPitch = false; this.a.playbackRate = rate; this.a.volume = Math.min(1, (snd.vol||0)*.75);
    if(!snd.mute && snd.bgm!==false && snd.vol) this.a.play().catch(()=>{}); else this.a.pause(); },
  stop(){ if(this.a){ this.a.pause(); this.a = null; } this.cur = 0; } };
const qDiff = q => q[4] || {o:1, c:1, t:2, s:2, m:2}[q[0]];
const bestTier = i => Score.get('st'+(i+1)) || (Score.ok('s'+(i+1)) ? 1 : 0);
function tierPick(i){
  document.querySelector('.wt-pick')?.remove();
  const best = bestTier(i), m = document.createElement('div'); m.className = 'wt-pick';
  m.innerHTML = `<div class="wt-pickbox"><h3>${i+1}화 · 난이도 선택</h3><p>정반석을 잡을 때마다 은금성 레벨이 올라요 (최대 ${LV(MAXLV)})</p>
    ${TIERS.map((t,k)=>{ const open = k <= best;
      return `<button class="wt-tier t${k+1} ${open?'':'locked'}" ${open?`data-stage="${i}" data-tier="${k+1}"`:'disabled'}>
        <b>${t.n}</b><span>정반석 ${LV(t.foe)} · HP ${t.hits*10} · 객관식 ${t.sec[0]}초</span><em>${open?`승리 시 레벨 +${t.gain}`:'🔒 이전 난이도 격파'}</em></button>`; }).join('')}
    <button class="wt-btn ghost" data-pickx>닫기</button></div>`;
  document.querySelector('.wt-menu').append(m);
}
function heroLv(){
  const done = se => se.eps.every((_,i) => Score.ok(se.sk+(i+1)));
  // 시작 레벨: 시즌 1·2 해금 보너스, 이후 정반석을 잡을 때마다 오른 레벨(점수 'lv'로 저장·랭킹 반영)
  const base = 1 + (done(SERIES.church)?1:0) + (done(SERIES.rev)?1:0);
  const lv = Math.min(MAXLV, Math.max(base, Score.get('lv')||0));
  const hp = Math.min(8, 3 + Math.floor(lv/12)), bonus = Math.min(5, Math.floor(lv/20)), crit = Math.min(.5, lv*.006);
  return {lv, hp, bonus, crit, perks:`HP ${hp*10} · 제한시간 +${bonus}초 · 치명타 ${Math.round(crit*100)}%`};
}
// ---------- Kenney CC0 이펙트·효과음 ----------
[SPR.girlYes, SPR.girlNo].forEach(u => { const im = new Image(); im.src = u; });
const KS = {}; ['impactPunch_heavy_000','impactPunch_medium_001','impactMetal_heavy_002','impactBell_heavy_000','zapThreeToneUp','phaserDown3','lowDown','laser4','powerUp2','threeTone1','select_001','confirmation_001','error_004','click_002']
  .forEach(n => { const a = new Audio(`assets/sfx/kenney/${n}.ogg`); a.preload = 'auto'; KS[n] = a; });
function ks(n, vol=1, delay=0){ if(snd.mute || !snd.vol || !KS[n]) return; setTimeout(()=>{ const a = KS[n].cloneNode(); a.volume = Math.min(1, snd.vol*vol); a.play().catch(()=>{}); }, delay); }
// fx(이미지, 대상, {크기, 색, 시간, 회전, 이동}) : 대상 위에 이펙트 그림을 잠깐 띄움
function fx2(name, target, o={}){
  const host = $('arena'), t = typeof target==='string' ? document.querySelector(target) : target; if(!host || !t) return;
  const r = t.getBoundingClientRect(), hr = host.getBoundingClientRect(), e = document.createElement('img');
  const size = o.size || 200, x = r.left - hr.left + r.width*(o.ax ?? .5) + (o.dx||0), y = r.top - hr.top + r.height*(o.ay ?? .45) + (o.dy||0);
  e.src = `assets/fx/${name}.png`; e.className = 'ar-fx'; e.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--c:${o.color||'#fff'};filter:drop-shadow(0 0 6px ${o.color||'#fff'}) ${o.filter||''}`;
  host.append(e);
  const rot = o.rot ?? Math.random()*360, mv = o.move || [0,0];
  e.animate([{transform:`translate(-50%,-50%) rotate(${rot}deg) scale(${o.from ?? .3})`, opacity:1},
             {transform:`translate(calc(-50% + ${mv[0]}px),calc(-50% + ${mv[1]}px)) rotate(${rot+(o.spin||0)}deg) scale(${o.to ?? 1.4})`, opacity:0}],
            {duration:o.dur||500, delay:o.delay||0, easing:o.ease||'steps(6)', fill:'both'}).onfinish = () => e.remove();
}
function burstFx(target, color, n=6){ for(let k=0;k<n;k++) fx2(k%2?'star_01':'spark_05', target, {size:70+Math.random()*50, color, delay:k*40, move:[(Math.random()-.5)*260,(Math.random()-.5)*200], to:.8, dur:600}); }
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
  const T = TIERS[(G.tier||1)-1];
  const pool = mix(tierSet(i, G.tier||1));
  Object.assign(G, {lv:L.lv, maxHp:L.hp, hearts:L.hp, bonus:L.bonus, crit:L.crit, correct:0, wasOk:Score.ok('s'+(i+1)),
    T, hits:T.hits, sec:T.sec, set:pool, qs:[...pool]});
  BGM.stop();
  ks('zapThreeToneUp',.8);
  blackout(() => { buildArena(i, L); }, () => { SFX.btCrowd(3.2); arIntro(i, L); });
}

// 캐릭터 그림을 작게 줄였다가 키워 도트 느낌으로 (원본 파일은 그대로)
function pixelize(img, w){ const go = () => { if(img.dataset.px) return; const c = document.createElement('canvas'), r = img.naturalHeight/img.naturalWidth;
  c.width = w; c.height = Math.round(w*r); const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(img,0,0,c.width,c.height);
  img.dataset.px = 1; img.src = c.toDataURL(); };
  img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, {once:true}); }
function buildArena(i, L){
  // 경기장 그림 한 장(세로)을 무대로 쓰고, 캐릭터는 그림 속 원형 무대 위 좌표(%)에 세움
  $('qbody').innerHTML = `<div id="arena" class="arena v6 t${G.tier||1}">
    <div class="ar-blur"></div>
    <div class="ar-stage" id="arWorld">
      <div class="ar-board"><b>은금성 <em>VS</em> 정반석</b></div>
      <div class="ar-hang"><small>선지서 아레나 · ${G.T.n}</small><b>${S.stages[i].title}</b></div>
      <i class="ar-shadow foe"></i><i class="ar-shadow me"></i>
      <div class="ar-mon foe sprite ${(G.tier||1)>1?'aura':''}" id="foe"><div class="ar-tierbadge t${G.tier||1}"><small>난이도</small>${G.T.n}</div><img src="${SPR.foeT[G.tier||1]||SPR.foe}" alt="정반석"></div>
      <div class="ar-girl full" id="girl"><div class="ar-gsay" id="gsay"><b>한서연</b>둘 다 힘내!</div><img src="${SPR.girl}" alt="한서연"><span class="ar-gname">한서연 ❤</span></div>
      <div class="ar-mon me sprite" id="hero"><img src="${SPR.hero}" alt="은금성"></div>
    </div>
    <div class="ar-flashes" id="arFlashes"></div>
    <div class="ar-card foe"><b>정반석</b><small> ${LV(G.T.foe)}</small>${hpBar('foehp',1)}<span id="foeHpTxt">${G.hits*10}/ ${G.hits*10}</span></div>
    <div class="ar-card me"><b>은금성</b><small id="meLv"> ${LV(L.lv)}</small>${hpBar('mehp',1)}<span id="hearts">${L.hp*10}/ ${L.hp*10}</span><div class="ar-xp"><i id="clock2"></i></div></div>
    <div class="ar-top"><span>점수 <b id="score">0</b></span><span id="arTurn">1턴</span><button data-menu>도망치기 ✕</button></div>
    <div class="ar-bubble" id="arBubble"><p class="ar-log">관중석이 술렁인다…</p></div>
    <div class="ar-dlg" id="arDlg"><p class="ar-log me">은금성: "서연 선배, 보고 계시죠…"</p></div>
  </div>`;
  document.querySelectorAll('.ar-mon img').forEach(im => pixelize(im, im.closest('.aura') ? 320 : 220));
  const fl = $('arFlashes'); for(let k=0;k<14;k++){ const s = document.createElement('i'); s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*45}%;animation-delay:${Math.random()*3}s`; fl.append(s); }
}
function arSay(lines, after){
  // 대화창에 한 줄씩 타자 치듯 출력 (레트로 RPG 느낌)
  const box = $('arBubble'); if(!box) return; let n = 0;
  const step = () => { if(!$('arBubble')) return;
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
    if(G){ G.track = trackOf(i, G.tier||1); G.rate = 1 + ((G.tier||1)-1)*.04; BGM.stop(); TrackBgm.play(G.track, G.rate); }
    fx2('flare_01','#foe',{size:300,color:'#ffe259',to:2,dur:700}); fx2('circle_02','#foe',{size:180,color:'#8fd3ff',to:2.2,dur:700,delay:100});
    ks('threeTone1',.7);
    arSay([`${G.T.n} 정반석(${LV(G.T.foe)})이 승부를 걸어 왔다!`, `은금성 ${LV(L.lv)}  ${L.perks}`, `가라, 은금성!`], ()=>ask());
  }, 3300);
}

function battleAsk(k, q, kind, body){
  if(!$('arena')) return;
  $('arTurn').textContent = `${G.n+1}턴`;
  { const gi = $('girl') && $('girl').querySelector('img'); if(gi) gi.src = SPR.girl; }
  ['foe','hero'].forEach(id=>$(id).classList.remove('hit','lunge'));
  $('arDlg').classList.remove('answered'); ks('select_001',.6);
  $('arBubble').innerHTML = `<p class="ar-log foe">정반석: "${pick(BT.ask)}"</p><span class="kind">${kind}</span><h3>${q[1]}</h3>`;
  $('arBubble').classList.remove('pop'); void $('arBubble').offsetWidth; $('arBubble').classList.add('pop');
  $('gsay').innerHTML = `<b>한서연</b>${pick(['금성아, 침착하게!','만화 내용 떠올려 봐!','할 수 있어!','반석아, 살살 해~'])}`;
  $('arDlg').innerHTML = `
    <p class="ar-log me">은금성의 답은?</p>
    <div class="ar-row">
      <div class="ar-opts t-${q[0]}">${body}</div>
      <div class="ar-info"><b>명중 ${G.correct}/${G.hits}</b><p>${kind}</p><p class="r ar-sec"><b id="secLeft">${Math.ceil(G.max)}</b>초</p><div class="timer"><i id="clock"></i></div></div>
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
    const foe = Math.max(0, 1 - G.correct/G.hits);
    log = `은금성의 ${pick(BT.atk)}!${crit?' 치명타 정독!!':''}  정반석: "${foe<=0?'으아악… 내가 지다니!':pick(BT.hurt)}"`;
    SFX.btAtk(); ks('laser4',.5); $('hero').classList.add('lunge');
    fx2('trace_04','#hero',{size:260,color:'#ffe259',ax:.85,ay:.2,rot:-55,move:[220,-160],from:.6,to:1.2,dur:300});
    setTimeout(()=>{ if(!$('foe')) return; $('foe').classList.add('hit');
      ks(crit?'impactMetal_heavy_002':'impactPunch_heavy_000');
      fx2('slash_02','#foe',{size:280,color:crit?'#ff4f7b':'#fff',rot:-30,from:.5,to:1.3,dur:350});
      fx2('circle_02','#foe',{size:200,color:'#ffe259',to:2,dur:450,delay:60});
      burstFx('#foe', crit?'#ff4f7b':'#ffe259', crit?10:6);
      if(crit){ fx2('spark_06','#foe',{size:360,color:'#b98cff',rot:0,ay:.2,from:1,to:1.1,dur:450,ease:'steps(3)'}); fx2('star_06','#foe',{size:320,color:'#fff',to:2.4,dur:500}); ks('zapThreeToneUp',.7,80); } arSet('foehp',foe); arPop('#foe',(crit?'치명타 ':'')+'-10','foe'); $('foeHpTxt').textContent = `${Math.max(0,G.hits-G.correct)*10}/ ${G.hits*10}`;
      if(crit){ fx.flash('#fff'); $('arena').classList.add('quake'); setTimeout(()=>$('arena') && $('arena').classList.remove('quake'),400); }
      SFX.btCheer(); }, 280);
  } else {
    G.combo = 0; G.hearts--;
    const me = G.hearts/G.maxHp;
    log = `정반석의 ${msg==='시간 초과!'?'시간 압박':pick(BT.foeAtk)}!  정반석: "${G.hearts?pick(BT.taunt):'KO다! 서연 선배는 내 거!'}"`;
    SFX.btFoeAtk(); ks('error_004',.7); $('foe').classList.add('lunge');
    fx2('trace_04','#foe',{size:240,color:'#ff6a3d',ax:.2,ay:.4,rot:125,move:[-240,180],from:.6,to:1.2,dur:300});
    const tp = G.tier||1, pw = 1 + (tp-1)*.25, tc = ['#ff6a3d','#ff6a3d','#ff3b30','#b04bff','#ffd000'][tp-1];
    setTimeout(()=>{ if(!$('hero')) return; $('hero').classList.add('hit');
      ks('impactPunch_medium_001'); ks('lowDown',.6,150);
      fx2('scorch_01','#hero',{size:300*pw,color:tc,ay:.35,to:1.6,dur:550});
      if(tp>=2) fx2('circle_05','#hero',{size:260*pw,color:tc,to:2.2,dur:500,delay:80});
      if(tp>=3){ $('arena').classList.add('quake'); setTimeout(()=>$('arena') && $('arena').classList.remove('quake'),300+tp*80); ks('impactMetal_heavy_002',.5,60); }
      if(tp>=4){ fx2('magic_02','#hero',{size:340*pw,color:tc,spin:180,to:1.8,dur:700}); burstFx('#hero',tc,tp*3); }
      if(tp>=5){ fx2('flare_01','#hero',{size:520,color:'#fff4a0',to:2.4,dur:600}); fx.flash('#ffd000'); ks('zapThreeToneUp',.6,120); }
      fx2('slash_02','#hero',{size:300,color:'#ff3b30',rot:140,ay:.35,from:.5,to:1.3,dur:350});
      fx2('smoke_04','#hero',{size:240,color:'#999',ay:.5,to:1.8,dur:800,delay:120,ease:'ease-out'}); arSet('mehp',me); arPop('#hero','-'+Math.round(100/G.maxHp),'me');
      $('hearts').textContent = `${G.hearts*10}/ ${G.maxHp*10}`; SFX.btDrain(); fx.flash('#ff1744'); SFX.btBoo(); }, 280);
  }
  const bl = $('arBubble').querySelector('.ar-log'); bl.textContent = log; bl.className = 'ar-log '+(ok?'me':'foe');
  // 답을 고르면 선택지 창을 접고 해설과 '다음' 버튼을 그 자리에 보여 줌 (스크롤 없이 진행)
  const turn = G.n;
  setTimeout(()=>{ const dlg = $('arDlg'); if(!dlg || !$('feed') || !G || G.n!==turn) return;
    dlg.classList.add('answered');
    $('gsay').innerHTML = `<b>한서연</b>${ok?pick(BT.cheer):pick(BT.sigh)}<p>${q[3]}</p>`;
    $('girl').querySelector('img').src = ok ? SPR.girlYes : SPR.girlNo; $('girl').classList.remove('react'); void $('girl').offsetWidth; $('girl').classList.add('react', ok?'yes':'no'); $('girl').classList.remove(ok?'no':'yes');
    $('feed').innerHTML = `<div class="ar-say ${ok?'yes':'no'}"><div><b>${ok?'정답! 공격 성공':'오답… 반격당했다'}</b>
      ${ok?`<p>정반석에게 10 데미지!</p>`:`<p class="ans">정답: ${right}</p>`}<p class="m-only">${q[3]}</p></div>
      <button type="button" class="ar-next" data-next>${G.hearts && G.correct<G.hits?'다음 턴 ▶':'결과 보기 ▶'}</button></div>`;
    dlg.scrollTop = 0; document.querySelector('[data-next]').focus({preventScroll:true}); ks(ok?'confirmation_001':'click_002',.6); }, 600);
}

function battleEnd(i, win, pts, score, hearts, maxHp, st={}){
  const ko = win && pts>=PASS, next = i<S.stages.length-1, miss = maxHp-hearts;
  const grade = !win ? 'F' : miss===0 ? 'S' : miss===1 ? 'A' : 'B';
  BGM.stop(); TrackBgm.stop();
  if(!$('arena')) return;
  const a = $('arena'); a.classList.add(ko?'win':win?'draw':'lose');
  if(ko){ const fi = $('foe').querySelector('img'); fi.src = SPR.foeKO; delete fi.dataset.px; pixelize(fi, 240); $('foe').classList.remove('aura'); $('foe').classList.add('ko'); } if(!win) $('hero').classList.add('down');
  setTimeout(()=>{ ko ? (SFX.btWin(), SFX.btCrowd(2.5), ks('powerUp2',.7,700)) : (SFX.btFaint(), ks('phaserDown3',.8)); }, 300);
  const loser = ko ? '#foe' : !win ? '#hero' : null;
  if(loser){ ks('impactBell_heavy_000',.6); for(let k=0;k<4;k++) fx2('smoke_04',loser,{size:220,color:'#bbb',dx:(k-1.5)*50,ay:.7,move:[(k-1.5)*40,-120],to:1.8,dur:1100,delay:k*120,ease:'ease-out'});
    fx2('twirl_01',loser,{size:160,color:'#ffe259',ay:.1,spin:720,from:1,to:1,dur:1600,ease:'linear'}); }
  if(ko) setTimeout(()=>{ for(let k=0;k<8;k++) fx2('symbol_01','#girl',{size:60,color:'#ff6fa5',rot:0,move:[(Math.random()-.5)*200,-80-Math.random()*120],from:.6,to:1.2,dur:1200,delay:k*150,ease:'ease-out'}); }, 500);
  const say = !win ? '금성아, 괜찮아? 만화 한 번 더 보고 다시 붙어 보자.' : ko ? `금성아, ${i+1}화 완벽했어. 오늘 진짜 멋있다!` : `아깝다! ${PASS}점 넘으면 반석이 KO야. 한 번만 더!`;
  $('girl').querySelector('img').src = ko ? SPR.girlYes : SPR.girlNo;
  $('girl').classList.add('react', ko?'yes':'no');
  // 정반석을 잡을 때마다 레벨업(최대 99), 처음 잡은 난이도면 다음 난이도 열림
  const T = TIERS[(st.tier||1)-1], prevBest = bestTier(i);
  const oldLv = st.lv||1, nl = ko ? Math.min(MAXLV, oldLv + T.gain) : oldLv, up = nl > oldLv;
  if(ko){ arSet('foehp',0); $('foeHpTxt').textContent = `0/ ${(st.hits||TIERS[(st.tier||1)-1].hits)*10}`; Score.set('lv', nl); Score.addPts(T.gain*PT_PER_LV); if((st.tier||1) > prevBest) Score.set('st'+(i+1), st.tier||1); }
  const newTier = ko && (st.tier||1) > prevBest && (st.tier||1) < TIERS.length;
  $('gsay').innerHTML = `<b>한서연</b>${say}`;
  $('arBubble').innerHTML = `<p class="ar-log foe">정반석: "${ko?'으윽… 서연 선배… 오늘은 금성이가 멋있네요…':!win?'봤죠, 선배? 이게 제 실력입니다!':'휴… 겨우 버텼다!'}"</p>`;
  $('arDlg').innerHTML = `<p class="ar-log">${!win?'은금성은 눈앞이 캄캄해졌다…':ko?'정반석이 쓰러졌다! 관중석이 들썩인다!':'정반석이 간신히 버텼다!'}</p>`;
  // ---------- 라운드 결과 모달 ----------
  const tier = st.tier||1, unlock = [ko&&!st.wasOk&&next?`${i+2}화 해금!`:'', newTier?`${TIERS[tier].n} 난이도 열림!`:''].filter(Boolean);
  const btns = ko ? `${tier<TIERS.length?`<button class="ar-next" data-stage="${i}" data-tier="${tier+1}">${TIERS[tier].n} 도전 ▶</button>`:''}<button class="ar-next ${tier<TIERS.length?'ghost':''}" data-stage="${i}" data-tier="${tier}">한 번 더 (레벨 +${T.gain} · ${(T.gain*PT_PER_LV).toLocaleString()}점)</button>${next?`<a class="ar-next ghost" href="${S.page(i+2)}">${i+2}화 읽기</a>`:''}`
    : `<button class="ar-next" data-stage="${i}" data-tier="${tier}">재도전</button><a class="ar-next ghost" href="${S.page(i+1)}">${i+1}화 다시 읽기</a>`;
  const m = document.createElement('div'); m.className = `ar-result ${ko?'win':'lose'}`; m.id = 'arResult';
  m.innerHTML = `<div class="rs-rays"></div><div class="rs-box">
    <div class="rs-ribbon">${ko?'ROUND CLEAR!':'ROUND FAILED'}</div>
    <h2>${ko?'정반석 KO! 승리':!win?'은금성 KO… 패배':'판정 실패'}</h2>
    <p class="rs-sub">${S.stages[i].title} · <span class="rs-tier t${tier}">${T.n}</span> (정반석 ${LV(T.foe)})</p>
    <div class="rs-row"><div class="grade ${win?'':'f'}">${grade}</div>
      <ul><li><span>명중</span><b>${st.correct||0} / ${st.hits||T.hits}</b></li><li><span>남은 HP</span><b>${hearts*10} / ${maxHp*10}</b></li><li><span>게임 점수</span><b>${score.toLocaleString()}</b></li>${ko?`<li><span>총점</span><b>${Score.pts().toLocaleString()} (+${(T.gain*PT_PER_LV).toLocaleString()})</b></li>`:''}</ul></div>
    <div class="rs-exp"><div class="rs-lv"><small>은금성</small><b id="rsLv">${LV(oldLv)}</b></div>
      <div class="rs-bar"><i id="rsFill"></i><em id="rsExp">${ko?(oldLv>=MAXLV?'MAX':`EXP +${T.gain*100}`):`승리하면 레벨 +${T.gain}`}</em></div></div>
    ${unlock.length?`<p class="rs-unlock">🔓 ${unlock.join(' · ')}</p>`:''}
    <p class="rs-say">한서연: "${say}"</p>
    <div class="ar-endbtn">${btns}<button class="ar-next ghost" data-menu>목록으로</button></div></div>
    <div class="rs-lvup" id="rsLvup"><b>LEVEL UP!</b><span id="rsLvupTo"></span></div>`;
  setTimeout(()=>{ if(!$('arena')) return; $('arena').append(m); requestAnimationFrame(()=>m.classList.add('on')); ks(ko?'confirmation_001':'error_004',.7);
    const fill = $('rsFill'); let lv = oldLv;
    if(!ko){ setTimeout(()=>{ if($('rsFill')) fill.style.width = Math.round((st.correct||0)/(st.hits||T.hits)*100)+'%'; }, 500); return; }
    if(lv >= MAXLV){ fill.style.width = '100%'; return; }
    // 레벨이 오를 때마다 경험치 바가 한 번씩 꽉 차고 LEVEL UP 연출
    const stepUp = () => { if(!$('rsFill')) return;
      fill.style.transition = 'width .7s cubic-bezier(.3,.8,.3,1)'; fill.style.width = '100%'; ks('zapThreeToneUp',.35);
      setTimeout(()=>{ if(!$('rsFill')) return; lv++; $('rsLv').textContent = LV(lv); $('rsLv').classList.remove('pop'); void $('rsLv').offsetWidth; $('rsLv').classList.add('pop');
        const L = $('rsLvup'); $('rsLvupTo').textContent = `${LV(lv-1)} → ${LV(lv)}`; L.classList.remove('show'); void L.offsetWidth; L.classList.add('show');
        ks('powerUp2',.8); fx.flash('#fff6c4'); fx.confetti({particleCount:90, spread:100, startVelocity:38, origin:{x:.5, y:.45}, colors:['#ffd000','#fff','#ff6fa5']});
        if($('meLv')){ $('meLv').textContent = ' '+LV(lv); $('meLv').parentNode.classList.add('lvup'); }
        if(lv < nl){ fill.style.transition = 'none'; fill.style.width = '0%'; setTimeout(stepUp, 650); }
        else { fill.style.transition = 'none'; fill.style.width = '100%'; $('rsExp').textContent = lv>=MAXLV ? 'MAX' : `${LV(oldLv)} → ${LV(nl)}`; } }, 750); };
    setTimeout(stepUp, 700);
  }, 1600);
}
