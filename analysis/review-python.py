#!/usr/bin/env python3
"""Read-only standard-library diagnostics for legacy editor/release code.

Run from any directory: python3 analysis/review-python.py
Extracts pure functions through the AST instead of executing production scripts.
No media, browser, codec, NumPy or Pillow is required.
"""
import ast
import importlib.util
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
results = {}


def pure_function(relative, name, namespace):
    source = ROOT / relative
    tree = ast.parse(source.read_text())
    node = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == name)
    exec(compile(ast.Module(body=[node], type_ignores=[]), str(source), "exec"), namespace)
    return namespace[name]


plan = pure_function("editing/build_video.py", "plan", {"FPS": 24})
cues = [{"n": i + 1, "start": i * 1.01, "end": (i + 1) * 1.01, "label": str(i)}
        for i in range(100)]
_, segments = plan(cues, 101)
results["editorBoundaryDrift"] = {
    "fixture": "100 cues of 1.01 seconds at 24 fps",
    "lastCueExpectedStart": segments[-1]["start"],
    "lastCueEncodedStart": sum(s["frames"] for s in segments[:-1]) / 24,
    "lastCuePlannedSeconds": segments[-1]["dur"],
    "lastCueEncodedSeconds": segments[-1]["frames"] / 24,
    "totalFrames": sum(s["frames"] for s in segments),
}
short = [{"n": i + 1, "start": i * .01, "end": (i + 1) * .01, "label": str(i)}
         for i in range(10)]
_, segments = plan(short, .1)
results["editorMinimumFrames"] = {"roundedTargetFrames": round(.1 * 24),
                                  "actualFrames": sum(s["frames"] for s in segments)}
_, limited = plan(cues, 101, limit=2)
results["editorSmokeDuration"] = {"buildTotalStillSeconds": 101,
                                  "limitedPictureSeconds": sum(s["frames"] for s in limited) / 24}

# Replicate documented invocation from the repository/episode root. The splitter
# prepends cwd before importing build_video; inspecting the resulting import spec
# avoids running it or requiring an episode SRT/voice track.
old_path = sys.path[:]
sys.path[:0] = [str(ROOT), str(ROOT / "editing")]
try:
    results["splitterBuilderResolution"] = importlib.util.find_spec("build_video").origin
finally:
    sys.path[:] = old_path
results["splitterSegmentDirectories"] = {
    "splitterReads": "output/segments/NNN.mp4",
    "professionalBuilderWrites": "output/segments_<style>_proedit1/NNN.mp4",
}

healthy_log = "# tests 95\n# pass 95\n# fail 0\n"
results["historicalExactCountGate"] = {
    "healthy95PassLogAcceptedByPass52Predicate": "# pass 52" in healthy_log,
}
print(json.dumps(results, indent=2))
