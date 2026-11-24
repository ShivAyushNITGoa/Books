const $ = (id) => document.getElementById(id);
const movie = $("movie");
const plan = await fetch("/scene-plan.json").then((r) => r.json());
const windows = plan.scenes.flatMap((s) =>
  s.reviewWindows.map((w) => ({ ...w, beat: s.id, title: s.title })),
);
let ready = false,
  checking = false,
  original = false;
for (const w of windows) {
  const button = document.createElement("button");
  button.textContent = `${w.id} · ${w.start.toFixed(2)}s  ${w.title}`;
  button.disabled = true;
  button.dataset.window = w.id;
  button.onclick = () => {
    movie.currentTime = Math.min(w.start + 0.03, movie.duration - 0.04);
  };
  $("windows").appendChild(button);
}
function update() {
  const t = movie.currentTime || 0;
  $("time").textContent =
    `${t.toFixed(2)} / ${(Number.isFinite(movie.duration) ? movie.duration : plan.sourceDuration).toFixed(2)} s`;
  const w = windows.find((w) => t >= w.start && t < w.end) || windows.at(-1);
  document
    .querySelectorAll("#windows button")
    .forEach((b) => b.classList.toggle("active", b.dataset.window === w.id));
}
movie.addEventListener("timeupdate", update);
movie.addEventListener("seeked", update);
movie.addEventListener("loadedmetadata", () => {
  $("dimensions").textContent = original
    ? "720 × 1280 · original"
    : `${movie.videoWidth} × ${movie.videoHeight} · 30 fps`;
  $("duration").textContent = `${movie.duration.toFixed(3)} seconds`;
  $("waiting").hidden = true;
  document
    .querySelectorAll("#windows button")
    .forEach((b) => (b.disabled = false));
  update();
});
movie.addEventListener("error", () => {
  $("status").textContent =
    movie.error?.message || "Video could not be loaded; use Retry.";
});
$("mode").onchange = async () => {
  const t = movie.currentTime || 0,
    wasPlaying = !movie.paused;
  movie.pause();
  original = $("mode").value === "original";
  $("badge").textContent = original
    ? "ORIGINAL REFERENCE — NOT THE RECONSTRUCTION"
    : "NEW RECONSTRUCTION · RENDERED MP4";
  $("status").textContent = original
    ? "Original supplied reference"
    : "Complete rendered review draft";
  if (!original && !ready) {
    await check();
    return;
  }
  movie.src = original ? "/source.mp4" : "/reconstruction.mp4";
  movie.addEventListener(
    "loadedmetadata",
    async () => {
      movie.currentTime = Math.min(t, movie.duration - 0.05);
      if (wasPlaying)
        try {
          await movie.play();
        } catch {}
    },
    { once: true },
  );
  movie.load();
};
async function check() {
  if (checking) return;
  checking = true;
  try {
    const response = await fetch("/reconstruction.mp4", { method: "HEAD" });
    if (response.ok) {
      ready = true;
      $("download").hidden = false;
      if (!original && movie.getAttribute("src") !== "/reconstruction.mp4") {
        movie.src = "/reconstruction.mp4";
        movie.poster = "/render-poster.jpg";
        movie.load();
      }
      $("status").textContent = "Complete rendered review draft";
    } else if (!original) {
      $("status").textContent =
        "Export in progress — completed MP4 not published yet";
    }
    const report = await fetch("/render-verification.json");
    if (report.ok) {
      const v = await report.json();
      $("audio-check").textContent = v.originalAACPayloadIdentical
        ? `${v.audio.packets.toLocaleString()} original AAC packets · identical payload`
        : "Audio verification not passed";
    }
    const publication = await fetch("/publication.json");
    if (publication.ok) {
      const p = await publication.json();
      if (p.downloadURL || p.releaseURL) {
        $("release").hidden = false;
        $("release").href = p.downloadURL || p.releaseURL;
      }
    }
  } catch (e) {
    $("status").textContent = "Preview server unavailable: " + e.message;
  } finally {
    checking = false;
  }
}
$("retry").onclick = check;
await check();
const poll = setInterval(async () => {
  await check();
  if (ready && $("audio-check").textContent.includes("identical payload"))
    clearInterval(poll);
}, 5000);
window.renderPlayerReady = true;
window.renderPlayer = {
  get movieReady() {
    return ready;
  },
  windows,
  check,
};
