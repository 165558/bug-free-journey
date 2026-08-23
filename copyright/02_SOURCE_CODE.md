# 源代码文档 · Source Code Document

> 软件名称:光粒协奏曲软件(Photon Concerto)
> 版本号:V1.0.0
> 编程语言:HTML / CSS / JavaScript
> 行数:约 690 行
> 作者:165558
> 完成日期:2026 年

## 提交说明

中国版权保护中心要求提交**源代码文档**:

- **总页数**:本项目约 690 行,可全部提交。
- **格式要求**:每页 ≥ 50 行代码,首尾各 30 页,不足 60 页则全部提交。
- **格式建议**:页眉写软件名称与版本,页脚写页码。
- **不含**:第三方代码与作者本人以外的版权声明。

下方即为本项目完整源代码(等价于 `photon_concerto.html` 文件内容)。
软著提交时,可直接将下方代码复制到 Word 文档中,设置为:
- 字号:小五号(9pt)
- 字体:Consolas / Courier New(等宽)
- 行距:固定值 12pt
- 每页 50-55 行
- 页眉:光粒协奏曲软件 V1.0.0 源代码
- 页脚:第 X 页

然后另存为 PDF 提交即可。

---

## 完整源代码

```html
<!--
  ============================================================================
  Photon Concerto · 光粒协奏曲
  ============================================================================
  Copyright (c) 2026 165558. All rights reserved.

  License: MIT (see LICENSE file for full text)

  This is an original work. The gameplay mechanics, visual design,
  audio synthesis algorithms, and all source code in this file were
  created from scratch by 165558 in 2026.

  - All graphics are rendered in real-time via HTML5 Canvas.
  - All audio is synthesized at runtime via the Web Audio API.
  - No third-party assets, libraries, or external resources are used.

  Author:    165558
  Email:     165558@users.noreply.github.com
  Repository: https://github.com/165558/bug-free-journey
  Created:   2026
  ============================================================================
-->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
<title>光粒协奏曲 · Photon Concerto</title>
<style>
  :root{
    --bg:#05060f;
    --cyan:#39f6ff;
    --magenta:#ff4fd8;
    --amber:#ffb142;
    --text:#e8ecff;
    --muted:#8a92b8;
  }
  *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
  html,body{height:100%;overflow:hidden;background:var(--bg);font-family:"Segoe UI",system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--text);user-select:none;}
  #wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;}
  canvas{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;}

  /* HUD */
  #hud{position:absolute;top:0;left:0;right:0;padding:14px 18px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none;font-variant-numeric:tabular-nums;z-index:5;}
  .panel{background:rgba(10,14,30,.45);backdrop-filter:blur(8px);border:1px solid rgba(120,140,200,.18);border-radius:14px;padding:10px 14px;}
  #scoreWrap{display:flex;flex-direction:column;gap:4px;}
  #score{font-size:26px;font-weight:800;letter-spacing:1px;text-shadow:0 0 14px rgba(57,246,255,.55);}
  #combo{font-size:12px;color:var(--muted);min-height:14px;}
  #combo .x{color:var(--amber);font-weight:700;}
  #lives{font-size:18px;letter-spacing:3px;}
  #lives .h{color:var(--magenta);text-shadow:0 0 10px rgba(255,79,216,.7);}
  #lives .g{color:rgba(255,255,255,.12);}
  #energyWrap{display:flex;flex-direction:column;align-items:flex-end;gap:6px;}
  #energyLabel{font-size:11px;color:var(--muted);letter-spacing:2px;}
  #energyBar{width:140px;height:10px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;border:1px solid rgba(255,177,66,.25);}
  #energyFill{height:100%;width:0%;background:linear-gradient(90deg,#ffb142,#ff4fd8,#39f6ff);box-shadow:0 0 12px rgba(255,177,66,.6);transition:width .12s linear;}
  #energyHint{font-size:10px;color:var(--muted);min-height:12px;}

  /* Overlays */
  .overlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:10;background:radial-gradient(circle at 50% 40%,rgba(20,24,50,.55),rgba(5,6,15,.92));backdrop-filter:blur(6px);padding:24px;}
  .overlay.hidden{display:none;}
  .title{font-size:clamp(34px,7vw,64px);font-weight:900;letter-spacing:2px;background:linear-gradient(90deg,#39f6ff,#ff4fd8,#ffb142);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 30px rgba(255,79,216,.25);margin-bottom:6px;}
  .subtitle{font-size:clamp(12px,2.4vw,16px);color:var(--muted);letter-spacing:6px;text-transform:uppercase;margin-bottom:28px;}
  .howto{max-width:560px;display:grid;grid-template-columns:auto 1fr;gap:8px 14px;text-align:left;font-size:clamp(12px,2vw,14px);color:#cdd3f5;margin-bottom:30px;line-height:1.55;}
  .howto .k{color:var(--cyan);font-weight:700;white-space:nowrap;}
  .howto .k.warm{color:var(--amber);}
  .howto .k.mag{color:var(--magenta);}
  .btn{cursor:pointer;border:none;font-family:inherit;font-size:16px;font-weight:700;letter-spacing:1px;color:#05060f;padding:14px 34px;border-radius:40px;background:linear-gradient(90deg,#39f6ff,#ff4fd8);box-shadow:0 8px 30px rgba(255,79,216,.35);transition:transform .15s,box-shadow .15s;}
  .btn:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 12px 40px rgba(57,246,255,.45);}
  .btn:active{transform:scale(.97);}
  .footer-note{margin-top:18px;font-size:11px;color:var(--muted);letter-spacing:1px;}
  #finalScore{font-size:48px;font-weight:900;color:var(--amber);text-shadow:0 0 24px rgba(255,177,66,.5);margin:6px 0 4px;}
  #finalBest{font-size:13px;color:var(--muted);margin-bottom:20px;}
  .badge{font-size:11px;letter-spacing:3px;color:var(--cyan);text-transform:uppercase;margin-bottom:8px;}

  /* color legend dot in howto */
  .dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle;box-shadow:0 0 8px currentColor;}
</style>
</head>
<body>
<div id="wrap">
  <canvas id="game"></canvas>

  <div id="hud" class="hidden">
    <div class="panel" id="scoreWrap">
      <div id="score">0</div>
      <div id="combo">连击 <span class="x">0</span></div>
    </div>
    <div class="panel" style="text-align:center;">
      <div id="lives"><span class="h">◆</span><span class="h">◆</span><span class="h">◆</span></div>
    </div>
    <div class="panel" id="energyWrap">
      <div id="energyLabel">能量 PULSE</div>
      <div id="energyBar"><div id="energyFill"></div></div>
      <div id="energyHint">蓄满 → Q / 右键 释放</div>
    </div>
  </div>

  <!-- Start screen -->
  <div class="overlay" id="startScreen">
    <div class="badge">A 100% ORIGINAL ARCADE</div>
    <div class="title">光粒协奏曲</div>
    <div class="subtitle">Photon Concerto</div>
    <div class="howto">
      <div class="k">移动</div><div>用鼠标 / 触屏 / 方向键 引导你的光子（屏幕中央）</div>
      <div class="k mag">切换颜色</div><div>点击鼠标 / 按空格 在 <span style="color:var(--cyan)">青</span> · <span style="color:var(--magenta)">品红</span> · <span style="color:var(--amber)">琥珀</span> 间切换</div>
      <div class="k warm">吸收</div><div>触碰<span style="color:var(--muted)">同色</span>光粒得分并蓄能，触碰<span style="color:var(--muted)">异色</span>失去一颗心</div>
      <div class="k warm">脉冲释放</div><div>能量蓄满时按 Q 或 鼠标右键，释放波纹将周围光粒转化为当前色，安全吸收</div>
      <div class="k">连击</div><div>连续吸收同色光粒，分数倍率持续上升</div>
    </div>
    <button class="btn" id="startBtn">开始演奏</button>
    <div class="footer-note">方向键 / 鼠标 · 空格切色 · Q 脉冲 · M 静音</div>
  </div>

  <!-- Game over screen -->
  <div class="overlay hidden" id="overScreen">
    <div class="badge">曲终</div>
    <div class="title" style="font-size:clamp(28px,5vw,46px)">协奏落幕</div>
    <div id="finalScore">0</div>
    <div id="finalBest">最佳 0</div>
    <button class="btn" id="restartBtn">再来一曲</button>
    <div class="footer-note" id="overNote"></div>
  </div>
</div>

<script>
(() => {
"use strict";

// ---------- 画布与尺寸 ----------
const cvs = document.getElementById('game');
const ctx = cvs.getContext('2d');
let W=0,H=0,DPR=1;
function resize(){
  DPR = Math.min(window.devicePixelRatio||1, 2);
  W = window.innerWidth; H = window.innerHeight;
  cvs.width = Math.floor(W*DPR); cvs.height = Math.floor(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
window.addEventListener('resize', resize);
resize();

// ---------- 颜色配置 ----------
const COLORS = [
  { name:'cyan',    hex:'#39f6ff', rgb:'57,246,255'  },
  { name:'magenta', hex:'#ff4fd8', rgb:'255,79,216'  },
  { name:'amber',   hex:'#ffb142', rgb:'255,177,66' }
];
const colorIndexByName = Object.fromEntries(COLORS.map((c,i)=>[c.name,i]));

// ---------- 工具 ----------
const TAU = Math.PI*2;
const rand = (a,b)=>a+Math.random()*(b-a);
const randInt = (a,b)=>Math.floor(rand(a,b+1));
const clamp = (v,a,b)=>v<a?a:(v>b?b:v);
const lerp = (a,b,t)=>a+(b-a)*t;
function pick(arr){return arr[(Math.random()*arr.length)|0];}

// ---------- 输入 ----------
const input = {
  mx:0,my:0, hasMouse:false,
  keys:new Set(),
  setColorPulse:false,
  pulse:false,
};
function setMouse(e){
  const r = cvs.getBoundingClientRect();
  input.mx = (e.clientX - r.left);
  input.my = (e.clientY - r.top);
  input.hasMouse = true;
}
cvs.addEventListener('mousemove', setMouse);
cvs.addEventListener('touchstart', e=>{ if(e.touches[0])setMouse(e.touches[0]); }, {passive:true});
cvs.addEventListener('touchmove', e=>{ if(e.touches[0])setMouse(e.touches[0]); }, {passive:true});
cvs.addEventListener('click', ()=>{ input.setColorPulse = true; });
cvs.addEventListener('contextmenu', e=>{ e.preventDefault(); input.pulse = true; });
window.addEventListener('keydown', e=>{
  input.keys.add(e.key.toLowerCase());
  if(e.key===' '){ e.preventDefault(); input.setColorPulse = true; }
  if(e.key.toLowerCase()==='q'){ input.pulse = true; }
  if(e.key.toLowerCase()==='m'){ audio.toggleMute(); }
});
window.addEventListener('keyup', e=>input.keys.delete(e.key.toLowerCase()));

// ---------- 音频(Web Audio 合成, 全部原创生成) ----------
const audio = (()=>{
  let ctxA=null, master=null, muted=false, started=false;
  function ensure(){
    if(ctxA) return;
    ctxA = new (window.AudioContext||window.webkitAudioContext)();
    master = ctxA.createGain();
    master.gain.value = 0.35;
    master.connect(ctxA.destination);
    started = true;
    startPad();
  }
  function resume(){ if(ctxA && ctxA.state==='suspended') ctxA.resume(); }

  function startPad(){
    const o1=ctxA.createOscillator(),o2=ctxA.createOscillator(),o3=ctxA.createOscillator();
    o1.type='sine'; o2.type='sine'; o3.type='triangle';
    o1.frequency.value=110; o2.frequency.value=110*1.005; o3.frequency.value=55;
    const g=ctxA.createGain(); g.gain.value=0.04;
    const filt=ctxA.createBiquadFilter(); filt.type='lowpass'; filt.frequency.value=600;
    o1.connect(g); o2.connect(g); o3.connect(g); g.connect(filt); filt.connect(master);
    const lfo=ctxA.createOscillator(); lfo.frequency.value=0.08;
    const lfoG=ctxA.createGain(); lfoG.gain.value=0.02;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    o1.start();o2.start();o3.start();lfo.start();
  }

  function tone(freq, dur, type='sine', vol=0.3, glide=0){
    if(!ctxA||muted) return;
    const t = ctxA.currentTime;
    const o = ctxA.createOscillator();
    o.type=type; o.frequency.setValueAtTime(freq, t);
    if(glide) o.frequency.exponentialRampToValueAtTime(Math.max(1,freq*glide), t+dur);
    const g = ctxA.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t+dur+0.02);
  }
  function noise(dur, vol=0.2, cutoff=1800){
    if(!ctxA||muted) return;
    const t=ctxA.currentTime;
    const buf=ctxA.createBuffer(1, ctxA.sampleRate*dur, ctxA.sampleRate);
    const d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);
    const src=ctxA.createBufferSource(); src.buffer=buf;
    const filt=ctxA.createBiquadFilter(); filt.type='bandpass'; filt.frequency.value=cutoff; filt.Q.value=1.2;
    const g=ctxA.createGain(); g.gain.value=vol;
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t);
  }

  const baseHz = [330,440,587];
  function absorb(colorIdx, combo){
    const f = baseHz[colorIdx] * Math.pow(2, Math.min(combo,12)/12);
    tone(f, 0.16, 'triangle', 0.22);
    tone(f*2, 0.10, 'sine', 0.10);
  }
  function hurt(){
    tone(140, 0.32, 'sawtooth', 0.22, 0.5);
    noise(0.18, 0.12, 700);
  }
  function switchColor(){
    tone(660, 0.05, 'sine', 0.10, 1.5);
  }
  function pulse(){
    tone(220, 0.45, 'sawtooth', 0.16, 4);
    tone(440, 0.45, 'sine', 0.10, 4);
    noise(0.4, 0.10, 2400);
  }
  function gameOver(){
    [523,392,330,247].forEach((f,i)=>setTimeout(()=>tone(f,0.4,'triangle',0.18),i*160));
  }
  function toggleMute(){ muted=!muted; if(master) master.gain.value = muted?0:0.35; }
  return { ensure, resume, absorb, hurt, switchColor, pulse, gameOver, toggleMute };
})();

// ---------- 游戏状态 ----------
let state = 'menu';
let score=0, combo=0, bestCombo=0, lives=3, energy=0, maxEnergy=100;
let best = +(localStorage.getItem('pc_best')||0);
let elapsed=0, spawnTimer=0, spawnInterval=1.1, difficulty=0;
let particles=[], fx=[], pulses=[], stars=[];
let shake=0;
const player = { x:0, y:0, r:14, color:0, trail:[], pulseGlow:0, invuln:0 };

function initStars(){
  stars=[];
  const n = Math.floor((W*H)/9000);
  for(let i=0;i<n;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:rand(0.3,1.4),a:rand(0.2,0.8),s:rand(0.2,1.2)});
}
initStars();
window.addEventListener('resize', initStars);

function resetPlayer(){
  player.x = W/2; player.y = H/2;
  player.color = 0; player.trail.length=0; player.pulseGlow=0; player.invuln=0;
}

function updatePlayer(dt){
  let tx = input.hasMouse ? input.mx : player.x;
  let ty = input.hasMouse ? input.my : player.y;
  const sp = 520;
  if(input.keys.has('arrowleft')||input.keys.has('a')) tx = player.x - sp*dt*1.0;
  if(input.keys.has('arrowright')||input.keys.has('d')) tx = player.x + sp*dt*1.0;
  if(input.keys.has('arrowup')||input.keys.has('w')) ty = player.y - sp*dt*1.0;
  if(input.keys.has('arrowdown')||input.keys.has('s')) ty = player.y + sp*dt*1.0;
  tx = clamp(tx, player.r, W-player.r);
  ty = clamp(ty, player.r, H-player.r);
  const k = 1 - Math.pow(0.0008, dt);
  player.x = lerp(player.x, tx, k);
  player.y = lerp(player.y, ty, k);

  if(input.setColorPulse){ input.setColorPulse=false; cycleColor(); }
  if(input.pulse && energy>=maxEnergy){ input.pulse=false; releasePulse(); }
  else input.pulse=false;

  player.trail.push({x:player.x,y:player.y,c:player.color,life:1});
  if(player.trail.length>22) player.trail.shift();
  for(const t of player.trail) t.life -= dt*1.6;
  for(let i=player.trail.length-1;i>=0;i--) if(player.trail[i].life<=0) player.trail.splice(i,1);

  if(player.pulseGlow>0) player.pulseGlow -= dt*2.2;
  if(player.invuln>0) player.invuln -= dt;
}

function cycleColor(){
  player.color = (player.color+1)%COLORS.length;
  player.pulseGlow = 1;
  audio.switchColor();
}

function spawnParticle(){
  const edge = randInt(0,3);
  let x,y;
  if(edge===0){ x=rand(0,W); y=-20; }
  else if(edge===1){ x=W+20; y=rand(0,H); }
  else if(edge===2){ x=rand(0,W); y=H+20; }
  else { x=-20; y=rand(0,H); }

  const tx = rand(W*0.2, W*0.8);
  const ty = rand(H*0.2, H*0.8);
  const ang = Math.atan2(ty-y, tx-x);
  const speed = rand(60, 95) + difficulty*18;

  const motion = pick(['line','line','sine','spiral','wave']);
  const colorIdx = randInt(0, COLORS.length-1);
  particles.push({
    x,y,
    vx:Math.cos(ang)*speed,
    vy:Math.sin(ang)*speed,
    baseAng:ang, baseSpeed:speed,
    r: rand(7,11),
    color: colorIdx,
    motion,
    phase: rand(0,TAU),
    freq: rand(1.5,3.2),
    amp: rand(40,90),
    rot: rand(0,TAU),
    rotSpd: rand(-2,2),
    life: 0,
    born: {x,y}
  });
}

function updateParticles(dt){
  for(const p of particles){
    p.life += dt;
    if(p.motion==='line'){
      p.x += p.vx*dt; p.y += p.vy*dt;
    } else if(p.motion==='sine'){
      p.x += p.vx*dt;
      p.y += p.vy*dt;
      const nx=-Math.sin(p.baseAng), ny=Math.cos(p.baseAng);
      const off = Math.sin(p.life*p.freq + p.phase)*p.amp;
      p.x += nx*off*dt*2;
      p.y += ny*off*dt*2;
    } else if(p.motion==='spiral'){
      p.rot += p.rotSpd*dt;
      const a = p.baseAng + Math.sin(p.life*p.freq)*0.8;
      p.x += Math.cos(a)*p.baseSpeed*dt;
      p.y += Math.sin(a)*p.baseSpeed*dt;
    } else if(p.motion==='wave'){
      p.x += p.vx*dt*0.7; p.y += p.vy*dt*0.7;
      const nx=-Math.sin(p.baseAng), ny=Math.cos(p.baseAng);
      const off = Math.sin(p.life*p.freq*1.4 + p.phase)*p.amp*1.6;
      p.x += nx*off*dt*3.0;
      p.y += ny*off*dt*3.0;
    }
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    const m=80;
    if(p.x<-m||p.x>W+m||p.y<-m||p.y>H+m) particles.splice(i,1);
  }
}

function releasePulse(){
  energy = 0;
  pulses.push({x:player.x,y:player.y,r:0,max:Math.max(W,H)*0.6,color:player.color,life:1});
  player.pulseGlow = 1.4;
  audio.pulse();
  shake = 8;
  const reach = 220;
  for(const p of particles){
    const dx=p.x-player.x, dy=p.y-player.y;
    if(dx*dx+dy*dy < reach*reach){
      p.color = player.color;
      const d=Math.hypot(dx,dy)||1;
      p.vx += dx/d*40; p.vy += dy/d*40;
      fx.push({type:'spark',x:p.x,y:p.y,c:p.color,life:0.6});
    }
  }
}

function updatePulses(dt){
  for(const ps of pulses){
    ps.r += dt*560;
    ps.life -= dt*0.9;
  }
  for(let i=pulses.length-1;i>=0;i--) if(pulses[i].life<=0) pulses.splice(i,1);
}

function checkCollisions(){
  if(player.invuln>0) return;
  const px=player.x, py=player.y, pr=player.r;
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    const dx=p.x-px, dy=p.y-py;
    const rr = pr + p.r;
    if(dx*dx+dy*dy <= rr*rr){
      if(p.color === player.color){
        const gain = 10 * (1 + Math.floor(combo/4)*0.5);
        score += Math.round(gain);
        combo += 1;
        bestCombo = Math.max(bestCombo, combo);
        energy = Math.min(maxEnergy, energy + 8);
        audio.absorb(player.color, combo);
        fx.push({type:'ring',x:p.x,y:p.y,c:p.color,life:0.45});
        fx.push({type:'shower',x:p.x,y:p.y,c:p.color,life:0.5,n:8});
        particles.splice(i,1);
      } else {
        lives -= 1;
        combo = 0;
        player.invuln = 1.0;
        audio.hurt();
        shake = 14;
        fx.push({type:'ring',x:px,y:py,c:p.color,life:0.6});
        fx.push({type:'shower',x:px,y:py,c:p.color,life:0.7,n:14});
        particles.splice(i,1);
        if(lives<=0){ endGame(); return; }
      }
    }
  }
}

function updateFx(dt){
  for(const e of fx){
    e.life -= dt;
    if(e.type==='shower'){
      if(!e.parts){
        e.parts=[];
        for(let i=0;i<e.n;i++){
          const a=rand(0,TAU), s=rand(40,160);
          e.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1});
        }
      }
      for(const pt of e.parts){
        pt.x+=pt.vx*dt; pt.y+=pt.vy*dt; pt.vx*=0.92; pt.vy*=0.92; pt.life-=dt*2;
      }
    }
  }
  for(let i=fx.length-1;i>=0;i--) if(fx[i].life<=0) fx.splice(i,1);
  if(shake>0) shake = Math.max(0, shake - dt*40);
}

function drawBg(dt){
  ctx.fillStyle = '#05060f';
  ctx.fillRect(0,0,W,H);
  const g = ctx.createRadialGradient(W/2,H/2,0, W/2,H/2, Math.max(W,H)*0.7);
  g.addColorStop(0,'rgba(40,30,70,0.35)');
  g.addColorStop(1,'rgba(5,6,15,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
  for(const s of stars){
    s.a += Math.sin(elapsed*s.s + s.x)*0.01;
    ctx.globalAlpha = clamp(s.a,0.15,0.9);
    ctx.fillStyle = '#9fb4ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle='rgba(80,100,180,0.05)';
  ctx.lineWidth=1;
  const step=64;
  ctx.beginPath();
  for(let x=0;x<W;x+=step){ ctx.moveTo(x,0); ctx.lineTo(x,H); }
  for(let y=0;y<H;y+=step){ ctx.moveTo(0,y); ctx.lineTo(W,y); }
  ctx.stroke();
}

function drawParticles(){
  for(const p of particles){
    const c = COLORS[p.color];
    const grd = ctx.createRadialGradient(p.x,p.y,0, p.x,p.y, p.r*3);
    grd.addColorStop(0, `rgba(${c.rgb},0.55)`);
    grd.addColorStop(1, `rgba(${c.rgb},0)`);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r*3,0,TAU); ctx.fill();
    ctx.fillStyle = c.hex;
    ctx.shadowColor = c.hex; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,TAU); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle='rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(p.x - p.r*0.3, p.y - p.r*0.3, p.r*0.32, 0, TAU); ctx.fill();
  }
}

function drawPlayer(){
  const c = COLORS[player.color];
  for(let i=0;i<player.trail.length;i++){
    const t = player.trail[i];
    const a = clamp(t.life,0,1)*0.4;
    ctx.fillStyle = `rgba(${COLORS[t.c].rgb},${a})`;
    ctx.beginPath(); ctx.arc(t.x,t.y, player.r*(0.4+0.6*t.life),0,TAU); ctx.fill();
  }
  const glow = 1 + player.pulseGlow*1.5;
  const grd = ctx.createRadialGradient(player.x,player.y,0, player.x,player.y, player.r*4*glow);
  grd.addColorStop(0, `rgba(${c.rgb},${0.55*glow})`);
  grd.addColorStop(1, `rgba(${c.rgb},0)`);
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.arc(player.x,player.y,player.r*4*glow,0,TAU); ctx.fill();
  const blink = player.invuln>0 ? (Math.sin(elapsed*30)>0?1:0.25) : 1;
  ctx.globalAlpha = blink;
  ctx.strokeStyle = c.hex; ctx.lineWidth=2.5;
  ctx.shadowColor=c.hex; ctx.shadowBlur=18;
  ctx.beginPath(); ctx.arc(player.x,player.y,player.r+6,0,TAU); ctx.stroke();
  ctx.fillStyle = c.hex;
  ctx.beginPath(); ctx.arc(player.x,player.y,player.r,0,TAU); ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle='rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(player.x,player.y,player.r*0.35,0,TAU); ctx.fill();
  ctx.globalAlpha = 1;

  if(energy>=maxEnergy){
    const rr = player.r+12 + Math.sin(elapsed*6)*3;
    ctx.strokeStyle = `rgba(255,177,66,${0.6+0.4*Math.sin(elapsed*6)})`;
    ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(player.x,player.y,rr,0,TAU); ctx.stroke();
  }
}

function drawPulses(){
  for(const ps of pulses){
    const c = COLORS[ps.color];
    ctx.strokeStyle = `rgba(${c.rgb},${clamp(ps.life,0,1)*0.8})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = c.hex; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(ps.x,ps.y,ps.r,0,TAU); ctx.stroke();
    ctx.shadowBlur=0;
    ctx.strokeStyle = `rgba(255,255,255,${clamp(ps.life,0,1)*0.3})`;
    ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(ps.x,ps.y,ps.r*0.7,0,TAU); ctx.stroke();
  }
}

function drawFx(){
  for(const e of fx){
    const c = COLORS[e.c];
    if(e.type==='ring'){
      const t = 1 - e.life/0.45;
      const r = lerp(8, 50, t);
      ctx.strokeStyle = `rgba(${c.rgb},${(1-t)*0.8})`;
      ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.arc(e.x,e.y,r,0,TAU); ctx.stroke();
    } else if(e.type==='shower'){
      if(!e.parts) continue;
      for(const pt of e.parts){
        const a = clamp(pt.life,0,1);
        ctx.fillStyle = `rgba(${c.rgb},${a})`;
        ctx.fillRect(pt.x-1.5, pt.y-1.5, 3,3);
      }
    }
  }
}

function drawScene(dt){
  ctx.save();
  if(shake>0){
    ctx.translate(rand(-shake,shake), rand(-shake,shake));
  }
  drawBg(dt);
  drawParticles();
  drawPulses();
  drawFx();
  drawPlayer();
  ctx.restore();
}

const elScore = document.getElementById('score');
const elCombo = document.getElementById('combo').querySelector('.x');
const elLives = document.getElementById('lives');
const elEnergy = document.getElementById('energyFill');
const elEnergyHint = document.getElementById('energyHint');
function updateHud(){
  elScore.textContent = score;
  elCombo.textContent = combo>0 ? `×${1+Math.floor(combo/4)*0.5}` : '×1';
  elCombo.parentElement.firstChild.textContent = combo>0 ? `连击 ${combo} · ` : '连击 ';
  let s='';
  for(let i=0;i<3;i++) s += i<lives ? '<span class="h">◆</span>' : '<span class="g">◇</span>';
  elLives.innerHTML = s;
  const pct = energy/maxEnergy*100;
  elEnergy.style.width = pct+'%';
  elEnergyHint.textContent = energy>=maxEnergy ? '蓄满! Q / 右键 释放' : '吸收光粒蓄能';
}

function startGame(){
  audio.ensure(); audio.resume();
  score=0; combo=0; bestCombo=0; lives=3; energy=0;
  elapsed=0; spawnTimer=0; spawnInterval=1.1; difficulty=0;
  particles=[]; fx=[]; pulses=[];
  resetPlayer();
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('overScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  state='play';
}

function endGame(){
  state='over';
  audio.gameOver();
  if(score>best){ best=score; localStorage.setItem('pc_best', best); }
  document.getElementById('finalScore').textContent = score;
  document.getElementById('finalBest').textContent = `最佳 ${best} · 最高连击 ${bestCombo}`;
  document.getElementById('overNote').textContent = score>=best && score>0 ? '新纪录! 光芒永驻。' : '继续追寻光的律动。';
  document.getElementById('overScreen').classList.remove('hidden');
  document.getElementById('hud').classList.add('hidden');
}

let last=performance.now();
function loop(now){
  const dt = Math.min(0.04, (now-last)/1000);
  last = now;

  if(state==='play'){
    elapsed += dt;
    difficulty = Math.min(10, elapsed/22);
    spawnTimer -= dt;
    spawnInterval = Math.max(0.32, 1.1 - difficulty*0.075);
    if(spawnTimer<=0){
      const burst = 1 + (Math.random()< (0.15+difficulty*0.04) ? 1 : 0);
      for(let i=0;i<burst;i++) spawnParticle();
      spawnTimer = spawnInterval;
    }
    updatePlayer(dt);
    updateParticles(dt);
    updatePulses(dt);
    checkCollisions();
    updateFx(dt);
    updateHud();
  } else {
    for(const s of stars) s.a += Math.sin(elapsed*s.s + s.x)*0.01;
    elapsed += dt;
    updateFx(dt);
  }

  drawScene(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);

resetPlayer();
})();
</script>
</body>
</html>
```

## 备注

- 以上源代码即为软件的全部源代码,无其他源文件。
- 软件不引用任何第三方库、外部代码、网络资源。
- 所有 HTML/CSS/JavaScript 代码均由作者 165558 原创。
- 提交时建议按软著要求排版为 Word 文档后导出 PDF。
