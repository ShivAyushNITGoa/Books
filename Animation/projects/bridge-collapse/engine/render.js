// Frame renderer. Deterministic: frame N is a pure function of the shot list,
// the clock and the scene code, so any frame can be re-rendered alone.
import {createCanvas, loadImage, GlobalFonts} from '@napi-rs/canvas';
import {readFileSync, existsSync, mkdirSync, writeFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {C, W, H, FPS} from './palette.js';
import * as D from './draw.js';
import {clamp, smooth, mix, easeOut, easeInOut} from './camera.js';
import * as SC from './scenes.js';

export const SCENES = Object.fromEntries(Object.entries(SC).filter(([,v])=>v && typeof v.draw==='function'));

export class Renderer {
  constructor(dir, opts={}){
    this.dir = dir;
    this.plan = JSON.parse(readFileSync(path.join(dir,'render/shots.json'),'utf8'));
    // Render scale: every scene draws in the logical 1280x720 world (screen-HUD
    // code hardcodes D.WIDTH/HEIGHT), so 2K is produced by scaling the whole
    // transform, not by changing the world.
    this.scale = Number(opts.scale || this.plan.scale || 1);
    this.canvas = createCanvas(this.plan.width*this.scale, this.plan.height*this.scale);
    this.ctx = this.canvas.getContext('2d');
    this.logo = null;
    this.captionsOn = opts.captions !== false;
    this.logoMode = opts.logo || 'end';   // end | all
    this.dpr = 1;
  }
  async init(){
    // Local fonts only - no CDN, no webfont fetch. Registered under explicit
    // family names so the drawing code never depends on a filename.
    const fontDir = path.join(this.dir,'assets/fonts');
    const REG = [
      ['Caption-Heavy.ttf','CaptionHeavy'],   // heavy grotesque: captions, titles
      ['DejaVuSans-Bold.ttf','FilmBold'],     // labels, numbers, UI
      ['DejaVuSans.ttf','FilmBody'],          // small copy
    ];
    for (const [file, family] of REG){
      const fp = path.join(fontDir,file);
      if (!existsSync(fp)) { console.warn('font missing:', file); continue }
      try { GlobalFonts.registerFromPath(fp, family); }
      catch(e){ console.warn('font failed', file, e.message) }
    }
    this.fonts = GlobalFonts.families.map(f=>f.family);
    const lp = path.join(this.dir,'assets/logo/logo-circle.png');
    if (existsSync(lp)) this.logo = await loadImage(lp);
    // ordered shot lookup by start time
    this.shots = this.plan.shots;
    return this;
  }
  shotAt(t){
    const s = this.shots;
    let lo=0, hi=s.length-1;
    if (t < s[0].t0) return {shot:s[0], idx:0};
    while (lo<hi){ const mid=(lo+hi+1)>>1; if (s[mid].t0<=t) lo=mid; else hi=mid-1; }
    return {shot:s[lo], idx:lo};
  }
  drawFrame(frame){
    const t = frame / this.plan.fps;
    const {shot, idx} = this.shotAt(t);
    const scene = SCENES[shot.scene];
    const ctx = this.ctx;
    ctx.setTransform(this.scale,0,0,this.scale,0,0);
    ctx.clearRect(0,0,this.plan.width,this.plan.height);
    ctx.save();

    // camera: authored base + authored drift + authored dolly
    // Guard the progress value: a missing or zero duration used to produce NaN,
    // which reached the canvas as a gradient argument and crashed the renderer
    // with an opaque Skia error rather than a useful one.
    const dur = Number.isFinite(shot.dur) && shot.dur > 0
      ? shot.dur : Math.max(1e-3, (shot.t1 ?? 0) - (shot.t0 ?? 0));
    const local = t - (shot.t0 ?? 0);
    const frac = clamp(Number.isFinite(dur) && dur > 0 ? local/dur : 0);
    if (!Number.isFinite(frac)) throw new Error('bad shot timing: '+JSON.stringify({t0:shot.t0,t1:shot.t1,dur:shot.dur}));
    const driftU = t;              // drift is continuous across cuts, like a slow rig
    const cam = {
      x: shot.cam.x + Math.sin(driftU*0.361 + idx*1.7) * shot.driftX,
      y: shot.cam.y + Math.cos(driftU*0.287 + idx*2.3) * shot.driftY,
      zoom: shot.cam.zoom * (1 + shot.dolly * easeInOut(frac)),
      rot: shot.cam.rot || 0,
    };
    // shake hooks for impact moments
    if (!Number.isFinite(cam.x) || !Number.isFinite(cam.y) || !Number.isFinite(cam.zoom)){
      throw new Error('non-finite camera '+JSON.stringify(cam));
    }
    if (this.shake && this.shake.t > 0){
      const k = this.shake.t;
      cam.x += Math.sin(frame*2.7)*this.shake.a*k;
      cam.y += Math.cos(frame*3.1)*this.shake.a*k*0.6;
    }
    ctx.translate(this.plan.width/2, this.plan.height/2);
    if (cam.rot) ctx.rotate(cam.rot);
    ctx.translate(-this.plan.width/2, -this.plan.height/2);
    D.bind(ctx, cam, this.plan.width, this.plan.height);

    const env = {cam, t, frame, tf: this.freezeT?.[shot.scene] ?? null,
                 pfLast: this.freezeP?.[shot.scene] ?? null};
    ctx.save();
    try { scene.draw(ctx, local, {frac, index:idx, dur:shot.dur, p:frac, framing:shot.framing, logo:this.logoT(ctx)}, env); }
    catch(e){
      this.errors = this.errors || [];
      this.errors.push({frame, scene:shot.scene, msg:e.message});
      // never ship a silently broken frame: paint the fault so it cannot pass review
      ctx.save(); ctx.fillStyle='#b3261e'; ctx.fillRect(0,0,this.plan.width,this.plan.height);
      ctx.fillStyle='#fff'; ctx.font='bold 26px "DejaVu Sans"'; ctx.textAlign='center';
      ctx.fillText('RENDER ERROR: '+shot.scene, this.plan.width/2, this.plan.height/2-14);
      ctx.font='18px "DejaVu Sans"';
      ctx.fillText(e.message, this.plan.width/2, this.plan.height/2+22);
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();

    // overlays are in screen space, unaffected by camera
    this.vignette(ctx);
    if (this.captionsOn) this.drawCaptions(ctx, t, shot);
    if (this.logoMode==='all') this.drawBug(ctx, t);
    return this.canvas;
  }
  logoImage(){ return this.logo; }
  logoT(){ return this.logo; }
  vignette(ctx){
    const g = ctx.createRadialGradient(W/2,H/2,H*0.42, W/2,H/2,H*0.95);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(10,16,26,0.22)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  }
  drawCaptions(ctx, t, shot){
    const cues = shot.captions.filter(c=> t>=c.s-0.001 && t<=c.e+0.001);
    if (!cues.length) return;
    const c = cues[cues.length-1];
    const life = c.e-c.s;
    const a = clamp(Math.min((t-c.s)/0.14, (c.e-t)/0.12) ) * 0.97;
    const pop = 1 + 0.018*(1-easeOut(clamp((t-c.s)/0.16)));
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.translate(W/2, H-96);
    ctx.scale(pop,pop);
    ctx.font = '25px "CaptionHeavy"';
    const lines = wrap(ctx, c.text);
    const lh = 34, padX=26, padY=15;
    const wid = Math.max(...lines.map(l=>ctx.measureText(l).width)) + padX*2;
    const hei = lines.length*lh + padY*2 - 6;
    ctx.fillStyle='rgba(14,20,30,0.78)';
    ctx.beginPath(); ctx.roundRect(-wid/2, -hei/2, wid, hei, 10); ctx.fill();
    // amber edge accent, echoes the logo
    ctx.fillStyle=C.amber;
    ctx.beginPath(); ctx.roundRect(-wid/2, -hei/2+7, 4, hei-14, 2); ctx.fill();
    ctx.font='25px "CaptionHeavy"'; ctx.textAlign='center'; ctx.textBaseline='middle';
    lines.forEach((l,i)=>{
      ctx.fillStyle = '#f4f7fa';
      ctx.fillText(l, 0, -hei/2 + padY + lh*(i+0.5) - 4);
    });
    ctx.restore();
  }
  drawBug(ctx, t){
    if (!this.logo) return;
    const s=76, pad=26;
    ctx.save(); ctx.globalAlpha=0.82;
    ctx.drawImage(this.logo, W-pad-s, pad, s, s);
    ctx.restore();
  }
  // ---- frame output
  // toPNG is for stills. The video path uses raw RGBA (canvas.data()) piped
  // straight into ffmpeg: no per-frame PNG encode, no intermediate files.
  toPNG(){ return this.canvas.toBuffer('image/png'); }
  toRGBA(){ return this.canvas.data(); }
}

// Caption-Heavy is a static weight; Inter is variable so Regular/Bold resolve
// through the weight axis. Both live in assets/fonts (vendored from this repo).
// Static faces only: Inter here is a variable font whose default instance is
// thin, and the canvas API cannot select an axis, so a bold request silently
// falls back to hairline. These two are real weights.
function fontNameFor(f){
  if (/caption/i.test(f)) return 'FilmBold';
  if (/dejavu|sans/i.test(f)) return 'FilmBody';
  return null;                                  // skip anything else
}

function wrap(ctx, text, maxChars, size){
  ctx.save(); ctx.font='25px "CaptionHeavy"';
  const words = text.split(' ');
  const lines=[]; let cur='';
  const tooWide = str => ctx.measureText(str).width > W*0.74;
  for (const w of words){
    const cand = cur? cur+' '+w : w;
    if (cur && tooWide(cand)) { lines.push(cur); cur=w; }
    else cur=cand;
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines.slice(0,3);
}
