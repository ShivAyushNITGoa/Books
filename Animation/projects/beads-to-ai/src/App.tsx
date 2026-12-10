import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Engine } from "./film/engine";
import { SHOTS, CHAPTERS, DURATION } from "./film/director";
import { drawOverlay } from "./film/overlay";
import { PreviewAudio, prepareAudio, Stems } from "./film/playerAudio";
import { FILM } from "./film/util";
import { mountWorlds } from "./film/registry";


const QUALITY: Record<string, [number, number]> = {
  "480p": [854, 480],
  "720p": [1280, 720],
  "1080p": [1920, 1080],
  "2K": [2560, 1440],
};

const WORLD_COLOR: Record<string, string> = {
  modern: "#0c2a3e",
  silicon: "#1b1b4d",
  corridor: "#3b1147",
  agora: "#4a3a12",
  workshop: "#4a2a10",
  study: "#3d1220",
  sea: "#0b3038",
  mech: "#3f2e10",
  industrial: "#2f3a12",
  lab: "#0f3a30",
  macro: "#0e3340",
  home: "#2a1a44",
  network: "#112a52",
  ai: "#0d3520",
};

const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export default function App() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const ovRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [audioMsg, setAudioMsg] = useState("Preparing voice-over & score…");
  const [audioReady, setAudioReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [captions, setCaptions] = useState(true);
  const [quality, setQuality] = useState<string>("720p");
  const [shotId, setShotId] = useState(SHOTS[0].id);
  const [chapter, setChapter] = useState(0);
  const [vol, setVol] = useState(0.95);
  const [voiceVol, setVoiceVol] = useState(1);
  const [soundVol, setSoundVol] = useState(0.62);
  const [muted, setMuted] = useState(false);
  const [drawMs, setDrawMs] = useState(0);

  const audio = useMemo(() => new PreviewAudio(), []);
  const stemsRef = useRef<Stems | null>(null);
  const st = useRef({ t: 0, playing: false, captions: true });
  const tmpV = useMemo(() => new THREE.Vector3(), []);

  const paint = useCallback(
    (time: number) => {
      const e = (window as unknown as { __engine?: Engine }).__engine;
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
      setShotId(shot.id);
      setDrawMs(e.lastDrawMs);
      return shot;
    },
    [tmpV],
  );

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
    return true;
  }, [audio]);

  /* ---------- boot ---------- */
  useEffect(() => {
    const gl = glRef.current!;
    const e = new Engine(gl, 1280, 720);
    (window as unknown as { __engine: Engine }).__engine = e;
    mountWorlds(e);
    (window as unknown as { animations: unknown }).animations = {
      config: { width: FILM.width, height: FILM.height, fps: FILM.fps, duration: FILM.duration, frames: Math.round(FILM.duration * FILM.fps), renderArmed: FILM.renderArmed },
      shots: SHOTS.map((s) => ({ id: s.id, t0: s.t0, t1: s.t1, world: s.world, type: s.type, note: s.note })),
      chapters: CHAPTERS,
      pause: () => {
        st.current.playing = false;
        audio.stop();
        setPlaying(false);
      },
      /** deterministic frame: call with the playhead paused */
      draw: (time: number) => {
        paint(time);
        return time;
      },
      setSize: (w: number, h: number) => {
        e.setSize(w, h);
        const ov = ovRef.current!;
        ov.width = w;
        ov.height = h;
      },
      audio: () => ({
        state: audio.ctx?.state ?? "none",
        active: audio.active,
        t: audio.time(),
        voSeconds: stemsRef.current?.vo.duration ?? 0,
        scoreSeconds: stemsRef.current?.score.duration ?? 0,
        filmTime: st.current.t,
        playing: st.current.playing,
      }),
      problems: () => problems,
      render: () => {
        throw new Error("Render is locked until the director approves it (FILM.renderArmed).");
      },
    };
    setReady(true);
    paint(0);

    prepareAudio(setAudioMsg)
      .then(async (stems) => {
        stemsRef.current = stems;
        setAudioReady(true);
        const ok = await enableSound();
        st.current.t = 0;
        st.current.playing = true;
        setPlaying(true);
        setAudioMsg(ok ? "Voice-over on — space to pause" : "Picture rolling — tap the frame for voice-over");
      })
      .catch((err) => {
        console.error(err);
        setAudioMsg("Audio failed — see console (picture still plays)");
        st.current.playing = true;
        setPlaying(true);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paint]);

  // shot list sanity: surfaces a gap/overlap in the UI instead of silently cutting
  const problems = useMemo(() => {
    const out: string[] = [];
    for (let i = 1; i < SHOTS.length; i++) {
      if (SHOTS[i].t0 < SHOTS[i - 1].t1 - 1e-3) out.push(`overlap ${SHOTS[i - 1].id}→${SHOTS[i].id}`);
      if (SHOTS[i].t0 > SHOTS[i - 1].t1 + 1e-3) out.push(`gap ${SHOTS[i - 1].id}→${SHOTS[i].id}`);
    }
    if (Math.abs(SHOTS[SHOTS.length - 1].t1 - DURATION) > 0.05) out.push("last shot ≠ film length");
    return out;
  }, []);

  /* ---------- clock ---------- */
  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const loop = () => {
      const s = st.current;
      if (s.playing) {
        // the audio clock is authoritative when sound is running; otherwise wall clock
        const at = audio.active ? audio.time() : -1;
        s.t = at >= 0 ? at : s.t + 1 / 60;
        if (s.t >= FILM.duration) {
          s.t = FILM.duration;
          s.playing = false;
          setPlaying(false);
          audio.stop();
        }
        paint(s.t);
        setT(s.t);
        if (chapter !== chapterIndex(s.t)) setChapter(chapterIndex(s.t));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready, paint, audio, chapter]);

  useEffect(() => {
    st.current.captions = captions;
    paint(st.current.t);
  }, [captions, paint]);

  useEffect(() => {
    const e = (window as unknown as { __engine?: Engine }).__engine;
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

  const seek = useCallback(
    (time: number) => {
      const s = st.current;
      s.t = Math.max(0, Math.min(FILM.duration, time));
      paint(s.t);
      setT(s.t);
      if (s.playing && soundOn) audio.start(stemsRef.current!, s.t);
    },
    [paint, audio, soundOn],
  );

  const play = useCallback(async () => {
    const s = st.current;
    if (s.t >= FILM.duration - 0.05) s.t = 0;
    s.playing = true;
    setPlaying(true);
    if (!soundOn) await enableSound();
    else audio.start(stemsRef.current!, s.t);
  }, [audio, enableSound, soundOn]);

  const pause = useCallback(() => {
    st.current.playing = false;
    audio.stop();
    setPlaying(false);
  }, [audio]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const s = st.current;
      if (ev.code === "Space") {
        ev.preventDefault();
        if (s.playing) pause();
        else void play();
      } else if (ev.code === "ArrowRight") seek(s.t + (ev.shiftKey ? 5 : 1 / 30));
      else if (ev.code === "ArrowLeft") seek(s.t - (ev.shiftKey ? 5 : 1 / 30));
      else if (ev.key === "m") setMuted((m) => !m);
      else if (ev.key === "f") void document.documentElement.requestFullscreen?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pause, play, seek]);

  const onScrub = (ev: React.ChangeEvent<HTMLInputElement>) => seek(parseFloat(ev.target.value));

  return (
    <div className="app">
      <header>
        <div>
          <h1>From Beads to AI</h1>
          <p>
            The Incredible History of Computers · 2K · 30 fps · {SHOTS.length} shots · {fmt(DURATION)} · render{" "}
            <b>{FILM.renderArmed ? "ARMED" : "LOCKED"}</b>
          </p>
        </div>
        <div className="hdr-right">
          <span className="mono">
            {fmt(t)} / {fmt(DURATION)}
          </span>
          <span className="chip">{shotId}</span>
          <span className="chip">{SHOTS.find((s) => s.id === shotId)?.world}</span>
          <span className="chip dim">{drawMs.toFixed(0)} ms/frame</span>
        </div>
      </header>

      <main>
        <section className="stage-wrap">
          <div className="stage" onClick={() => (!audio.active ? void enableSound() : undefined)}>
            <canvas ref={glRef} className="gl" />
            <canvas ref={ovRef} className="ov" />
            {!audioReady && <div className="boot">{audioMsg}</div>}
            {audioReady && !soundOn && <div className="tap">🔊 Tap for voice-over</div>}
          </div>

          <div className="transport">
            <button onClick={() => (playing ? pause() : void play())}>{playing ? "❚❚ Pause" : "▶ Play"}</button>
            <input type="range" min={0} max={DURATION} step={0.01} value={t} onChange={onScrub} />
            <button onClick={() => setMuted((m) => !m)}>{muted ? "🔇" : "🔊"}</button>
            <select value={quality} onChange={(e) => setQuality(e.target.value)}>
              {Object.keys(QUALITY).map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
            <label className="tog">
              <input type="checkbox" checked={captions} onChange={(e) => setCaptions(e.target.checked)} /> captions
            </label>
          </div>

          <div className="timeline">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.n}
                className={`chap ${i === chapter ? "on" : ""}`}
                style={{ left: `${(c.t0 / DURATION) * 100}%`, width: `${((c.t1 - c.t0) / DURATION) * 100}%` }}
                onClick={() => seek(c.t0 + 0.01)}
                title={`${c.n}. ${c.title} — ${fmt(c.t0)}`}
              >
                <span>{c.n}</span>
              </button>
            ))}
          </div>
          <div className="shots">
            {SHOTS.map((s) => (
              <button
                key={s.id}
                title={`${s.id} · ${s.type} · ${s.note}`}
                onClick={() => seek(s.t0 + 0.01)}
                style={{
                  left: `${(s.t0 / DURATION) * 100}%`,
                  width: `${((s.t1 - s.t0) / DURATION) * 100}%`,
                  background: WORLD_COLOR[s.world] ?? "#333",
                }}
                className={s.id === shotId ? "on" : ""}
              >
                {s.t1 - s.t0 > 5 ? s.id : ""}
              </button>
            ))}
          </div>
          <div className="row small">
            <span>space play/pause</span>
            <span>←/→ frame · shift 5 s</span>
            <span>m mute · f fullscreen</span>
            <span className={audioReady ? "ok" : "warn"}>{audioMsg}</span>
            {problems.length > 0 && <span className="bad">{problems.join(" · ")}</span>}
          </div>
        </section>

        <aside>
          <h2>Mix</h2>
          {(
            [
              ["Master", vol, setVol],
              ["Voice-over", voiceVol, setVoiceVol],
              ["Music + SFX", soundVol, setSoundVol],
            ] as [string, number, (v: number) => void][]
          ).map(([name, value, set]) => (
            <label key={name} className="slider">
              <span>{name}</span>
              <input type="range" min={0} max={1.4} step={0.01} value={value} onChange={(e) => set(parseFloat(e.target.value))} />
              <span className="mono">{Math.round(value * 100)}</span>
            </label>
          ))}

          <h2>Chapters</h2>
          <ol className="chapters">
            {CHAPTERS.map((c, i) => (
              <li key={c.n} className={i === chapter ? "on" : ""} onClick={() => seek(c.t0 + 0.01)}>
                <span className="mono">{fmt(c.t0)}</span> {c.title}
              </li>
            ))}
          </ol>

          <h2>Shot board</h2>
          <div className="shotboard">
            {SHOTS.filter((s) => s.t0 >= CHAPTERS[chapter].t0 - 0.01 && s.t0 < CHAPTERS[chapter].t1).map((s) => (
              <div key={s.id} className={`sb ${s.id === shotId ? "on" : ""}`} onClick={() => seek(s.t0 + 0.01)}>
                <div className="sb-h">
                  <b>{s.id}</b> <span className="dim">{fmt(s.t0)}</span> <span className="dim">{(s.t1 - s.t0).toFixed(1)}s</span>
                  <span className="ty">{s.type}</span>
                </div>
                <div className="sb-n">{s.note}</div>
                {s.vo && <div className="sb-v">“{s.vo}”</div>}
              </div>
            ))}
          </div>
        </aside>
      </main>

      <style>{CSS}</style>
    </div>
  );
}

function chapterIndex(t: number) {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (t >= CHAPTERS[i].t0) return i;
  return 0;
}

const CSS = `
*{box-sizing:border-box}
html,body,#root{margin:0;height:100%;background:#0b0a09;color:#e8e2d8;font:14px/1.45 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.app{display:flex;flex-direction:column;height:100%}
header{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #ffffff14;background:linear-gradient(#141210,#0b0a09)}
header h1{margin:0;font-size:16px;letter-spacing:.02em;font-weight:600}
header p{margin:2px 0 0;font-size:11.5px;color:#a09a90}
.hdr-right{display:flex;gap:8px;align-items:center;font-size:12px}
.chip{border:1px solid #ffffff1f;border-radius:999px;padding:2px 9px;font-size:11px;color:#d8cfc2;background:#ffffff08}
.chip.dim{color:#8a8478}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:#b9b1a5}
main{display:grid;grid-template-columns:1fr 340px;gap:14px;padding:14px;min-height:0;flex:1}
.stage-wrap{display:flex;flex-direction:column;gap:8px;min-width:0}
.stage{position:relative;background:#000;border-radius:8px;overflow:hidden;aspect-ratio:16/9;box-shadow:0 18px 60px #0009}
.stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.stage .gl{z-index:1}.stage .ov{z-index:2;pointer-events:none}
.boot,.tap{position:absolute;z-index:3;left:50%;transform:translateX(-50%);border-radius:999px;padding:7px 16px;font-size:12.5px}
.boot{bottom:16px;background:#000c;border:1px solid #ffffff20}
.tap{top:14px;background:#e0a63ccc;color:#1a1206;font-weight:600;cursor:pointer;animation:pulse 2s infinite}
@keyframes pulse{50%{opacity:.6}}
.transport{display:flex;gap:8px;align-items:center}
.transport button,.transport select{background:#1a1714;color:#e8e2d8;border:1px solid #ffffff1f;border-radius:6px;padding:6px 10px;font-size:12px;cursor:pointer}
.transport input[type=range]{flex:1;accent-color:#e0a63c}
.tog{font-size:11.5px;color:#a09a90;display:flex;gap:5px;align-items:center}
.timeline,.shots{position:relative;height:14px;background:#ffffff10;border-radius:4px;overflow:hidden}
.shots{height:20px}
.chap{position:absolute;top:0;bottom:0;border:0;border-right:1px solid #0008;background:#ffffff12;color:#cfc7b9;font-size:10px;cursor:pointer;padding:0}
.chap.on{background:#e0a63c30;color:#f4d9a6}
.shots button{position:absolute;top:0;bottom:0;border:0;border-right:1px solid #0007;color:#e6dfd2;font-size:9px;cursor:pointer;padding:0;opacity:.85}
.shots button:hover{filter:brightness(1.6)}
.shots button.on{outline:2px solid #e0a63c;outline-offset:-2px;opacity:1}
.row.small{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11px;color:#8e887d}
.ok{color:#7fc59a}.warn{color:#e0b256}.bad{color:#e07856}
aside{overflow:auto;padding-right:4px}
aside h2{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:#9c9487;margin:14px 0 6px}
.slider{display:grid;grid-template-columns:76px 1fr 30px;gap:8px;align-items:center;font-size:11.5px;color:#b6afa3}
.slider input{accent-color:#e0a63c}
.chapters{list-style:none;margin:0;padding:0;font-size:12px}
.chapters li{padding:4px 6px;border-radius:4px;cursor:pointer;color:#b6afa3}
.chapters li:hover{background:#ffffff0e}
.chapters li.on{background:#e0a63c22;color:#f0dcb6}
.shotboard{display:flex;flex-direction:column;gap:5px}
.sb{border:1px solid #ffffff12;border-radius:6px;padding:6px 8px;cursor:pointer;background:#ffffff05}
.sb:hover{background:#ffffff0e}
.sb.on{border-color:#e0a63c;background:#e0a63c14}
.sb-h{display:flex;gap:8px;align-items:baseline;font-size:11.5px}
.dim{color:#8a8478}
.ty{margin-left:auto;font-size:10.5px;color:#a08fc0}
.sb-n{font-size:11.5px;color:#cfc7b9;margin-top:2px}
.sb-v{font-size:11px;color:#8f9c85;font-style:italic;margin-top:2px}
@media(max-width:1100px){main{grid-template-columns:1fr}aside{max-height:40vh}}
`;
