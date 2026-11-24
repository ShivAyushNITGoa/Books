const $ = (id) => document.getElementById(id);
const video = $("reference"),
  audio = $("audio");
let scenes = [],
  frames = [],
  selected;
const clock = (t) =>
  `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;
function frameIndex(t) {
  let lo = 0,
    hi = frames.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].time <= t + 1e-5) lo = mid + 1;
    else hi = mid;
  }
  return Math.max(0, lo - 1);
}
function updateFrame() {
  if (!frames.length) return;
  const index = frameIndex(video.currentTime);
  $("frame-label").textContent =
    `#${index} · ${frames[index].time.toFixed(3)}s`;
  $("previous").disabled = index === 0;
  $("next").disabled = index === frames.length - 1;
}
function seek(t) {
  video.pause();
  video.currentTime = t;
  updateFrame();
}
function select(scene) {
  selected = scene;
  history.replaceState(null, "", `#${scene.id}`);
  for (const button of $("scene-list").querySelectorAll("button")) {
    const active = button.dataset.id === scene.id;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "true" : "false");
  }
  $("scene-number").textContent =
    `BEAT ${String(scene.number).padStart(2, "0")} / 32`;
  $("scene-title").textContent = scene.title;
  $("scene-time").textContent =
    `${clock(scene.start)} – ${clock(scene.end)} · review windows ${scene.reviewWindows.map((w) => w.id).join(" / ")}`;
  $("location").textContent = scene.location;
  for (const [id, key] of [
    ["action", "observedAction"],
    ["camera", "cameraAndComposition"],
    ["acting", "characterPerformance"],
    ["details", "requiredDetails"],
    ["narration", "sourceNarration"],
  ])
    $(id).textContent = scene[key] || "";
  const samples = $("sample-list");
  samples.replaceChildren();
  for (const sample of scene.samples) {
    const button = document.createElement("button");
    button.type = "button";
    button.title = `Original picture ${sample.sourceIndex}, PTS ${sample.actualPTS.toFixed(6)} seconds`;
    const img = document.createElement("img");
    img.src = sample.frameUrl;
    img.alt = `${scene.title}, ${sample.label}, original frame ${sample.sourceIndex}`;
    img.loading = "lazy";
    const text = document.createElement("span");
    text.textContent = `${sample.label} · ${sample.actualPTS.toFixed(3)}s`;
    button.append(img, text);
    button.onclick = () => seek(sample.actualPTS + 1e-6);
    samples.append(button);
  }
  video.poster = scene.samples[1].frameUrl;
  seek(Math.max(frames[0].time, scene.start + 0.001));
}
try {
  const load = async (path) => {
    const response = await fetch(path);
    if (!response.ok) throw Error(`${path}: ${response.status}`);
    return response.json();
  };
  const [plan, audit, sourceFrames] = await Promise.all([
    load("/scene-plan.json"),
    load("/source-audit.json"),
    load("/source-frames.json"),
  ]);
  scenes = plan.scenes;
  frames = sourceFrames;
  $("pictures").textContent = audit.decodedPictures.toLocaleString();
  $("samples").textContent = audit.inspectionSamples.toLocaleString();
  $("audio-check").textContent = audit.audioPayloadIdentical
    ? "IDENTICAL"
    : "MISMATCH";
  $("baseline").textContent =
    `Source SHA-256 ${audit.sourceSHA256.slice(0, 16)}… · ${audit.preservedPixelHashesReverified.toLocaleString()} picture hashes reverified`;
  for (const scene of scenes) {
    const li = document.createElement("li"),
      button = document.createElement("button"),
      number = document.createElement("span"),
      info = document.createElement("span"),
      title = document.createElement("span"),
      time = document.createElement("small");
    button.type = "button";
    button.dataset.id = scene.id;
    number.className = "scene-n";
    number.textContent = String(scene.number).padStart(2, "0");
    info.className = "scene-info";
    title.textContent = scene.title;
    time.textContent = `${clock(scene.start)} – ${clock(scene.end)}`;
    info.append(title, time);
    button.append(number, info);
    button.onclick = () => select(scene);
    li.append(button);
    $("scene-list").append(li);
  }
  select(scenes.find((s) => s.id === location.hash.slice(1)) || scenes[0]);
  window.workbenchReady = true;
} catch (error) {
  $("scene-title").textContent = "Source preparation failed";
  $("action").textContent = error.message;
  console.error(error);
}
$("previous").onclick = () =>
  seek(frames[Math.max(0, frameIndex(video.currentTime) - 1)].time + 1e-6);
$("next").onclick = () =>
  seek(
    frames[Math.min(frames.length - 1, frameIndex(video.currentTime) + 1)]
      .time + 1e-6,
  );
video.addEventListener("play", () => audio.pause());
audio.addEventListener("play", () => video.pause());
video.addEventListener("timeupdate", () => {
  updateFrame();
  if (
    $("loop").checked &&
    selected &&
    !video.paused &&
    (video.currentTime >= selected.end ||
      video.currentTime < selected.start - 0.1)
  )
    video.currentTime = selected.start + 0.001;
});
video.addEventListener("seeked", updateFrame);
for (const button of document.querySelectorAll("[data-panel]"))
  button.onclick = () => {
    for (const tab of document.querySelectorAll("[data-panel]"))
      tab.classList.toggle("active", tab === button);
    $("observations").hidden = button.dataset.panel !== "observations";
    $("workflow").hidden = button.dataset.panel !== "workflow";
  };
