import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {DocRenderer} from './engine/renderer.js';
import {Overlay} from './engine/overlay.js';
import {AudioEngine} from './engine/audio.js';
import {chapters, chapterAt, shotAt} from './engine/timeline.js';
import chaptersData from '../data/chapters.json';

const SRC = '/audio/vo-full.mp3';
const PREFS_KEY = 'smartphone-3d/prefs';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function fmt(n, tenths = false) {
  if (!Number.isFinite(n)) return '0:00';
  const total = Math.max(0, n);
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  const base = `${m}:${String(s).padStart(2, '0')}`;
  return tenths ? `${base}.${Math.floor((total % 1) * 10)}` : base;
}

function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    return {
      captions: typeof raw.captions === 'boolean' ? raw.captions : true,
      music: typeof raw.music === 'number' ? raw.music : 0.55,
      master: typeof raw.master === 'number' ? raw.master : 1,
    };
  } catch {
    return {captions: true, music: 0.55, master: 1};
  }
}

export default function App() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const rendererRef = useRef(null);
  const overlayRef = useRef(null);
  const audioEngineRef = useRef(null);
  const scrubTimer = useRef(0);
  const scrubbingRef = useRef(false);
  const resumeAfterScrub = useRef(false);
  const prefsRef = useRef(loadPrefs());

  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(chaptersData.duration);
  const [status, setStatus] = useState('paused');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [shotLabel, setShotLabel] = useState('');
  const [captions, setCaptions] = useState(prefsRef.current.captions);
  const [volumes, setVolumes] = useState({
    master: prefsRef.current.master,
    vo: 1,
    music: prefsRef.current.music,
    sfx: 0.6,
  });
  const [boardOpen, setBoardOpen] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [scrub, setScrub] = useState(null);
  const [toast, setToast] = useState('');
  const [fullscreen, setFullscreen] = useState(false);

  const audioEl = useMemo(() => {
    const el = new Audio(SRC);
    el.preload = 'auto';
    return el;
  }, []);

  const toastTimer = useRef(0);
  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const drawAt = useCallback((t) => {
    const r = rendererRef.current;
    const o = overlayRef.current;
    if (r) {
      try {
        r.draw(t);
      } catch (err) {
        console.error('[render]', err);
        showToast('A frame failed to render — seek to reset.');
      }
    }
    if (o) o.draw(t, captions);
  }, [captions, showToast]);

  const metaAt = useCallback((t) => {
    const ch = chapterAt(t);
    if (!ch) return;
    const idx = chapters.findIndex(c => c.id === ch.id);
    setChapterIndex(idx);
    setShotLabel(shotAt(t)?.label || '');
  }, []);

  // --- engine bootstrap -------------------------------------------------
  useEffect(() => {
    const renderer = new DocRenderer(canvasRef.current);
    const overlay = new Overlay(overlayCanvasRef.current);
    rendererRef.current = renderer;
    overlayRef.current = overlay;
    audioEngineRef.current = new AudioEngine();
    setDuration(chaptersData.duration);
    drawAt(0);
    metaAt(0);
    return () => {
      audioEl.pause();
      audioEngineRef.current?.destroy?.();
      rendererRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // --- audio element events ---------------------------------------------
  useEffect(() => {
    const onMeta = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) setDuration(audioEl.duration);
      drawAt(0);
    };
    const onPlay = () => setStatus('playing');
    const onPause = () => setStatus((s) => (s === 'ended' ? s : 'paused'));
    const onWaiting = () => setStatus((s) => (s === 'playing' ? 'loading' : s));
    const onEnded = () => setStatus('ended');
    const onError = () => {
      setStatus('error');
      showToast('The narration file could not be loaded. Reload the page to retry.');
    };
    audioEl.addEventListener('loadedmetadata', onMeta);
    audioEl.addEventListener('playing', onPlay);
    audioEl.addEventListener('pause', onPause);
    audioEl.addEventListener('waiting', onWaiting);
    audioEl.addEventListener('ended', onEnded);
    audioEl.addEventListener('error', onError);
    return () => {
      audioEl.removeEventListener('loadedmetadata', onMeta);
      audioEl.removeEventListener('playing', onPlay);
      audioEl.removeEventListener('pause', onPause);
      audioEl.removeEventListener('waiting', onWaiting);
      audioEl.removeEventListener('ended', onEnded);
      audioEl.removeEventListener('error', onError);
    };
  }, [audioEl, drawAt, showToast]);

  // --- frame loop --------------------------------------------------------
  useEffect(() => {
    if (status !== 'playing') return undefined;
    let raf = 0;
    let lastUi = 0;
    const tick = (now) => {
      if (audioEl.paused) {
        setStatus('paused');
        return;
      }
      const t = audioEl.currentTime;
      drawAt(t);
      if (now - lastUi > 90) {
        lastUi = now;
        setTime(t);
        metaAt(t);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, drawAt, metaAt]);

  // --- transport ---------------------------------------------------------
  const play = useCallback(async () => {
    if (status === 'playing' || status === 'loading') return;
    if (status === 'ended') {
      audioEl.currentTime = 0;
      setTime(0);
    }
    audioEngineRef.current?.ensure();
    setStatus('loading');
    try {
      await audioEl.play();
      setStatus('playing');
      audioEngineRef.current?.setDuck(0.16);
      audioEngineRef.current?.chapter(chapterIndex);
    } catch (err) {
      setStatus('paused');
      showToast('Playback was blocked — tap play once more.');
    }
  }, [status, chapterIndex, showToast]);

  const pause = useCallback(() => {
    audioEl.pause();
    setStatus('paused');
    audioEngineRef.current?.setDuck(0.55);
  }, []);

  const toggle = useCallback(() => {
    if (status === 'playing' || status === 'loading') pause();
    else play();
  }, [status, play, pause]);

  const seek = useCallback((t, commit = true) => {
    const clamped = clamp(t, 0, duration);
    if (commit) {
      audioEl.currentTime = clamped;
      setTime(clamped);
      setScrub(null);
    }
    drawAt(clamped);
    metaAt(clamped);
  }, [duration, drawAt, metaAt]);

  const scrubTo = useCallback((t) => {
    const clamped = clamp(t, 0, duration);
    setScrub(clamped);
    drawAt(clamped);
    metaAt(clamped);
    clearTimeout(scrubTimer.current);
    scrubTimer.current = setTimeout(() => {
      if (!scrubbingRef.current) {
        audioEl.currentTime = clamped;
        setTime(clamped);
        setScrub(null);
      }
    }, 180);
  }, [duration, drawAt, metaAt]);

  const endScrub = useCallback((t) => {
    clearTimeout(scrubTimer.current);
    scrubbingRef.current = false;
    seek(t, true);
    if (resumeAfterScrub.current && status === 'paused') {
      resumeAfterScrub.current = false;
      play();
    }
  }, [seek, status, play]);

  // A pointer released outside the scrubber must not leave the UI stuck in
  // scrubbing mode (which would suppress the idle overlay).
  useEffect(() => {
    const onUp = () => { scrubbingRef.current = false; };
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  // --- keyboard ----------------------------------------------------------
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      switch (e.code) {
        case 'Space': e.preventDefault(); toggle(); break;
        case 'ArrowRight': e.preventDefault(); seek(time + (e.shiftKey ? 5 : 1)); break;
        case 'ArrowLeft': e.preventDefault(); seek(time - (e.shiftKey ? 5 : 1)); break;
        case 'KeyJ': seek(time - 10); break;
        case 'KeyL': seek(time + 10); break;
        case 'KeyM': setVolumes(v => ({...v, master: v.master > 0.01 ? 0 : 1})); break;
        case 'KeyC': setCaptions(v => !v); break;
        case 'KeyF': toggleFullscreen(); break;
        case 'Home': seek(0); break;
        case 'End': seek(duration - 0.1); break;
        default:
          if (/^Digit[1-9]$/.test(e.code)) {
            const idx = parseInt(e.code.slice(5), 10) - 1;
            const ch = chapters[idx];
            if (ch) seek(Math.max(ch.gapStart, ch.t0) + 0.01);
          }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, seek, time, duration]);

  // --- lifecycle ---------------------------------------------------------
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && status === 'playing') pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [status, pause]);

  useEffect(() => {
    audioEl.volume = clamp(volumes.master * volumes.vo, 0, 1);
    audioEngineRef.current?.setLevels({
      master: volumes.master,
      vo: 1,
      music: volumes.music,
      sfx: volumes.sfx,
    });
  }, [volumes]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({captions, music: volumes.music, master: volumes.master}));
    } catch {}
  }, [captions, volumes.music, volumes.master]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  }, []);

  const lockedRender = () => setToast('Rendering is locked. Say “render” to unlock the 2560×1440 export.');

  const activeTime = scrub ?? time;
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-ink text-white">
      <div ref={stageRef} className="absolute inset-0">
        <canvas ref={canvasRef} width="1920" height="1080" className="block h-full w-full" />
        <canvas ref={overlayCanvasRef} width="1920" height="1080" className="pointer-events-none absolute inset-0 block h-full w-full" />
        {(status === 'loading' || status === 'error') && (
          <div className="absolute inset-0 grid place-items-center bg-ink/30 backdrop-blur-[1px]">
            {status === 'loading'
              ? <div className="flex items-center gap-3 text-sm text-white/80"><span className="h-3 w-3 animate-spin rounded-full border-2 border-white/25 border-t-white/90" />Buffering narration…</div>
              : <div className="text-center"><p className="text-sm text-white/90">Narration unavailable</p><button onClick={() => { setStatus('paused'); audioEl.load(); }} className="mt-3 rounded-full bg-white/15 px-4 py-2 text-xs">Reload audio</button></div>}
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div>
          <div className="text-[11px] uppercase tracking-[0.24em] text-sky-200/60">Narration-locked 3D documentary</div>
          <div className="mt-1 text-sm font-semibold text-white/90">The Hidden World Inside Your Smartphone</div>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <span className={`rounded-full px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] ring-1 ${status === 'playing' ? 'bg-emerald-300/15 text-emerald-100 ring-emerald-300/30' : status === 'error' ? 'bg-rose-300/15 text-rose-100 ring-rose-300/30' : 'bg-white/8 text-white/70 ring-white/15'}`}>
            {status === 'playing' ? 'Playing' : status === 'loading' ? 'Loading' : status === 'error' ? 'Error' : status === 'ended' ? 'End' : 'Paused'}
          </span>
          <button onClick={() => setChaptersOpen(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Chapters</button>
          <button onClick={() => setBoardOpen(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Shot board</button>
          <button onClick={() => setCaptions(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Captions {captions ? 'on' : 'off'}</button>
          <button onClick={toggleFullscreen} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Fullscreen</button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[76px] flex justify-center">
        <div className="pointer-events-auto w-full max-w-3xl px-4">
          <input
            type="range" min="0" max={duration || 1} step="0.05"
            value={Math.min(activeTime, duration || 1)}
            onPointerDown={() => { scrubbingRef.current = true; resumeAfterScrub.current = status === 'playing'; if (status === 'playing') pause(); }}
            onChange={e => scrubTo(parseFloat(e.target.value))}
            onPointerUp={e => { scrubbingRef.current = false; endScrub(parseFloat(e.currentTarget.value)); }}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sky-300"
          />
          <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.16em] text-white/40">
            <span>{fmt(activeTime, true)}</span>
            <span>{chapters.length} chapters · {fmt(duration)}</span>
          </div>
        </div>
      </div>

      <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 bg-gradient-to-t from-ink/92 via-ink/55 to-transparent px-4 pb-4 pt-14">
        <button onClick={toggle} className="grid h-11 w-11 place-items-center rounded-full bg-white/12 text-white ring-1 ring-white/15 hover:bg-white/20" aria-label={status === 'playing' ? 'Pause' : 'Play'}>
          {status === 'playing' || status === 'loading' ? '❚❚' : '▶'}
        </button>
        <div className="min-w-[150px] text-xs tabular-nums text-white/70">
          <div>{fmt(time, true)}</div>
          <div className="text-white/35">{fmt(duration)}</div>
        </div>
        <button onClick={() => seek(0)} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/12" aria-label="Restart">⟲ Restart</button>
        <button onClick={() => { const ch = chapters[chapterIndex + 1]; if (ch) seek(Math.max(ch.gapStart, ch.t0) + 0.01); }} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/12" aria-label="Next chapter">Next chapter</button>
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

      {time < 0.05 && status === 'paused' && !scrubbingRef.current && (
        <div className="absolute inset-0 grid place-items-center bg-ink/30 backdrop-blur-[2px]">
          <div className="text-center">
            <button onClick={play} className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-ink">Play the film</button>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/60">The narration is locked to picture. Audio starts on tap; use the timeline, chapters or ← → to navigate.</p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-white/35">Space play · ← → seek · C captions · F fullscreen</p>
          </div>
        </div>
      )}

      {chaptersOpen && (
        <div className="absolute right-4 top-24 z-20 max-h-[60vh] w-[300px] overflow-auto rounded-2xl border border-white/12 bg-ink/85 p-3 text-xs backdrop-blur">
          <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-sky-200/60">Chapters · 11</div>
          {chapters.map((ch, i) => (
            <button key={ch.id} onClick={() => { setChaptersOpen(false); seek(Math.max(ch.gapStart, ch.t0) + 0.01); }}
              className={`block w-full rounded px-1.5 py-1.5 text-left hover:bg-white/8 ${i === chapterIndex ? 'bg-white/10 text-white' : 'text-white/65'}`}>
              <span className="mr-2 font-mono text-[10px] text-sky-200/60">{fmt(ch.t0)}</span>
              <span className="mr-2 text-white/35">{String(i + 1).padStart(2, '0')}</span>
              {ch.title}
            </button>
          ))}
        </div>
      )}

      {boardOpen && (
        <div className="absolute right-4 top-24 z-20 max-h-[60vh] w-[340px] overflow-auto rounded-2xl border border-white/12 bg-ink/85 p-3 text-xs backdrop-blur">
          <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-sky-200/60">Shot board</div>
          {chapters.map(ch => (
            <div key={ch.id} className="mb-3">
              <div className="mb-1 font-semibold text-white/80">{ch.title}</div>
              {ch.shots.map(s => (
                <button key={s.id} onClick={() => { setBoardOpen(false); seek(s.start); }} className="block w-full rounded px-1.5 py-1 text-left text-white/55 hover:bg-white/8 hover:text-white/90">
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
