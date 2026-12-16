// 절차적 화염(셰이더). 장면 속 불꽃과 HUD 불꽃이 같은 셰이더를 씀
import * as THREE from '../lib/three.module.min.js';

// 정반석 분노 단계(선지서 아레나 t2~t5)와 같은 색 순서: 파랑 → 빨강 → 보라 → 금색
export const FLAME_STAGES = [
  {n:'푸른 불', core:'#f2fdff', mid:'#4fa3ff', out:'#0b2a9a'},
  {n:'붉은 불', core:'#fff2c8', mid:'#ff5a1e', out:'#a00c08'},
  {n:'보랏빛 불', core:'#fbe8ff', mid:'#b04bff', out:'#3d0a8c'},
  {n:'황금 불', core:'#fffbe6', mid:'#ffd000', out:'#ff5a00'},
];

const VERT = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime,uSeed,uPower,uAlpha;
uniform vec3 uCore,uMid,uOut;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*gn(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=vUv; float t=uTime;
  float x=(uv.x-.5)*2., y=uv.y;
  // 위로 흐르는 난류: 두 겹을 서로 다른 속도로 굴림
  vec2 q=vec2(fbm(vec2(x*1.6,y*2.2-t*1.3)+uSeed),fbm(vec2(x*1.6+5.2,y*2.2-t*1.6)+uSeed*1.7));
  float n=fbm(vec2(x*2.4,y*3.2-t*2.6)+q*1.4+uSeed);
  float n2=fbm(vec2(x*5.5,y*6.5-t*4.2)+uSeed*3.1);
  // 불꽃 몸통: 인물을 감싸는 넓은 기둥 + 여러 갈래의 혀
  float sway=q.x*.45*y;
  float w=mix(1.,.62,y);
  float d=abs(x+sway)/w;
  float body=1.-pow(d,3.);
  float tongue=fbm(vec2(x*3.8+q.y,y*1.2-t*2.1)+uSeed*2.3);
  float f=body*.95 + n*1.25 + tongue*.9 + n2*.3 - y*(1.75-.55*uPower) + .32;
  f*=smoothstep(0.,.06,y)*smoothstep(1.,.8,y)*smoothstep(1.,.9,abs(x));
  f=clamp(f,0.,1.2);
  vec3 c=mix(uOut,uMid,smoothstep(.08,.45,f));
  c=mix(c,uCore,smoothstep(.68,1.12,f));
  float a=smoothstep(.02,.3,f)*uAlpha;
  gl_FragColor=vec4(c*a*(1.+.35*smoothstep(.75,1.15,f)),a);
}`;

export function flameMaterial(seed=0){
  return new THREE.ShaderMaterial({
    vertexShader:VERT, fragmentShader:FRAG, transparent:true, depthWrite:false,
    blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneFactor, // 가산(premultiplied)
    uniforms:{uTime:{value:0},uSeed:{value:seed},uPower:{value:1},uAlpha:{value:1},
      uCore:{value:new THREE.Color()},uMid:{value:new THREE.Color()},uOut:{value:new THREE.Color()}}
  });
}
const _c=new THREE.Color();
// 단계값 s(0~3 실수)를 색 3개로: 단계 사이를 부드럽게 섞음
export function stageColors(s,u){
  const i=Math.max(0,Math.min(2,Math.floor(s))),k=Math.max(0,Math.min(1,s-i));
  const A=FLAME_STAGES[i],B=FLAME_STAGES[Math.min(3,i+1)];
  for(const key of ['core','mid','out']){const U=u['u'+key[0].toUpperCase()+key.slice(1)].value;U.set(A[key]);U.lerp(_c.set(B[key]),k);}
}

// 장면 속 불꽃 한 덩이: 뒤판(크게) + 앞판(얇게) + 불씨 + 빛
export class Flame{
  constructor(scene,{w=3,h=4.5,parent=null,light=true,front=true,embers=70}={}){
    this.g=new THREE.Group();(parent||scene).add(this.g);
    this.w=w;this.h=h;
    const geo=new THREE.PlaneGeometry(1,1);geo.translate(0,.5,0);
    this.back=new THREE.Mesh(geo,flameMaterial(Math.random()*50));this.back.position.z=-.08;this.back.renderOrder=-1;this.g.add(this.back);
    this.front=null;
    if(front){this.front=new THREE.Mesh(geo,flameMaterial(Math.random()*50));this.front.position.z=.06;this.front.renderOrder=5;this.g.add(this.front);}
    // 불씨
    this.EN=embers;const eg=new THREE.BufferGeometry();this.ep=new Float32Array(embers*3);this.ev=[];
    for(let i=0;i<embers;i++){this.reset(i,true)}
    eg.setAttribute('position',new THREE.BufferAttribute(this.ep,3));
    this.em=new THREE.PointsMaterial({size:.09,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9});
    this.pts=new THREE.Points(eg,this.em);this.g.add(this.pts);
    this.light=light?new THREE.PointLight(0xff8a30,0,7,1.5):null;if(this.light){this.light.position.set(0,1.2,.6);this.g.add(this.light)}
    this.frontA=.14;this.frontH=.45;this.stage=3;this.size=1;this.alpha=1;this.t=Math.random()*10;
    this.cur={stage:3,size:1,alpha:0};
  }
  reset(i,init){const P=this.ep;P[i*3]=(Math.random()-.5)*.8;P[i*3+1]=init?Math.random():0;P[i*3+2]=(Math.random()-.5)*.2;this.ev[i]=.35+Math.random()*.7}
  set(stage,size,alpha=1){this.stage=stage;this.size=size;this.alpha=alpha}
  update(dt){
    const c=this.cur,k=1-Math.pow(.02,dt);c.stage+=(this.stage-c.stage)*k;c.size+=(this.size-c.size)*k;c.alpha+=(this.alpha-c.alpha)*k;
    this.t+=dt;const sz=Math.max(.001,c.size),vis=c.alpha>.01;this.g.visible=vis;if(!vis)return;
    const flick=1+Math.sin(this.t*17)*.02+Math.sin(this.t*7.3)*.03;
    for(const m of [this.back,this.front]){if(!m)continue;const u=m.material.uniforms;u.uTime.value=this.t;u.uPower.value=Math.min(1,.4+c.size*.5);stageColors(c.stage,u)}
    this.back.scale.set(this.w*(.72+.3*sz),this.h*sz*flick,1);this.back.material.uniforms.uAlpha.value=c.alpha;
    if(this.front){this.front.scale.set(this.w*(.72+.3*sz)*.85,this.h*sz*this.frontH*flick,1);this.front.material.uniforms.uAlpha.value=c.alpha*this.frontA}
    const mid=this.back.material.uniforms.uMid.value;this.em.color.copy(mid).lerp(_c.set(0xffffff),.35);this.em.opacity=.9*c.alpha;this.em.size=.06+.05*sz;
    if(this.light){this.light.color.copy(mid);this.light.intensity=(5+Math.sin(this.t*23)*.8)*c.alpha*sz}
    const P=this.ep;for(let i=0;i<this.EN;i++){P[i*3+1]+=this.ev[i]*dt*(.6+sz*.6);P[i*3]+=Math.sin(this.t*3+i)*.004;if(P[i*3+1]>1)this.reset(i)}
    this.pts.geometry.attributes.position.needsUpdate=true;
    this.pts.scale.set(this.w*(.72+.3*sz)*.8,this.h*sz*1.15,1);
  }
}

// HUD(2D 캔버스)용: 화면 밖 렌더러 하나로 그린 뒤 각 캔버스에 복사
export class FlameHUD{
  constructor(){
    this.r=new THREE.WebGLRenderer({alpha:true,antialias:false,premultipliedAlpha:true});this.r.setPixelRatio(1);this.r.setSize(160,220,false);this.r.setClearColor(0x000000,0);
    this.scene=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-.5,.5,1,0,-1,1);
    this.mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),flameMaterial(7));this.scene.add(this.mesh);
    this.list=new Map();this.t=0;
  }
  add(key,canvas,stage,{seed=Math.random()*40,alpha=1}={}){this.list.set(key,{canvas,stage,seed,alpha,ctx:canvas.getContext('2d')})}
  remove(key){const e=this.list.get(key);if(e){e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);this.list.delete(key)}}
  has(key){return this.list.has(key)}
  update(dt){this.t+=dt;if(!this.list.size)return;const u=this.mesh.material.uniforms;
    for(const [k,e] of this.list){if(!e.canvas.isConnected){this.list.delete(k);continue}
      u.uTime.value=this.t;u.uSeed.value=e.seed;u.uPower.value=1;u.uAlpha.value=e.alpha;stageColors(e.stage,u);
      this.r.render(this.scene,this.cam);e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);e.ctx.drawImage(this.r.domElement,0,0,e.canvas.width,e.canvas.height)}
  }
}
