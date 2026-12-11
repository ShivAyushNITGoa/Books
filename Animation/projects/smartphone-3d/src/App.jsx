import {useCallback, useEffect, useRef, useState} from 'react';
import {DocRenderer} from './engine/renderer.js';
import {Overlay} from './engine/overlay.js';
import {AudioEngine} from './engine/audio.js';
import {chapters, chapterAt, shotAt} from './engine/timeline.js';
import {usePlayer} from './hooks/usePlayer.js';
import chaptersData from '../data/chapters.json';

const PREFS_KEY = 'smartphone-3d/prefs';
const QUALITY = {'540p': [960, 540], '720p': [1280, 720], '1080p': [1920, 1080], '2k': [2560, 1440]};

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
      quality: QUALITY[raw.quality] ? raw.quality : '1080p',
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
  const prefsRef = useRef(loadPrefs());
  const captionsRef = useRef(prefsRef.current.captions);

  const [captions, setCaptions] = useState(prefsRef.current.captions);
  const [volumes, setVolumes] = useState({
    master: prefsRef.current.master,
    vo: 1,
    music: prefsRef.current.music,
    sfx: 0.6,
  });
  const [chapterIndex, setChapterIndex] = useState(0);
  const [boardOpen, setBoardOpen] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [chrome, setChrome] = useState(true);
  const urlQuality = (() => {
    try {
      const q = new URLSearchParams(window.location.search).get('quality');
      return q && QUALITY[q] ? q : null;
    } catch {
      return null;
    }
  })();
  const [quality, setQuality] = useState(urlQuality || prefsRef.current.quality);
  const [fatalError, setFatalError] = useState('');
  const insetRef = useRef(150);
  const scrubbingRef = useRef(false);
  const hideTimer = useRef(0);

  captionsRef.current = captions;

  const toastTimer = useRef(0);
  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const lastFrameRef = useRef(0);
  const drawAt = useCallback((t) => {
    lastFrameRef.current = t;
    const renderer = rendererRef.current;
    if (renderer?.failed) {
      setFatalError('The WebGL context was lost — reload the page to restore the 3D view.');
      return;
    }
    if (renderer) {
      try {
        renderer.draw(t);
      } catch (err) {
        console.error('[render]', err);
        showToast('A frame failed to render — seek to reset.');
      }
    }
    const overlay = overlayRef.current;
    if (overlay) overlay.draw(t, captionsRef.current, insetRef.current);
  }, [showToast]);

  const metaAt = useCallback((t) => {
    const ch = chapterAt(t);
    if (ch) setChapterIndex(chapters.findIndex(c => c.id === ch.id));
  }, []);

  const player = usePlayer({
    total: chaptersData.duration,
    onFrame: drawAt,
    onMeta: metaAt,
  });
  scrubbingRef.current = player.scrubbing;

  useEffect(() => {
    if (player.status !== 'playing') {
      setChrome(true);
      return undefined;
    }
    const reveal = () => {
      setChrome(true);
      clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => {
        if (!scrubbingRef.current) setChrome(false);
      }, 1800);
    };
    window.addEventListener('pointermove', reveal);
    window.addEventListener('pointerdown', reveal);
    window.addEventListener('keydown', reveal);
    reveal();
    return () => {
      clearTimeout(hideTimer.current);
      window.removeEventListener('pointermove', reveal);
      window.removeEventListener('pointerdown', reveal);
      window.removeEventListener('keydown', reveal);
    };
  }, [player.status, drawAt]);

  useEffect(() => {
    insetRef.current = chrome ? 214 : 176;
  }, [chrome]);





  // --- engine bootstrap -------------------------------------------------
  useEffect(() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!gl) throw new Error('WebGL is not available in this browser context.');
      rendererRef.current = new DocRenderer(canvasRef.current);
      overlayRef.current = new Overlay(overlayCanvasRef.current);
      audioEngineRef.current = new AudioEngine();
      drawAt(0);
      metaAt(0);
      if (rendererRef.current && rendererRef.current.renderer?.info?.render?.calls === 0) {
        setFatalError('The renderer produced no frames (WebGL or shader failure).');
      }
    } catch (err) {
      console.error('[boot]', err);
      setFatalError(err?.message || String(err));
      rendererRef.current = null;
      overlayRef.current = null;
    }
    return () => {
      player.pause();
      rendererRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // --- global fault capture ---------------------------------------------
  useEffect(() => {
    const onError = (e) => {
      if (e?.message && !String(e.message).includes('ResizeObserver')) setFatalError(String(e.message));
    };
    const onReject = (e) => setFatalError(e?.reason?.message || String(e?.reason || 'Unhandled rejection'));
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onReject);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onReject);
    };
  }, []);

  // --- render resolution -------------------------------------------------
  useEffect(() => {
    const [width, height] = QUALITY[quality] || QUALITY['1080p'];
    rendererRef.current?.setResolution(width, height);
    overlayRef.current?.setResolution(width, height);
    // Resizing a canvas clears its drawing buffer; repaint the last frame so
    // switching quality (or opening ?quality=2k) never leaves a blank page.
    if (rendererRef.current) drawAt(lastFrameRef.current);
  }, [quality]);

  // --- audio levels ------------------------------------------------------
  useEffect(() => {
    audioEngineRef.current?.setLevels({
      master: volumes.master,
      vo: 1,
      music: volumes.music,
      sfx: volumes.sfx,
    });
    player.elRef.current.volume = Math.max(0, Math.min(1, volumes.master * volumes.vo));
  }, [volumes]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        captions,
        music: volumes.music,
        master: volumes.master,
        sfx: volumes.sfx,
        quality,
      }));
    } catch {}
  }, [captions, volumes.music, volumes.master, volumes.sfx, quality]);

  // --- keyboard ----------------------------------------------------------
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      const el = player.elRef.current;
      const now = el.currentTime;
      switch (e.code) {
        case 'Space': e.preventDefault(); player.toggle(); break;
        case 'ArrowRight': e.preventDefault(); player.seek(now + (e.shiftKey ? 5 : 1)); break;
        case 'ArrowLeft': e.preventDefault(); player.seek(now - (e.shiftKey ? 5 : 1)); break;
        case 'KeyJ': player.seek(now - 10); break;
        case 'KeyL': player.seek(now + 10); break;
        case 'KeyM': setVolumes(v => ({...v, master: v.master > 0.01 ? 0 : 1})); break;
        case 'KeyC': setCaptions(v => !v); break;
        case 'KeyF': toggleFullscreen(); break;
        case 'Home': player.seek(0); break;
        case 'End': player.seek(player.duration - 0.1); break;
        default:
          if (/^Digit[1-9]$/.test(e.code)) {
            const ch = chapters[parseInt(e.code.slice(5), 10) - 1];
            if (ch) player.seek(Math.max(ch.gapStart, ch.t0) + 0.01);
          }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [player.toggle, player.seek, player.duration, toggleFullscreen]);

  // --- fullscreen --------------------------------------------------------
  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const lockedRender = () => setToast('Rendering is locked. Say “render” to unlock the 2560×1440 export.');

  const activeTime = player.scrub ?? player.time;
  const statusLabel = {
    playing: 'Playing',
    loading: 'Loading',
    paused: 'Paused',
    ended: 'End',
    error: 'Audio error',
  }[player.status] || 'Paused';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-ink text-white">
      <div ref={stageRef} className="absolute inset-0">
        <canvas ref={canvasRef} width="1920" height="1080" className="block h-full w-full" />
        <canvas ref={overlayCanvasRef} width="1920" height="1080" className="pointer-events-none absolute inset-0 block h-full w-full" />
        {player.status === 'loading' && (
          <div className="absolute inset-0 grid place-items-center bg-ink/30 backdrop-blur-[1px]">
            <div className="flex items-center gap-3 text-sm text-white/80">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/25 border-t-white/90" />Buffering narration…
            </div>
          </div>
        )}
        {fatalError && (
          <div className="absolute inset-0 grid place-items-center bg-ink/55 p-6 backdrop-blur-[2px]">
            <div className="max-w-md rounded-2xl border border-white/12 bg-ink/90 p-5 text-center">
              <p className="text-sm font-semibold text-white/90">The 3D view could not start</p>
              <p className="mt-2 break-words font-mono text-[11px] leading-relaxed text-rose-200/80">{fatalError}</p>
              <p className="mt-3 text-xs leading-relaxed text-white/55">This usually means WebGL is disabled or unavailable in the preview frame. Try a browser with hardware acceleration enabled, or open the same URL directly (not inside an embedded preview).</p>
            </div>
          </div>
        )}
        {player.status === 'error' && (
          <div className="absolute inset-0 grid place-items-center bg-ink/40 backdrop-blur-[1px]">
            <div className="text-center">
              <p className="text-sm text-white/90">Narration unavailable</p>
              <button onClick={player.retry} className="mt-3 rounded-full bg-white/15 px-4 py-2 text-xs">Reload audio</button>
            </div>
          </div>
        )}
      </div>

      <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5 transition-opacity duration-300 ${chrome ? 'opacity-100' : 'opacity-0'}`}>
        <div>
          <div className="text-[11px] uppercase tracking-[0.24em] text-sky-200/60">Narration-locked 3D documentary</div>
          <div className="mt-1 text-sm font-semibold text-white/90">The Hidden World Inside Your Smartphone</div>
        </div>
        <div className={`flex items-center gap-2 ${chrome ? 'pointer-events-auto' : 'pointer-events-none'}`}>
          <span className={`rounded-full px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] ring-1 ${player.status === 'playing' ? 'bg-emerald-300/15 text-emerald-100 ring-emerald-300/30' : player.status === 'error' ? 'bg-rose-300/15 text-rose-100 ring-rose-300/30' : 'bg-white/8 text-white/70 ring-white/15'}`}>
            {statusLabel}
          </span>
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-ink/55 px-1.5 py-1 text-[10px] backdrop-blur">
            {Object.keys(QUALITY).filter(q => q !== '2k').map(q => (
              <button key={q} onClick={() => setQuality(q)} className={`rounded-full px-2 py-0.5 ${quality === q ? 'bg-white/18 text-white' : 'text-white/50 hover:text-white/85'}`}>{q}</button>
            ))}
          </div>
          <button onClick={() => { setChaptersOpen(v => !v); setBoardOpen(false); }} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Chapters</button>
          <button onClick={() => { setBoardOpen(v => !v); setChaptersOpen(false); }} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Shot board</button>
          <button onClick={() => setCaptions(v => !v)} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">Captions {captions ? 'on' : 'off'}</button>
          <button onClick={toggleFullscreen} className="rounded-full border border-white/15 bg-ink/55 px-3 py-1.5 text-xs backdrop-blur">{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>
        </div>
      </div>

      <div className={`pointer-events-none absolute inset-x-0 bottom-[152px] flex justify-center transition-opacity duration-300 ${chrome ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`w-full max-w-3xl px-4 ${chrome ? 'pointer-events-auto' : 'pointer-events-none'}`}>
          <input
            type="range" min="0" max={player.duration || 1} step="0.05"
            value={Math.min(activeTime, player.duration || 1)}
            onPointerDown={player.beginScrub}
            onChange={e => player.scrubTo(parseFloat(e.target.value))}
            onPointerUp={e => player.endScrub(parseFloat(e.currentTarget.value))}
            className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-sky-300"
          />
          <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.16em] text-white/40">
            <span>{fmt(activeTime, true)}</span>
            <span>{chapters.length} chapters · {fmt(player.duration)}</span>
          </div>
        </div>
      </div>

      <div className={`absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 bg-gradient-to-t from-ink/92 via-ink/55 to-transparent px-4 pb-4 pt-14 transition-opacity duration-300 ${chrome ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}>
        <button onClick={player.toggle} className="grid h-11 w-11 place-items-center rounded-full bg-white/12 text-white ring-1 ring-white/15 hover:bg-white/20" aria-label={player.status === 'playing' ? 'Pause' : 'Play'}>
          {player.status === 'playing' || player.status === 'loading' ? '❚❚' : '▶'}
        </button>
        <div className="min-w-[150px] text-xs tabular-nums text-white/70">
          <div>{fmt(player.time, true)}</div>
          <div className="text-white/35">{fmt(player.duration)}</div>
        </div>
        <button onClick={() => player.seek(0)} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/12">⟲ Restart</button>
        <button onClick={() => { const next = chapters[chapterIndex + 1]; if (next) player.seek(Math.max(next.gapStart, next.t0) + 0.01); }} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/12">Next chapter</button>
        <button onClick={() => setVolumes(v => ({...v, master: v.master > 0.01 ? 0 : 1}))} className="rounded-full border border-white/15 bg-white/6 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/12" aria-label="Mute">{volumes.master > 0.01 ? '🔊 Sound' : '🔇 Muted'}</button>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          Master
          <input type="range" min="0" max="1.5" step="0.01" value={volumes.master} onChange={e => setVolumes(v => ({...v, master: parseFloat(e.target.value)}))} className="w-16 accent-sky-300" />
        </label>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          VO
          <input type="range" min="0" max="1.5" step="0.01" value={volumes.vo} onChange={e => setVolumes(v => ({...v, vo: parseFloat(e.target.value)}))} className="w-24 accent-sky-300" />
        </label>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          Music
          <input type="range" min="0" max="1" step="0.01" value={volumes.music} onChange={e => setVolumes(v => ({...v, music: parseFloat(e.target.value)}))} className="w-20 accent-sky-300" />
        </label>
        <label className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-white/55">
          SFX
          <input type="range" min="0" max="1" step="0.01" value={volumes.sfx} onChange={e => setVolumes(v => ({...v, sfx: parseFloat(e.target.value)}))} className="w-16 accent-sky-300" />
        </label>
        <button onClick={lockedRender} title="Locked until you say render" className="ml-2 rounded-full border border-amber-200/30 bg-amber-200/10 px-4 py-2 text-xs font-semibold text-amber-100 ring-1 ring-amber-200/15 hover:bg-amber-200/15" aria-disabled="true">
          🔒 Render 2K
        </button>
      </div>

      {player.time < 0.05 && player.status === 'paused' && !player.scrubbing && (
        <div className="absolute inset-0 grid place-items-center bg-ink/30 backdrop-blur-[2px]">
          <div className="text-center">
            <button onClick={player.play} className="rounded-full bg-white px-8 py-4 text-sm font-semibold text-ink">Play the film</button>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/60">The narration is locked to picture. Audio starts on tap; use the timeline, chapters or ← → to navigate.</p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-white/35">Space play · ← → seek · C captions · F fullscreen</p>
          </div>
        </div>
      )}

      {chaptersOpen && (
        <div className="absolute right-4 top-24 z-20 max-h-[60vh] w-[300px] overflow-auto rounded-2xl border border-white/12 bg-ink/85 p-3 text-xs backdrop-blur">
          <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-sky-200/60">Chapters · {chapters.length}</div>
          {chapters.map((ch, i) => (
            <button key={ch.id} onClick={() => { setChaptersOpen(false); player.seek(Math.max(ch.gapStart, ch.t0) + 0.01); }}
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
                <button key={s.id} onClick={() => { setBoardOpen(false); player.seek(s.start); }} className="block w-full rounded px-1.5 py-1 text-left text-white/55 hover:bg-white/8 hover:text-white/90">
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
