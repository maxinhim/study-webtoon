// 8비트 레트로 배경음악 (브라우저에서 직접 합성, 외부 음원 없음 · 자작 멜로디)
const BGM = (() => {
  const N = n => 440*Math.pow(2,(n-69)/12);
  // 16분음표 단위, 0은 쉼표. 4마디 × 4 진행 (C - Am - F - G)
  const lead = [72,0,76,79, 84,0,79,76, 77,0,76,74, 72,0,0,0,
                69,0,72,76, 81,0,76,72, 74,0,72,71, 69,0,0,0,
                65,0,69,72, 77,0,76,74, 72,0,74,76, 77,0,0,0,
                67,0,71,74, 79,0,77,76, 74,0,76,77, 79,0,83,0];
  const bass = [48,55,60,55, 45,52,57,52, 41,48,53,48, 43,50,55,50];
  const step = 60/150/4; // 150 BPM
  let ctx, gain, timer, i = 0, nextT = 0, on = false;
  function note(freq, t, dur, type, vol){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.connect(g).connect(gain); o.start(t); o.stop(t+dur);
  }
  function noise(t){
    const b = ctx.createBuffer(1, ctx.sampleRate*0.05, ctx.sampleRate), d = b.getChannelData(0);
    for(let k=0;k<d.length;k++) d[k] = Math.random()*2-1;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; g.gain.setValueAtTime(0.05,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.05);
    s.connect(g).connect(gain); s.start(t);
  }
  function tick(){
    while(nextT < ctx.currentTime + 0.15){
      const L = lead[i % lead.length];
      if(L) note(N(L), nextT, step*1.8, 'square', 0.07);
      if(i % 4 === 0) note(N(bass[Math.floor(i/4) % bass.length]), nextT, step*3.5, 'triangle', 0.18);
      if(i % 2 === 0) noise(nextT);
      nextT += step; i++;
    }
  }
  return {
    get on(){ return on },
    start(vol){
      ctx = ctx || new (window.AudioContext||window.webkitAudioContext)();
      ctx.resume();
      if(!gain){ gain = ctx.createGain(); gain.connect(ctx.destination); }
      this.volume(vol);
      if(on) return; on = true; nextT = ctx.currentTime + 0.05;
      timer = setInterval(tick, 50);
    },
    stop(){ on = false; clearInterval(timer); },
    volume(v){ if(gain) gain.gain.value = v * 0.6; }
  };
})();
