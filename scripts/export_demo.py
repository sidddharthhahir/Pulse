#!/usr/bin/env python3
"""Copy a curated slice of your real Pulse data into dashboard/demo_state/
for the read-only public demo (PULSE_DEMO=1).

Run from the repo root on your own machine:

    python3 scripts/export_demo.py                 # all completed runs
    python3 scripts/export_demo.py --runs ID1,ID2  # only these runs
    python3 scripts/export_demo.py --no-profile    # leave profile.md out

Never copied: .env, LinkedIn token data, analytics status. Images a run
uses are copied to dashboard/public/demo-visuals/. Review everything in
dashboard/demo_state/ before you commit it: it becomes public.
"""
import argparse, json, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "pipeline_state"
KB = ROOT / "knowledge_base"
OUT = ROOT / "dashboard" / "demo_state"
VIS_SRC = ROOT / "dashboard" / "public" / "visuals"
VIS_OUT = ROOT / "dashboard" / "public" / "demo-visuals"


def fix_images(obj, used):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == "image_path" and isinstance(v, str) and v.startswith("/visuals/"):
                used.add(v.split("/visuals/", 1)[1])
                obj[k] = "/demo-visuals/" + v.split("/visuals/", 1)[1]
            else:
                fix_images(v, used)
    elif isinstance(obj, list):
        for v in obj:
            fix_images(v, used)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", default="", help="comma-separated run ids")
    ap.add_argument("--include-in-progress", action="store_true")
    ap.add_argument("--no-profile", action="store_true")
    a = ap.parse_args()
    wanted = {r.strip() for r in a.runs.split(",") if r.strip()}

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "pipeline_state" / "runs").mkdir(parents=True)
    (OUT / "knowledge_base").mkdir(parents=True)
    used, kept = set(), []

    for f in sorted((SRC / "runs").glob("*.json")):
        run = json.loads(f.read_text("utf-8"))
        if wanted and run.get("id") not in wanted:
            continue
        if not wanted and run.get("status") != "completed" and not a.include_in_progress:
            continue
        fix_images(run, used)
        (OUT / "pipeline_state" / "runs" / f.name).write_text(json.dumps(run, indent=2), "utf-8")
        kept.append(run.get("id"))

    for sub in ("run_usage", "scheduled"):
        d = SRC / sub
        if d.is_dir():
            (OUT / "pipeline_state" / sub).mkdir()
            for f in d.glob("*.json"):
                data = json.loads(f.read_text("utf-8"))
                rid = data.get("run_id") if isinstance(data, dict) else None
                if sub == "run_usage" and f.stem not in kept:
                    continue
                if sub == "scheduled" and rid not in kept:
                    continue
                fix_images(data, used)
                (OUT / "pipeline_state" / sub / f.name).write_text(json.dumps(data, indent=2), "utf-8")
    if (SRC / "usage.json").exists():
        shutil.copy(SRC / "usage.json", OUT / "pipeline_state" / "usage.json")

    for md in KB.glob("*.md"):
        if a.no_profile and md.name in ("profile.md", "writing_samples.md"):
            md = KB / md.name.replace(".md", ".example.md")
            if not md.exists():
                continue
        if md.name.endswith(".example.md") and (KB / md.name.replace(".example", "")).exists() and not a.no_profile:
            continue
        shutil.copy(md, OUT / "knowledge_base" / md.name.replace(".example", ""))

    if used:
        VIS_OUT.mkdir(parents=True, exist_ok=True)
        for name in used:
            if (VIS_SRC / name).exists():
                shutil.copy(VIS_SRC / name, VIS_OUT / name)

    print("Exported %d run(s): %s" % (len(kept), ", ".join(kept) or "none"))
    print("Images: %d -> dashboard/public/demo-visuals/" % len(used))
    print("Now review dashboard/demo_state/ (it becomes public), then commit it.")


if __name__ == "__main__":
    main()
