import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {DocRenderer} from './engine/renderer.js';
import {Overlay} from './engine/overlay.js';
import {AudioEngine} from './engine/audio.js';
import {chapters, chapterAt, shotAt} from './engine/timeline.js';
import chaptersData from '../data/chapters.json';

const SRC = '/audio/vo-full.mp3';

function fmt(n) {
  if (!Number.isFinite(n)) return '0:00';
  const m = Math.floor(n / 60);
  const s = Math.floor(n % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const rendererRef = useRef(null);
  const overlayRef = useRef(null);
  const audioEngineRef = useRef(null);
  const audioElRef = useRef(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [volumes, setVolumes] = useState({master: 1, vo: 1, music: 0.55, sfx: 0.6});
  const [chapterIndex, setChapterIndex] = useState(0);
  const [shotLabel, setShotLabel] = useState('');
  const [boardOpen, setBoardOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [fullscreen, setFullscreen] = useState(false);

  const audioEl = useMemo(() => new Audio(SRC), []);

  const renderAt = useCallback((t) => {
    const r = rendererRef.current;
    const o = overlayRef.current;
    if (!r || !o) return;
    r.draw(t);
    o.draw(t, captions);
  }, [captions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    const renderer = new DocRenderer(canvas);
    const overlay = new Overlay(overlayCanvas);
    rendererRef.current = renderer;
    overlayRef.current = overlay;
    const engine = new AudioEngine();
    audioEngineRef.current = engine;
    renderer.draw(0);
    overlay.draw(0, true);
    setDuration(chaptersData.duration);
  }, []);

  useEffect(() => {
    const el = audioEl;
    const onMeta = () => {
      setDuration(el.duration || chaptersData.duration);
      rendererRef.current?.draw(0);
    };
    const onTime = () => {
      setTime(el.currentTime);
      const ch = chapterAt(el.currentTime);
      setChapterIndex(chapters.findIndex(c => c.id === ch.id));
      const shot = shotAt(el.currentTime);
      setShotLabel(shot?.label || '');
      renderAt(el.currentTime);
    };
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('ended', () => setPlaying(false));
    return () => {
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('ended', () => setPlaying(false));
      el.pause();
    };
  }, [renderAt]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const el = audioEl;
      if (el && !el.paused) {
        renderAt(el.currentTime);
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, renderAt]);

  const play = useCallback(async () => {
    const engine = audioEngineRef.current;
    engine?.ensure();
    const el = audioEl;
    try {
      await el.play();
      setPlaying(true);
      setStarted(true);
      engine?.setDuck(0.16);
      engine?.chapter(chapterIndex);
    } catch (err) {
      setStarted(false);
      setToast('Tap play to enable audio in this preview.');
    }
  }, [chapterIndex]);

  const pause = useCallback(() => {
    audioEl.pause();
    setPlaying(false);
    audioEngineRef.current?.setDuck(0.55);
  }, []);

  const toggle = useCallback(() => {
    if (playing) pause();
    else play();
  }, [playing, pause, play]);

  const seek = useCallback((t) => {
    const clamped = Math.max(0, Math.min(chaptersData.duration, t));
    audioEl.currentTime = clamped;
    setTime(clamped);
    const ch = chapterAt(clamped);
    setChapterIndex(chapters.findIndex(c => c.id === ch.id));
    const shot = shotAt(clamped);
    setShotLabel(shot?.label || '');
    renderAt(clamped);
    audioEngineRef.current?.chapter(chapters.findIndex(c => c.id === ch.id));
  }, [renderAt]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.code === 'ArrowRight') seek(time + 1);
      if (e.code === 'ArrowLeft') seek(time - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, seek, time]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    audioEngineRef.current?.setLevels({master: volumes.master, vo: 1, music: volumes.music, sfx: volumes.sfx});
    audioEl.volume = volumes.master * volumes.vo;
  }, [volumes]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const lockedRender = () => setToast('Rendering is locked. Say “render” to unlock the 2560×1440 export.');

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-ink text-white">
      <div ref={stageRef} className="absolute inset-0">
        <canvas ref={canvasRef} width="1920" height="1080" className="block h-full w-full" />
        <canvas ref={overlayCanvasRef} width="1920" height="1080" className="pointer-events-none absolute inset-0 block h-full w-full" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div>
          <div className="text-[11px] uppercase tracking-[0.24em] text-sky-200/60">Narration-locked 3D documentary</div>
          <div className="mt-1 text-sm font-semibold text-white/90">The Hidden World Inside Your Smartphone</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button onClick={() => setBoardOpen(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Shot board</button>
          <button onClick={() => setCaptions(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Captions {captions ? 'on' : 'off'}</button>
          <button onClick={toggleFullscreen} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Fullscreen</button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[76px] flex justify-center">
        <div className="pointer-events-auto w-full max-w-3xl px-4">
          <input
            type="range" min="0" max={chaptersData.duration || 1} step="0.05" value={Math.min(time, chaptersData.duration || 1)}
            onChange={e => seek(parseFloat(e.target.value))}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sky-300"
          />
        </div>
      </div>

      <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 bg-gradient-to-t from-ink/90 via-ink/55 to-transparent px-4 pb-4 pt-12">
        <button onClick={toggle} className="grid h-11 w-11 place-items-center rounded-full bg-white/12 text-white ring-1 ring-white/15 hover:bg-white/20" aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <div className="min-w-[180px] text-xs tabular-nums text-white/70">
          <div>{fmt(time)}</div>
          <div className="text-white/35">{fmt(duration)}</div>
        </div>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          VO
          <input type="range" min="0" max="1.5" step="0.01" value={volumes.vo} onChange={e => setVolumes(v => ({...v, vo: parseFloat(e.target.value)}))} className="w-24 accent-sky-300" />
        </label>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          Music
          <input type="range" min="0" max="1" step="0.01" value={volumes.music} onChange={e => setVolumes(v => ({...v, music: parseFloat(e.target.value)}))} className="w-20 accent-sky-300" />
        </label>
        <button onClick={lockedRender} className="ml-2 rounded-full border border-amber-200/30 bg-amber-200/10 px-4 py-2 text-xs font-semibold text-amber-100 ring-1 ring-amber-200/15 hover:bg-amber-200/15" aria-disabled="true">
          🔒 Render locked
        </button>
      </div>

      {!started && (
        <div className="absolute inset-0 grid place-items-center bg-ink/35 backdrop-blur-[2px]">
          <div className="text-center">
            <button onClick={play} className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-ink">Play the film</button>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/60">The narration is locked to picture. Audio starts on tap; use the timeline or chapter buttons to navigate.</p>
          </div>
        </div>
      )}

      {boardOpen && (
        <div className="absolute right-4 top-24 z-20 max-h-[60vh] w-[340px] overflow-auto rounded-2xl border border-white/12 bg-ink/80 p-3 text-xs backdrop-blur">
          <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-sky-200/60">Shot board</div>
          {chapters.map(ch => (
            <div key={ch.id} className="mb-3">
              <div className="mb-1 font-semibold text-white/80">{ch.title}</div>
              {ch.shots.map(s => (
                <button key={s.id} onClick={() => seek(s.start)} className="block w-full rounded px-1.5 py-1 text-left text-white/55 hover:bg-white/8 hover:text-white/90">
                  <span className="font-mono text-[10px] text-sky-200/60">{fmt(s.start)}</span> {s.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {toast && <div className="absolute bottom-28 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-ink/90 px-4 py-2 text-xs text-white/85 backdrop-blur">{toast}</div>}
    </div>
  );
}
