import { T } from "./art.js";
import { createWorld } from "./world.js";
import { createTimeline } from "./timeline.js";
import { sky } from "./scenery.js";
import { createOpeningRepair } from "./opening.js";
const $ = (id) => document.getElementById(id),
  params = new URLSearchParams(location.search),
  exporting = params.has("export");
if (exporting) document.body.classList.add("export");
try {
  const [plan, words] = await Promise.all([
    fetch("/scene-plan.json").then((r) => r.json()),
    fetch("/word-timings.json").then((r) => r.json()),
  ]);
  const renderer = new T.WebGLRenderer({
    canvas: $("canvas"),
    antialias: true,
    preserveDrawingBuffer: exporting,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(360, 640, false);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.setClearColor(0x809bc7);
  const scene = new T.Scene();
  scene.background = new T.Color(0x87a8d0);
  scene.fog = new T.FogExp2(0x7e8db0, 0.0038);
  scene.add(new T.HemisphereLight(0xc2dcff, 0x613f39, 2.4));
  const sun = new T.DirectionalLight(0xffd0a1, 3.1);
  sun.position.set(-24, 44, 17);
  scene.add(sun);
  const skyDome = sky(scene);
  const environment = skyDome.material.map.clone();
  environment.mapping = T.EquirectangularReflectionMapping;
  scene.environment = environment;
  scene.environmentIntensity = 0.32;
  const camera = new T.PerspectiveCamera(48, 9 / 16, 0.08, 700);
  const world = createWorld(scene),
    timeline = createTimeline(world, camera, scene, plan),
    opening = createOpeningRepair(world, scene, renderer, sun);
  const openingOnly = params.has("opening");
  const reviewEnd = openingOnly ? 1.83 : plan.sourceDuration;
  const scopeLabel = openingOnly
    ? "OPENING REPAIR ONLY · 0–1.83 s · visual match not approved"
    : "FULL TIMELINE REVIEW DRAFT · visual match not approved";
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  hemi.intensity = 0.9;
  sun.intensity = 3.2;
  renderer.toneMappingExposure = 1.03;
  $("seek").max = reviewEnd;
  let time = 0,
    playing = false,
    lastBeat = -1;
  const audio = $("audio"),
    ref = $("reference");
  function render(t) {
    time = Math.min(reviewEnd - 1 / 3000, Math.max(0, t));
    const start = performance.now(),
      current = timeline.update(time);
    opening.setActive(time < 1.83);
    if (time < 1.83) {
      sun.position.set(3, 21, 8);
      sun.target.position.set(-4, 10, 0);
      camera.position.set(-4, 11.2, 5.5);
      camera.fov = 52;
      camera.lookAt(new T.Vector3(-5.015, 10.995, -1.5));
      camera.updateProjectionMatrix();
      opening.update(time, camera);
    } else {
      sun.position.set(-24, 44, 17);
      sun.target.position.set(0, 0, 0);
      for (const spark of world.sparkItems) spark.scale.setScalar(1);
    }
    const warmth = Math.max(0, Math.min(1, (time - 59.4) / 1.8));
    sun.color.setRGB(1, 0.81 - warmth * 0.15, 0.63 - warmth * 0.16);
    skyDome.material.color.setRGB(1, 1 - warmth * 0.13, 1 - warmth * 0.27);
    scene.fog.color.setRGB(
      0.494 + warmth * 0.15,
      0.553 - warmth * 0.04,
      0.69 - warmth * 0.14,
    );
    renderer.render(scene, camera);
    const word = words.find((w) => time >= w.s && time < w.e);
    $("caption").textContent = word?.w || "";
    $("seek").value = time;
    $("time").textContent = `${time.toFixed(2)} / ${reviewEnd.toFixed(2)}`;
    $("window").textContent =
      `Review window ${current.window} / ${openingOnly ? "02" : "64"} · ${current.start.toFixed(2)}–${current.end.toFixed(2)} s`;
    if (current.index !== lastBeat) {
      lastBeat = current.index;
      $("shot").textContent = plan.scenes[lastBeat].title;
      $("action").textContent = plan.scenes[lastBeat].observedAction;
      document
        .querySelectorAll("#beats button")
        .forEach((b, i) => b.classList.toggle("active", i === lastBeat));
    }
    window.reconstructionMetrics = {
      time,
      cpuSubmissionMs: performance.now() - start,
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      beat: current.id,
      window: current.window,
      visibleActors: [
        ...(time < 1.83
          ? [
              {
                id: "engineer-repair",
                pose: "saw",
                expression: "focused",
                attention: "physical steel/saw contact",
                geometry: "articulated meshes, not a whole-body billboard",
              },
            ]
          : []),
        ...Object.entries(world.actors)
          .filter(([, a]) => a.root.visible)
          .map(([id, a]) => ({
            id,
            pose: a.root.userData.pose,
            expression: a.root.userData.expression,
            attention: a.root.userData.attention,
          })),
      ],
      pictureMode: $("view").value,
      scope: openingOnly
        ? "opening repair only; not approved"
        : "full timeline review draft; visual match not approved",
      contactConstraints: time < 1.83 ? opening.markers : null,
    };
    return window.reconstructionMetrics;
  }
  // Hardware-clock-limited excerpt: audio stops at 1.83s even if software WebGL stalls.
  let context,
    decoded,
    source,
    startedAt = 0,
    startedOffset = 0,
    loading = false;
  const clock = () =>
    playing
      ? Math.min(reviewEnd, startedOffset + context.currentTime - startedAt)
      : time;
  function pause() {
    if (playing) time = clock();
    playing = false;
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = null;
    }
    audio.pause();
    ref.pause();
    $("play").textContent = "Play";
  }
  async function play() {
    if (loading) return;
    if (playing) {
      pause();
      return;
    }
    loading = true;
    $("play").disabled = true;
    try {
      context ||= new AudioContext();
      await context.resume();
      decoded ||= await context.decodeAudioData(
        await fetch("/original-audio.m4a").then((r) => r.arrayBuffer()),
      );
      if (time >= reviewEnd - 1 / 15) time = 0;
      if ($("view").value === "source") {
        ref.currentTime = time;
        await ref.play();
      }
      source = context.createBufferSource();
      source.buffer = decoded;
      source.connect(context.destination);
      startedOffset = time;
      startedAt = context.currentTime;
      playing = true;
      const active = source;
      source.onended = () => {
        if (source !== active) return;
        playing = false;
        source.disconnect();
        source = null;
        time = reviewEnd - 1 / 3000;
        ref.pause();
        $("play").textContent = "Play";
        render(time);
      };
      source.start(0, time, reviewEnd - time);
      $("play").textContent = "Pause";
    } catch (e) {
      pause();
      $("error").textContent = e.message;
    } finally {
      loading = false;
      $("play").disabled = false;
    }
  }
  const seek = async (t) => {
    const resume = playing;
    pause();
    t = Math.min(reviewEnd - 1 / 3000, Math.max(0, t));
    if ($("view").value === "source") ref.currentTime = t;
    render(t);
    if (resume) await play();
  };
  $("play").onclick = play;
  window.repairPlayback = {
    get currentTime() {
      return clock();
    },
    get paused() {
      return !playing;
    },
    get duration() {
      return reviewEnd;
    },
    pause,
  };
  $("seek").oninput = (e) => {
    seek(Number(e.target.value));
  };
  $("view").onchange = async () => {
    const original = $("view").value === "source";
    $("picture").classList.toggle("source", original);
    if (original) {
      ref.currentTime = time;
      if (playing) await ref.play();
    } else ref.pause();
    $("status").textContent = original
      ? "ORIGINAL REFERENCE — not the reconstruction"
      : scopeLabel;
  };
  $("quality").onchange = () => {
    const w = Number($("quality").value);
    renderer.setSize(w, (w * 16) / 9, false);
    render(time);
  };
  for (const [i, s] of plan.scenes.entries()) {
    const b = document.createElement("button");
    b.textContent = `${String(i + 1).padStart(2, "0")} · ${s.start.toFixed(2)}  ${s.title}`;
    b.disabled = openingOnly && i !== 0;
    b.title = "Source-linked review beat; visual match not approved";
    b.onclick = () => seek(s.start + 0.06);
    $("beats").appendChild(b);
  }
  audio.onended = pause;
  const animate = () => {
    if (playing) {
      if (clock() >= reviewEnd) {
        pause();
        render(reviewEnd - 1 / 30);
      } else render(clock());
    }
    requestAnimationFrame(animate);
  };
  window.renderReconstruction = (t, width) => {
    pause();
    if (width) renderer.setSize(width, Math.round((width * 16) / 9), false);
    return render(t);
  };
  window.railroad = {
    scene,
    camera,
    world,
    timeline,
    renderer,
    opening,
    reviewEnd,
  };
  render(Number(params.get("t") || 0));
  window.reconstructionReady = true;
  $("status").textContent = scopeLabel;
  fetch("/reconstruction.mp4", { method: "HEAD" }).then((r) => {
    $("download").hidden = !r.ok;
  });
  $("disclosure").textContent = openingOnly
    ? "Opening-only articulated repair, not visually approved. The full exported review is available at the rendered-movie preview."
    : "Full 65.26-second review draft, enabled at your request. The opening uses articulated geometry; later scenes still use approximate graphic rigs and staging. Source matching is not approved. For smooth playback open the rendered-movie preview.";
  if (!exporting) animate();
} catch (e) {
  $("error").textContent = e.stack;
  window.reconstructionError = e.message;
  throw e;
}
