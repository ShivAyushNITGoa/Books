import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Engine } from "./film/engine";
import { SHOTS, shotAt } from "./film/director";
import { drawOverlay2 } from "./film/overlay2";
import { CHAPTERS } from "./film/timeline";
import masterPrompt from "../MASTER_PROMPT.md?raw";

let lastPrune = -1;
const WORLD_CLS: Record<string, string> = { mech: "bg-amber-900/60", loom: "bg-orange-900/60", ada: "bg-purple-900/60", census: "bg-yellow-900/50", turing: "bg-slate-700/60", labs: "bg-red-900/50", semi: "bg-cyan-900/60", pc: "bg-lime-900/50", net: "bg-blue-900/60", deep: "bg-teal-900/60", ai: "bg-violet-900/60", recap: "bg-fuchsia-900/50", modern: "bg-sky-900/60", silicon: "bg-indigo-900/70", corridor: "bg-fuchsia-900/50", workshop: "bg-amber-950/80", agora: "bg-yellow-950/70", study: "bg-stone-700/60", sea: "bg-teal-950/80" };
const worldCls = (w: string) => WORLD_CLS[w] ?? "bg-stone-800";
import { drawOverlay } from "./film/overlay";
import { PreviewAudio, prepareAudio, Stems } from "./film/playerAudio";
import { FILM } from "./film/util";

let engineSingleton: Engine | null = null;
const QUALITY: Record<string, [number, number]> = { "540p": [960, 540], "720p": [1280, 720], "1080p": [1920, 1080] };
const fmt = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;

export default function App() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const ovRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [audioMsg, setAudioMsg] = useState("Preparing voice-over & score…");
  const [audioReady, setAudioReady] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [captions, setCaptions] = useState(true);
  const [quality, setQuality] = useState("720p");
  const [shotId, setShotId] = useState("S01");
  const [lockNote, setLockNote] = useState(false);
  const [vol, setVol] = useState(0.95);
  const [voiceVol, setVoiceVol] = useState(1);
  const [soundVol, setSoundVol] = useState(0.6);
  const [muted, setMuted] = useState(false);

  const audio = useMemo(() => new PreviewAudio(), []);
  const stemsRef = useRef<Stems | null>(null);
  const st = useRef({ t: 0, playing: false, captions: true, lastFrame: 0 });
  const tmpV = useMemo(() => new THREE.Vector3(), []);

  const paint = useCallback(
    (time: number) => {
      const e = engineSingleton;
      const ov = ovRef.current;
      if (!e || !ov) return;
      const shot = e.draw(time);
      const c = ov.getContext("2d")!;
      drawOverlay(c, time, ov.width, ov.height, {
        captions: st.current.captions,
        project: (x, y, z) => {
          tmpV.set(x, y, z).project(e.camera);
          if (tmpV.z > 1) return null;
          return [(tmpV.x * 0.5 + 0.5) * ov.width, (1 - (tmpV.y * 0.5 + 0.5)) * ov.height];
        },
      });
      drawOverlay2(c, time, ov.width, ov.height, shot, true);
      const nx = shotAt(Math.min(time + 12, FILM.duration - 0.1)).world;
      if (!e.isBuilt(nx)) setTimeout(() => e.warm(nx), 0);
      if (Math.floor(time / 3) !== lastPrune) { lastPrune = Math.floor(time / 3); e.prune(time); }
      return shot;
    },
    [tmpV],
  );

  /** turn sound on (called on load when the browser allows it, or by a tap) */
  const enableSound = useCallback(async () => {
    const s = st.current;
    if (!stemsRef.current) return false;
    try {
      await audio.ensureCtx();
    } catch {
      return false;
    }
    audio.start(stemsRef.current, s.t);
    setSoundOn(true);
    setAudioMsg(soundOn ? "Playing: VO + score + SFX" : "Voice-over on");
    return true;
  }, [audio, soundOn]);

  /* ---------- boot ---------- */
  useEffect(() => {
    const gl = glRef.current!;
    if (!engineSingleton) engineSingleton = new Engine(gl, 1280, 720);
    (window as unknown as { animations: unknown }).animations = {
      config: { width: FILM.width, height: FILM.height, fps: FILM.fps, duration: FILM.duration, frames: FILM.duration * FILM.fps, renderArmed: FILM.renderArmed },
      draw: (time: number) => {
        paint(time);
        return time;
      },
      engine: engineSingleton,
      audio: () => ({
        state: audio.ctx?.state ?? "none",
        active: audio.active,
        t: audio.time(),
        hasVO: !!stemsRef.current?.vo,
        voSeconds: stemsRef.current?.vo.duration ?? 0,
        hasScore: !!stemsRef.current?.score,
        scoreSeconds: stemsRef.current?.score.duration ?? 0,
        volume: audio.volume,
        voiceLevel: audio.voiceLevel,
        soundLevel: audio.soundLevel,
        filmTime: st.current.t,
        playing: st.current.playing,
      }),
      render: () => {
        throw new Error("2K render is locked until the director approves it.");
      },
    };
    setReady(true);
    paint(0);

    if (location.search.includes("noaudio")) { setAudioReady(true); return; }
    prepareAudio(setAudioMsg)
      .then(async (stems) => {
        stemsRef.current = stems;
        setAudioReady(true);
        setAudioMsg("Voice-over ready");
        // open the preview already playing with VO (browsers may still block it)
        st.current.t = 0;
        const ok = await enableSound();
        st.current.playing = true;
        st.current.lastFrame = performance.now();
        setPlaying(true);
        setAudioMsg(ok ? "Playing: VO + score + SFX" : "Tap the frame to enable voice-over");
      })
      .catch((err) => {
        console.error(err);
        setAudioError(true);
        setAudioMsg("Audio failed — see console");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  useEffect(() => {
    st.current.captions = captions;
    paint(st.current.t);
  }, [captions, paint]);

  useEffect(() => {
    const e = engineSingleton;
    const ov = ovRef.current;
    if (!e || !ov) return;
    const [w, h] = QUALITY[quality];
    e.setSize(w, h);
    ov.width = w;
    ov.height = h;
    paint(st.current.t);
  }, [quality, ready, paint]);

  useEffect(() => {
    audio.volume = vol;
    audio.voiceLevel = voiceVol;
    audio.soundLevel = soundVol;
    audio.muted = muted;
    audio.applyLevels();
  }, [vol, voiceVol, soundVol, muted, audio]);

  /* ---------- transport ---------- */
  const pause = useCallback(() => {
    st.current.playing = false;
    audio.stop();
    setPlaying(false);
    setAudioMsg(soundOn ? "Paused" : "Paused — tap the frame for voice-over");
  }, [audio, soundOn]);

  const play = useCallback(async () => {
    const s = st.current;
    if (s.t >= FILM.duration - 0.05) s.t = 0;
    s.lastFrame = performance.now();
    s.playing = true;
    setPlaying(true);
    if (!soundOn) {
      const ok = await enableSound();
      setAudioMsg(ok ? "Playing: VO + score + SFX" : "Tap the frame to enable voice-over");
    } else {
      audio.start(stemsRef.current!, s.t);
      setAudioMsg("Playing: VO + score + SFX");
    }
  }, [audio, enableSound, soundOn]);

  const toggle = useCallback(() => {
    if (st.current.playing) pause();
    else void play();
  }, [play, pause]);

  const onStageClick = useCallback(async () => {
    if (!audio.active) {
      const ok = await enableSound();
      setAudioMsg(ok ? "Playing: VO + score + SFX" : "Browser blocked sound — click again");
      if (!st.current.playing && ok) {
        st.current.lastFrame = performance.now();
        st.current.playing = true;
        setPlaying(true);
      }
    }
  }, [enableSound, audio]);

  const seek = useCallback(
    (time: number) => {
      const s = st.current;
      s.t = Math.max(0, Math.min(FILM.duration - 0.01, time));
      setT(s.t);
      if (audio.active) audio.start(stemsRef.current!, s.t);
      s.lastFrame = performance.now();
      const shot = paint(s.t);
      if (shot) setShotId(shot.id);
    },
    [paint, audio],
  );

  /* ---------- frame loop (audio clock when sound is on) ---------- */
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = () => {
      const s = st.current;
      if (s.playing) {
        const now = performance.now();
        let time: number;
        if (audio.active) time = audio.time();
        else {
          time = s.t + (now - s.lastFrame) / 1000;
          s.lastFrame = now;
        }
        if (time >= FILM.duration - 0.02) {
          time = FILM.duration - 0.02;
          pause();
        }
        s.t = time;
        const shot = paint(time);
        if (now - last > 60) {
          setT(time);
          if (shot) setShotId(shot.id);
          last = now;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [paint, audio, pause]);

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      const tag = (ev.target as HTMLElement)?.tagName;
      if (ev.code === "Space") {
        ev.preventDefault();
        toggle();
      }
      if (tag === "INPUT" || tag === "SELECT") return;
      if (ev.code === "ArrowRight") seek(st.current.t + (ev.shiftKey ? 5 : 1 / 30));
      if (ev.code === "ArrowLeft") seek(st.current.t - (ev.shiftKey ? 5 : 1 / 30));
      if (ev.code === "KeyM") setMuted((m) => !m);
      if (ev.code === "KeyV") void onStageClick();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [toggle, seek, onStageClick]);

  return (
    <div className="min-h-screen bg-[#0b0a09] text-stone-200" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.3em] text-amber-500/80">Animation Builder · Production Preview</div>
          <h1 className="text-xl font-semibold text-amber-50" style={{ fontFamily: "Georgia, serif" }}>
            From Beads to AI <span className="text-stone-500">— full film · {fmt(FILM.duration)}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button onClick={() => setShowPrompt(true)} className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-amber-300 hover:bg-amber-500/20">Master prompt</button>
          <span className="rounded border border-white/15 px-2 py-1">2560×1440 · 16:9 · {FILM.fps} fps</span>
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-amber-300">2K render: LOCKED</span>
        </div>
      </header>

      <main className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <div ref={stageRef} className="relative w-full overflow-hidden rounded-lg border border-white/10 bg-black shadow-2xl" style={{ aspectRatio: "16 / 9" }}>
            <canvas ref={glRef} className="absolute inset-0 h-full w-full" />
            <canvas ref={ovRef} className="pointer-events-none absolute inset-0 h-full w-full" width={1280} height={720} />
            {!ready && <div className="absolute inset-0 grid place-items-center text-sm text-stone-400">Building worlds…</div>}
            {playing && !audio.active && (
              <button
                onClick={onStageClick}
                className="absolute inset-x-0 bottom-6 z-20 mx-auto w-fit animate-pulse rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-black shadow-lg shadow-amber-500/40 hover:bg-amber-400"
              >
                🔊 Tap to hear the voice-over
              </button>
            )}
            {!playing && ready && (
              <button onClick={() => void play()} className="group absolute inset-0 grid place-items-center bg-gradient-to-t from-black/40 via-transparent to-black/20" aria-label="Play preview with sound">
                <div className="flex flex-col items-center gap-4">
                  <div className={`grid h-24 w-24 place-items-center rounded-full ring-1 ring-white/40 transition ${audioReady ? "bg-amber-500/90 group-hover:bg-amber-400" : "bg-black/60"}`}>
                    {audioReady ? (
                      <svg viewBox="0 0 24 24" className="h-11 w-11 translate-x-0.5 fill-black">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    ) : (
                      <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-300/30 border-t-amber-300" />
                    )}
                  </div>
                  <div className="rounded bg-black/60 px-4 py-2 text-center">
                    <div className="text-lg font-semibold text-amber-100">{audioReady ? "Play preview — with voice-over & sound" : audioError ? "Sound unavailable" : "Preparing voice-over…"}</div>
                    <div className="text-xs text-stone-400">{audioReady ? `${fmt(FILM.duration)} · ${SHOTS.length} shots · click or press Space` : audioMsg}</div>
                  </div>
                </div>
              </button>
            )}
            {playing && (
              <button onClick={() => void onStageClick()} className={`absolute inset-0 cursor-pointer ${audio.active ? "" : ""}`} aria-label="Enable sound" />
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
            <button onClick={toggle} disabled={!ready} className="w-24 rounded bg-amber-500 px-3 py-1.5 text-sm font-semibold text-black hover:bg-amber-400 disabled:bg-stone-700 disabled:text-stone-400">
              {playing ? "Pause" : audioReady ? "Play" : "Loading…"}
            </button>
            <button onClick={() => seek(0)} className="rounded border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10" title="Back to start">
              ⏮
            </button>
            <span className="w-32 font-mono text-sm tabular-nums text-amber-100">
              {fmt(t)} / {fmt(FILM.duration)}
            </span>
            <input type="range" min={0} max={FILM.duration} step={0.01} value={t} onChange={(e) => seek(parseFloat(e.target.value))} className="h-1 min-w-40 flex-1 accent-amber-500" aria-label="Timeline" />
            <label className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" checked={captions} onChange={(e) => setCaptions(e.target.checked)} className="accent-amber-500" /> Captions
            </label>
            <select value={quality} onChange={(e) => setQuality(e.target.value)} className="rounded border border-white/15 bg-black px-2 py-1 text-xs" aria-label="Preview resolution">
              {Object.keys(QUALITY).map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
            <button onClick={() => stageRef.current?.requestFullscreen?.()} className="rounded border border-white/15 px-2 py-1 text-xs hover:bg-white/10" title="Fullscreen preview">
              ⛶ Fullscreen
            </button>
          </div>

          <div className="mt-3 grid gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 sm:grid-cols-[auto_1fr_1fr_1fr]">
            <button onClick={() => setMuted((m) => !m)} className={`rounded px-3 py-1.5 text-xs font-semibold ${muted ? "bg-red-500/20 text-red-300" : "bg-emerald-500/15 text-emerald-300"}`} title="Mute (M)">
              {muted ? "🔇 Muted" : "🔊 Sound on"}
            </button>
            {(
              [
                ["Master", vol, setVol],
                ["Voice-over", voiceVol, setVoiceVol],
                ["Music + SFX", soundVol, setSoundVol],
              ] as const
            ).map(([name, value, set]) => (
              <label key={name} className="flex items-center gap-2 text-xs text-stone-400">
                <span className="w-24">{name}</span>
                <input type="range" min={0} max={1.4} step={0.01} value={value} onChange={(e) => set(parseFloat(e.target.value))} className="h-1 flex-1 accent-amber-500" />
                <span className="w-9 text-right font-mono text-stone-500">{Math.round(value * 100)}</span>
              </label>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {CHAPTERS.map((c) => (
              <button key={c.id} onClick={() => seek(c.gap ? c.gapStart + 0.05 : c.t0 + 0.05)} className="rounded border border-white/10 px-2 py-1 text-[11px] text-stone-300 hover:bg-white/10" title={fmt(c.gap ? c.gapStart : c.t0)}>
                {c.id.slice(1).padStart(2, "0")} · {c.title}
              </button>
            ))}
          </div>
          <div className="mt-3 flex h-9 overflow-hidden rounded border border-white/10">
            {SHOTS.map((s) => (
              <button
                key={s.id}
                title={`${s.id} · ${s.type}`}
                onClick={() => seek(s.t0 + 0.01)}
                style={{ width: `${((s.t1 - s.t0) / FILM.duration) * 100}%` }}
                className={`border-r border-black/60 text-[9px] ${s.id === shotId ? "bg-amber-500 text-black" : worldCls(s.world) + " hover:brightness-150"}`}
              >
                {s.t1 - s.t0 > 1.6 ? s.id : ""}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-500">
            <span>Space: play/pause</span>
            <span>←/→: frame step (Shift: 5 s)</span>
            <span>M: mute · V: voice-over</span>
            <span className={audioReady ? "text-emerald-400/80" : "text-amber-400/80"}>{audioMsg}</span>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-amber-400">Render gate</div>
            <button onClick={() => setLockNote(true)} className="w-full cursor-not-allowed rounded bg-stone-700/60 px-3 py-2 text-sm font-semibold text-stone-400">
              🔒 Render 2K MP4 — awaiting your go-ahead
            </button>
            {lockNote && <p className="mt-2 text-xs text-amber-200/80">Nothing has been rendered. Say “render” and the 2560×1440 export (frame-exact, with this audio mix) will be enabled.</p>}
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-stone-400">
              <dt>Output</dt>
              <dd className="text-stone-200">2560 × 1440 (2K)</dd>
              <dt>Aspect</dt>
              <dd className="text-stone-200">16:9</dd>
              <dt>Frames</dt>
              <dd className="text-stone-200">
                {FILM.duration * FILM.fps} @ {FILM.fps} fps
              </dd>
              <dt>Voice-over</dt>
              <dd className="text-stone-200">repo VO · 1.0× speed · {fmt(FILM.duration)} master</dd>
              <dt>Shots</dt>
              <dd className="text-stone-200">{SHOTS.length} shots · {CHAPTERS.length - 1} chapters</dd>
            </dl>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.03]">
            <div className="border-b border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-stone-400">Shot board</div>
            <ul className="max-h-[520px] divide-y divide-white/5 overflow-y-auto text-xs">
              {SHOTS.map((s) => (
                <li key={s.id}>
                  <button onClick={() => seek(s.t0 + 0.01)} className={`w-full px-4 py-2 text-left hover:bg-white/5 ${s.id === shotId ? "bg-amber-500/10" : ""}`}>
                    <div className="flex justify-between">
                      <span className="font-mono text-amber-300">{s.id}</span>
                      <span className="font-mono text-stone-500">
                        {fmt(s.t0)}–{fmt(s.t1)}
                      </span>
                    </div>
                    <div className="text-stone-300">{s.type}</div>
                    <div className="text-stone-500">{s.note}</div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
      {showPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6" onClick={() => setShowPrompt(false)}>
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-lg border border-amber-500/30 bg-[#12100d]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="text-sm font-semibold text-amber-300">Master prompt — build a film like this from any VO + transcript</div>
              <div className="flex gap-2 text-xs">
                <button className="rounded bg-amber-500 px-3 py-1 font-semibold text-black" onClick={() => void navigator.clipboard.writeText(masterPrompt)}>Copy</button>
                <button className="rounded border border-white/20 px-3 py-1" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([masterPrompt], { type: "text/markdown" })); a.download = "MASTER_PROMPT.md"; a.click(); }}>Download .md</button>
                <button className="rounded border border-white/20 px-3 py-1" onClick={() => setShowPrompt(false)}>Close</button>
              </div>
            </div>
            <pre className="overflow-auto whitespace-pre-wrap p-4 text-[12px] leading-relaxed text-stone-300">{masterPrompt}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
