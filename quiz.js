// 해금 퀴즈 게임. index.html의 $, allRead, passed, save, load 를 사용합니다.
// 문제 형식: ['c',질문,[보기…(첫 번째가 정답)],해설] / ['o',문장,참거짓,해설] / ['t',초성힌트 질문,정답,해설]
//            ['s',질문,[올바른 순서],해설] / ['m',질문,[[왼쪽,오른쪽]…],해설]
const STAGES = [
 {boss:'👹', name:'황제 숭배의 압박', title:'1화 · 첫 번째 환상', q:[
  ['c','사도 요한이 유배되어 계시를 받은 곳은?',['밧모섬','구브로섬','그레데섬','멜리데섬'],'밧모섬에서, 주의 날에 받았습니다.'],
  ['c','일곱 금 촛대가 뜻하는 것은?',['일곱 교회, 곧 전체 교회','일곱 천사, 곧 교회를 지키는 수호자','일곱 재앙, 곧 마지막 심판의 순서','일곱 산'],'어두운 세상에 빛을 비추는 교회입니다.'],
  ['c','부활하신 주님이 가졌다고 하신 열쇠는?',['사망과 음부의 열쇠','성전 창고와 제사장의 열쇠','로마 성문과 도시의 열쇠','에덴의 열쇠'],'"두려워하지 말라" 하시며 말씀하셨습니다.'],
  ['o','일곱 편지의 "그리스도의 호칭"은 1장의 환상 묘사에서 가져온 것이다.',true,'교회 사정에 맞춘 처방처럼 투영됩니다.'],
  ['o','"이기는 자"는 칼을 들고 로마와 싸워 이긴 사람이다.',false,'어린 양의 피와 증언의 말씀으로 견뎌낸 성도입니다.'],
  ['t','일곱 교회 중 첫 번째 교회는? (초성: ㅇㅂㅅ)','에베소','에베소 → 서머나 → 버가모 … 순서입니다.'],
  ['s','일곱 편지의 7단계 틀을 순서대로 누르세요',['수신 교회','그리스도의 호칭','칭찬','책망','권면','들으라','이기는 자 약속'],'모든 편지가 같은 형식을 따릅니다.'],
  ['m','교차대칭의 짝을 맞추세요',[['에베소','라오디게아'],['서머나','빌라델비아']],'양 끝(a)은 정체성 상실의 위기, 그 안쪽(b)은 박해 속의 신실함입니다.']
 ]},
 {boss:'🗿', name:'짐승의 보좌', title:'2화 · 두 번째 환상', q:[
  ['c','4~5장의 중심 장면은?',['하늘 보좌','큰 성 바벨론','일곱 대접','새 예루살렘'],'전체를 지휘하는 하늘 본부입니다.'],
  ['c','금 대접의 향이 뜻하는 것은?',['성도들의 기도','천사들이 부르는 새 노래','황제에게 바치는 제물의 향','심판의 연기'],'땅의 기도가 하늘에 올라갑니다.'],
  ['c','이십사 장로가 상징하는 것은?',['신구약을 합한 전체 교회','24명의 왕이 다스리는 하늘 나라','24시간','로마 원로원 의원 같은 지도자'],'12지파 + 12사도입니다.'],
  ['o','"이 일 후에"(4:1)는 미래 사건의 시간표를 뜻한다.',false,'환상과 논리의 순서입니다.'],
  ['o','녹보석 같은 무지개는 보호와 새 창조를 떠올리게 한다.',true,'보석의 광채는 황제를 초월하는 영광입니다.'],
  ['t','"마땅히" 일어날 일의 헬라어는? (초성: ㄷㅇ)','데이','하나님의 신적 필연성과 주권을 담습니다.'],
  ['s','5장의 흐름을 순서대로 누르세요',['인봉한 두루마리','요한이 크게 욺','유다 지파의 사자 선포','죽임 당한 어린 양 등장','새 노래'],'사자라 들었는데 보니 어린 양입니다.'],
  ['m','짝을 맞추세요',[['일곱 등불','성령의 선교 사역'],['유리 바다','하늘 성전의 영광'],['번개와 우레','심판주의 위엄']],'상징은 모두 하늘 성전을 가리킵니다.']
 ]},
 {boss:'🐉', name:'일곱 재앙의 용', title:'3화 · 세 번째 환상', q:[
  ['c','인·나팔·대접 심판의 관계는?',['같은 종말 심판의 반복','21번 차례로 이어지는 연대기','서로 무관','미래에 일어날 3차 세계대전'],'리플레이 구조입니다.'],
  ['c','144,000이 뜻하는 것은?',['신구약의 모든 성도','구원받을 정확한 인원','유대인만','천사의 수'],'하나님이 인치고 지키시는 교회입니다.'],
  ['c','666이 상징하는 것은?',['불완전한 우상숭배','상품에 찍히는 바코드 번호','종말이 시작되는 특정 날짜','몸에 심는 베리칩 기술'],'문자적 날짜나 칩이 아닙니다.'],
  ['o','일곱 번째 재앙은 세 시리즈 모두 최후 심판의 모습으로 끝난다.',true,'번개·음성·우레·지진입니다.'],
  ['o','1,260일은 재림 날짜를 계산하는 숫자다.',false,'교회의 복음 증언 기간입니다.'],
  ['t','심판 중에도 교회는 하나님의 소유, ○○, 양육을 받는다 (초성: ㅂㅎ)','보호','소유·보호·양육의 은혜입니다.'],
  ['s','심판 범위가 넓어지는 순서대로 누르세요',['일곱 인 (1/4)','일곱 나팔 (1/3)','일곱 대접 (온 땅)'],'점층 구조입니다.'],
  ['m','삽입 장면의 짝을 맞추세요',[['7장','인침 받은 교회'],['10~11장','증언하는 교회'],['12~14장','양육받는 교회']],'심판 사이에 교회 이야기를 끼우셨습니다.']
 ]},
 {boss:'🏛️', name:'큰 성 바벨론', title:'4화 · 네 번째 환상', q:[
  ['c','17~18장의 바벨론이 가리키는 것은?',['1세기 로마이자 악한 세상','고대 이라크에 있던 바벨론 도시만','예루살렘 성전과 제사장 집단','에덴'],'신부 교회와 대조됩니다.'],
  ['c','계 18:4의 명령은?',['내 백성아 거기서 나오라','거기에 성을 쌓고 함께 거하라','칼을 들라','잠잠히 거하며 기다리라'],'세상과 섞이지 말라는 뜻입니다.'],
  ['c','4화가 설명하는 천 년의 기간은?',['초림부터 재림까지','재림 후 1,000년','창조부터 홍수까지','로마의 존속 기간'],'무천년설의 설명입니다.'],
  ['o','"입도록 허락하셨으니"(19:8)는 신적 수동태로 은혜를 드러낸다.',true,'스스로 얻는 옷이 아닙니다.'],
  ['o','16장, 19장, 20장의 최후 전쟁은 서로 다른 세 번의 전쟁이다.',false,'같은 전쟁의 반복 설명입니다.'],
  ['t','"통치하시도다"(19:6)의 시상은? (초성: ㅇㅇㄹㅅㅌ)','아오리스트','재림 후가 아니라 이미 다스려 오셨다는 고백입니다.'],
  ['s','대적이 심판받는 순서대로 누르세요',['바벨론','두 짐승','용'],'16장의 용→짐승→바벨론을 거꾸로 풉니다.'],
  ['m','짝을 맞추세요',[['세마포','성도의 옳은 행실'],['바벨론','음녀'],['교회','어린 양의 신부']],'음녀와 신부의 대조입니다.']
 ]},
 {boss:'💀', name:'마지막 저주', title:'5화 · 다섯 번째 환상', q:[
  ['c','"새 하늘과 새 땅"의 카이노스가 강조하는 것은?',['질적 새로움','시간상 가장 최근의 것','크기가 훨씬 커진 것','색깔이 더 선명한 것'],'폭파 후 재건축이 아닙니다.'],
  ['c','새 예루살렘 성의 정체는?',['구원받아 완성된 거룩한 교회','황금으로 지은 거대한 아파트 단지','로마를 대신할 새로운 수도','솔로몬 성전'],'신부, 곧 어린 양의 아내입니다.'],
  ['c','정육면체 모양의 성이 떠올리게 하는 곳은?',['지성소','노아의 방주','바벨탑','원형 경기장'],'하나님의 임재가 가득합니다.'],
  ['o','새 예루살렘 안에는 거대한 성전 건물이 있다.',false,'하나님과 어린 양이 친히 성전이십니다.'],
  ['o','새 예루살렘의 성문은 항상 열려 있다.',true,'만국이 빛으로 걸어 들어옵니다.'],
  ['t','생명나무는 달마다 몇 가지 열매를 맺을까? 한글로 (초성: ㅇㄷ)','열두','열두 열매와 만국을 치유하는 잎사귀입니다.'],
  ['s','5환상의 구조를 순서대로 누르세요',['A: 새 하늘과 새 땅','B: 성의 영광',"A': 새 하늘과 새 땅"],'A-B-A\' 대칭입니다.'],
  ['m','짝을 맞추세요',[['21:1-8','질적 새로움'],['21:9-27','지성소 정육면체'],['22:1-5','생명수의 강']],'답안의 뼈대입니다.']
 ]}
];

// ---------- 효과음 (파일 없이 브라우저에서 합성) ----------
const snd = Object.assign({vol:0.5, mute:false}, load('snd')||{});
let ac;
function tone(freq, dur, type='square', when=0, to){
  if(snd.mute || !snd.vol) return;
  ac = ac || new (window.AudioContext||window.webkitAudioContext)();
  ac.resume();
  const t = ac.currentTime+when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq,t);
  if(to) o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(snd.vol*0.25,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t+dur);
}
// assets/sfx 에 같은 이름의 .ogg 가 있으면 그 소리를 씁니다.
const SFILES = {click:'click',good:'correct',bad:'wrong',hit:'hit',tick:'tick',combo:'combo',clear:'clear',over:'over'};
const sbuf = {};
Object.entries(SFILES).forEach(([k,f]) => { const a = new Audio(`assets/sfx/${f}.ogg`); a.preload='auto'; a.oncanplaythrough=()=>sbuf[k]=a; });
function play(k){ if(snd.mute||!sbuf[k]) return false; const a=sbuf[k].cloneNode(); a.volume=snd.vol; a.play().catch(()=>{}); return true; }
const SYN = {
  click: () => tone(660,0.07,'triangle'),
  good: c => [523,659,784,1047].forEach((f,i)=>tone(f*(1+Math.min(c,8)*0.04),0.16,'square',i*0.06)),
  bad: () => { tone(220,0.35,'sawtooth',0,60); tone(110,0.35,'square',0.05,50) },
  hit: () => tone(900,0.2,'sawtooth',0,80),
  tick: () => tone(1200,0.05,'sine'),
  combo: () => {},
  clear: () => [523,523,523,698,880,784,880,1047].forEach((f,i)=>tone(f,0.22,'square',i*0.12)),
  over: () => [392,330,262,196].forEach((f,i)=>tone(f,0.35,'triangle',i*0.22)),
  // 선지서 배틀용 레트로 효과음 (직접 합성)
  btIntro: () => { tone(200,0.5,'square',0,1600); [880,0,880,0,1175].forEach((f,i)=>f&&tone(f,0.08,'square',0.5+i*0.07)); },
  btAtk: () => { tone(1400,0.12,'sawtooth',0,200); tone(300,0.18,'square',0.12,60); tone(150,0.25,'square',0.2,40); },
  btFoeAtk: () => { tone(120,0.15,'sawtooth',0,400); tone(90,0.3,'square',0.15,40); },
  btDrain: () => [0,1,2,3,4,5].forEach(i=>tone(1000-i*90,0.04,'square',0.3+i*0.06)),
  btWin: () => [[523,.12],[659,.12],[784,.12],[1047,.36],[988,.12],[1047,.5]].reduce((t,[f,d])=>(tone(f,d,'square',t),t+d),0),
  btBlip: () => tone(1500,0.02,'square'),
  btCrowd: d => { crowd(d||3, 0.5); for(let k=0;k<(d||3)*9;k++) noiseHit(Math.random()*(d||3), 0.03, 2500, 0.35); },
  btCheer: () => { crowd(1.2, 0.35); for(let k=0;k<10;k++) noiseHit(Math.random()*1.1, 0.03, 2500, 0.3); },
  btBoo: () => { tone(140,0.6,'sawtooth',0,110); tone(150,0.6,'sawtooth',0.02,115); },
  btFaint: () => { tone(900,0.9,'square',0,60); tone(450,0.9,'triangle',0.05,40); }
};
// 관중 함성(필터 거친 잡음)과 박수(짧은 잡음 펑)
function noiseBuf(sec){ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate*sec, ac.sampleRate), d = b.getChannelData(0); for(let k=0;k<d.length;k++) d[k] = Math.random()*2-1; return b; }
function noiseHit(when, dur, freq, vol){
  if(snd.mute || !snd.vol) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime+when;
  s.buffer = noiseBuf(dur); f.type = 'highpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(snd.vol*vol, t); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
function crowd(dur, vol){
  if(snd.mute || !snd.vol) return; ac = ac || new (window.AudioContext||window.webkitAudioContext)(); ac.resume();
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
  s.buffer = noiseBuf(dur); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.7;
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(snd.vol*vol, t+0.3); g.gain.setValueAtTime(snd.vol*vol, t+dur*0.6); g.gain.exponentialRampToValueAtTime(0.001, t+dur);
  s.connect(f).connect(g).connect(ac.destination); s.start(t);
}
const SFX = new Proxy(SYN,{get:(t,k)=>(...a)=>play(k)||t[k](...a)});
const fx = {
  flash: c => { const e=document.createElement('div'); e.className='flash'; e.style.background=c; document.body.append(e); setTimeout(()=>e.remove(),400); },
  combo: n => { const e=document.createElement('div'); e.className='combo'; e.textContent=n+' COMBO!'; document.body.append(e); setTimeout(()=>e.remove(),900); },
  confetti: (o={}) => window.confetti && confetti(Object.assign({particleCount:80,spread:70,origin:{y:.6},colors:['#ffe259','#ff6fa5','#7b4dff','#00dc64']},o))
};

// ---------- 화면 효과 ----------
function floatText(text, x, y, color='#ffe14d', size=30){
  const e = document.createElement('div');
  e.className = 'float'; e.textContent = text;
  e.style.cssText = `left:${x}px;top:${y}px;color:${color};font-size:${size}px`;
  document.body.append(e); setTimeout(()=>e.remove(),1100);
}
function burst(x, y, icons, n=18, spread=170){
  for(let i=0;i<n;i++){
    const e = document.createElement('i');
    e.className = 'bit'; e.textContent = icons[i%icons.length];
    e.style.left = x+'px'; e.style.top = y+'px';
    document.body.append(e);
    const a = Math.random()*Math.PI*2, r = 50+Math.random()*spread;
    e.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},
      {transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+80}px) rotate(${Math.random()*540}deg) scale(1.3)`,opacity:0}],
      {duration:700+Math.random()*500,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish = ()=>e.remove();
  }
}
const shake = el => el && el.animate([0,-14,12,-9,6,0].map(x=>({transform:`translateX(${x}px)`})),{duration:400});

