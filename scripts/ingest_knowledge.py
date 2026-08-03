#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ATLAS Cali Coach - Knowledge Ingestion

Consolidates the ATLAS knowledge base Markdown folders into a single,
offline-capable, client-side JSON bundle.

Inputs  (canonical in-repo folders take priority)
  * <repo>/ATLAS_KNOWLEDGE_BASE/   recursive Markdown knowledge
  * <repo>/research/               evidence documents (knowledge allow-list)
  * optional extra roots (e.g. Desktop Wissensordner) via --source or
    the ATLAS_KB_EXTRA environment variable (lower priority on id conflicts)

Outputs
  * <repo>/src/data/knowledge.json       [{id,title,category,content}]
  * <repo>/src/data/knowledge_base.json  structured scientific facts (object)

Usage
  python3 scripts/ingest_knowledge.py                 # canonical -> src/data
  python3 scripts/ingest_knowledge.py --with-extras   # also fold in research extras
  python3 scripts/ingest_knowledge.py --source /path/to/Wissensordner

Deterministic, stdlib-only, contains NO secrets.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SRC_DATA = REPO_ROOT / "src" / "data"

DEFAULT_KB_DIR = REPO_ROOT / "ATLAS_KNOWLEDGE_BASE"
DEFAULT_RESEARCH_DIR = REPO_ROOT / "research"

CORE_RESEARCH_IDS = {"evaluierung_schwachstellen", "erweiterte_evidenz",
                     "evidenzbasierte_sport_calisthenics_kompendium"}

EXTRA_RESEARCH = {
    "Evidenzbasierte_Sport_Calisthenics_Kompendium(1).md": "evidenzbasierte_sport_calisthenics_kompendium_voll",
    "FINALE_ANALYSE_UND_EMPFEHLUNGEN.md": "finale_analyse_und_empfehlungen",
    "optimierungsoptionen.md": "optimierungsoptionen",
    "sascha_aktueller_stand.md": "sascha_aktueller_stand",
    "FL_Progression_DL_SL.md": "front_lever_progression_dl_sl",
}

NON_KNOWLEDGE = {"deployment_workflow.md"}

RESEARCH_ID_OVERRIDES = {**EXTRA_RESEARCH}


def slugify(filename: str) -> str:
    name = re.sub(r"\(\d+\)", "", filename)
    name = name.rsplit(".", 1)[0]
    s = re.sub(r"[^A-Za-z0-9]+", "_", name).strip("_").lower()
    return re.sub(r"_+", "_", s)


def prettify_title(slug: str) -> str:
    return slug.replace("_", " ").title()


def first_heading(content: str, fallback: str) -> str:
    for line in content.splitlines():
        m = re.match(r"^#{1,2}\s+(.+)$", line.strip())
        if m:
            return m.group(1).strip().strip("*").strip()
    return fallback


def normalize_content(raw: str) -> str:
    raw = raw.lstrip("\ufeff")
    raw = re.sub(r"\n{3,}", "\n\n", raw)
    return raw.strip()


def read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, LookupError):
        return path.read_text(encoding="latin-1")


def _rel_first_part(path: Path, source_root: Path) -> str:
    try:
        rel = path.relative_to(source_root)
    except ValueError:
        return ""
    parts = rel.parts
    if len(parts) >= 2:
        return parts[-2]
    return ""


def category_for(path: Path, doc_id: str, source_root: Path) -> str:
    if doc_id in CORE_RESEARCH_IDS:
        return "ATLAS_KNOWLEDGE_BASE"
    parent = _rel_first_part(path, source_root)
    return parent if parent else "ATLAS_KNOWLEDGE_BASE"


def _research_candidates(research_dir: Path, with_extras: bool) -> list[Path]:
    out: list[Path] = []
    for fname, doc_id in RESEARCH_ID_OVERRIDES.items():
        if with_extras or doc_id in CORE_RESEARCH_IDS:
            p = research_dir / fname
            if p.is_file():
                out.append(p)
    for base in ("evaluierung_schwachstellen", "erweiterte_evidenz",
                 "Evidenzbasierte_Sport_Calisthenics_Kompendium"):
        if slugify(base) in CORE_RESEARCH_IDS:
            p = research_dir / f"{base}.md"
            if p.is_file():
                out.append(p)
    return out


def _gather_candidates(kb_dir: Path, research_dir: Path | None, with_extras: bool) -> list[Path]:
    """Collect Markdown knowledge files for one source root.

    The ATLAS_KNOWLEDGE_BASE folder is scanned recursively; a research folder
    is only ever read through the explicit allow-list (never blind rglob).
    """
    candidates: list[Path] = []
    if kb_dir is not None and kb_dir.is_dir() and kb_dir.name == "ATLAS_KNOWLEDGE_BASE":
        candidates.extend(sorted(p for p in kb_dir.rglob("*.md") if p.is_file()))
    if research_dir is not None:
        candidates.extend(_research_candidates(research_dir, with_extras))

    seen: set[Path] = set()
    ordered: list[Path] = []
    for p in candidates:
        if p not in seen:
            seen.add(p)
            ordered.append(p)
    return ordered


def build_documents(source_roots: list[Path], with_extras: bool) -> dict[str, dict]:
    docs: dict[str, dict] = {}

    for root in source_roots:
        kb_dir: Path | None = None
        research_dir: Path | None = None

        if root.name == "ATLAS_KNOWLEDGE_BASE" and root.is_dir():
            kb_dir = root
        elif root.name == "research" and root.is_dir():
            research_dir = root
        else:
            cand_kb = root / "ATLAS_KNOWLEDGE_BASE"
            cand_res = root / "research"
            if cand_kb.is_dir():
                kb_dir = cand_kb
            if cand_res.is_dir():
                research_dir = cand_res

        # Bare research root: no blind scan; only the allow-list.
        for path in _gather_candidates(kb_dir, research_dir, with_extras) if kb_dir or research_dir else []:
            if path.name in NON_KNOWLEDGE or ".DS_Store" in path.name:
                continue
            doc_id = RESEARCH_ID_OVERRIDES.get(path.name, slugify(path.name))
            if doc_id in docs:  # higher-priority source already won
                continue

            content = normalize_content(read_text(path))
            if not content:
                continue

            title = first_heading(content, prettify_title(doc_id))
            source_root = kb_dir if kb_dir else root
            category = category_for(path, doc_id, source_root)
            docs[doc_id] = {"id": doc_id, "title": title,
                            "category": category, "content": content}

    return docs


def build_structured_facts(src_data_dir: Path) -> dict:
    existing: dict = {}
    kbf = src_data_dir / "knowledge_base.json"
    if kbf.is_file():
        try:
            data = json.loads(kbf.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                existing = data
        except Exception:
            existing = {}

    additions = {
        "core_volume": {
            "beginnerSetsPerWeek": "8-12",
            "intermediateSetsPerWeek": "12-16",
            "advancedSetsPerWeek": "16-20",
            "frequencyPerWeek": "3-4x",
            "source": "Core Volume Recommendations (Meta-Analysis 2020)",
        },
        "rfd_intent": {
            "ballistic": {"rfdGainPerWeek": "1.2-13.4%", "hypertrophy": "Moderate",
                          "optimalFor": ["Strength", "Sprinting"]},
            "explosive": {"rfdGainPerWeek": "0.8-6.5%", "hypertrophy": "Mod-High",
                          "optimalFor": ["Balanced"]},
            "controlled": {"rfdGainPerWeek": "0.2-1.5%", "hypertrophy": "High",
                           "optimalFor": ["Hypertrophy", "Stability"]},
            "conclusion": "Psychological intent during a hold changes the adaptation.",
        },
        "wrist_strategy": {
            "wristCorrectionPercent": 70,
            "shoulderCorrectionPercent": 30,
            "pressHandstandShoulderFlexionStrength": "1.2-1.5x bodyweight",
            "source": "Prassas (1988)",
        },
        "gtg_protocol": {
            "frequencyPerWeek": "5-7x",
            "setsPerSession": "3-5",
            "intensityPercent": "40-60% of max",
            "minRestMinutes": 15,
            "idealRestHours": "1-3h",
            "totalDailyVolumePercent": "50-70% of max",
            "durationWeeks": "4-8",
            "pushUpsGainPercent": {"gtg": 37, "density": 18},
            "pullUpsGainPercent": {"gtg": 28, "density": 15},
            "highFrequencyStrengthGainDelta": "15-20% vs low frequency at equal volume",
            "source": "MTI Mini-Study 2020; Pedersen et al. 2024",
        },
        "hiit_concurrent": {
            "strengthInterferencePercent": "-8 to -12%",
            "hypertrophyInterference": "none",
            "vo2maxGainPercent": "+6.5% vs continuous",
            "frequencyPerWeek": "2-3x",
            "recommendedProtocol": "4x4 min @ 90-95% HRmax, placed after strength work",
            "source": "Vechin et al. 2021 / Lundberg et al. 2022",
        },
        "core_stability_categories": [
            {"category": "Anti-Extension", "goal": "Prevent lumbar arching",
             "examples": ["Hollow Body", "Plank", "Ab Wheel", "Dragon Flag"]},
            {"category": "Anti-Flexion", "goal": "Prevent spinal rounding",
             "examples": ["Arch Body", "Back Extension", "Superman"]},
            {"category": "Anti-Rotation", "goal": "Resist twisting",
             "examples": ["Pallof Press", "Side Plank", "Bird Dog", "Dead Bug"]},
            {"category": "Anti-Lateral Flexion", "goal": "Resist side-bending",
             "examples": ["Copenhagen Plank", "Suitcase Carry", "Side Bends"]},
        ],
    }

    merged = dict(existing)
    merged.update(additions)
    ordered_keys = ["oranchuk_hypertrophy", "sommers_ssc_rules", "mdpi_biomechanics",
                    "push_pull_balance", "surface_emg"] + list(additions.keys())
    ordered = {}
    for k in ordered_keys:
        if k in merged:
            ordered[k] = merged[k]
    for k, v in merged.items():
        if k not in ordered:
            ordered[k] = v
    return ordered


def _summarize(knowledge: list[dict], facts: dict, dry: bool) -> None:
    pre = "[DRY-RUN] " if dry else ""
    print(f"{pre}knowledge documents: {len(knowledge)}")
    print(f"{pre}structured fact groups: {len(facts)}")
    total = sum(len(d["content"]) for d in knowledge)
    for d in knowledge:
        print(f"  - {d['id']:52s} cat={d['category']:28s} {len(d['content']):6d} chars")
    print(f"  TOTAL content chars: {total}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="ATLAS knowledge ingestion")
    parser.add_argument("--source", action="append", default=[],
                        help="Extra source root (ATLAS_KNOWLEDGE_BASE or parent). Repeatable.")
    parser.add_argument("--with-extras", action="store_true",
                        help="Also ingest additional research evidence documents.")
    parser.add_argument("--dry-run", action="store_true",
                        help="Print summary without writing files.")
    args = parser.parse_args(argv)

    extra_roots = [Path(p) for p in args.source]
    env_extra = os.environ.get("ATLAS_KB_EXTRA", "")
    if env_extra:
        extra_roots += [Path(p) for p in env_extra.split(os.pathsep) if p]

    source_roots = [DEFAULT_KB_DIR, DEFAULT_RESEARCH_DIR] + extra_roots
    docs = build_documents(source_roots, args.with_extras)

    if not docs:
        print("ERROR: no knowledge sources found", file=sys.stderr)
        return 1

    knowledge = [docs[k] for k in docs]
    facts = build_structured_facts(SRC_DATA)

    if args.dry_run:
        _summarize(knowledge, facts, dry=True)
        return 0

    SRC_DATA.mkdir(parents=True, exist_ok=True)
    out_knowledge = SRC_DATA / "knowledge.json"
    out_facts = SRC_DATA / "knowledge_base.json"

    out_knowledge.write_text(
        json.dumps(knowledge, ensure_ascii=False, indent=4) + "\n", encoding="utf-8")
    out_facts.write_text(
        json.dumps(facts, ensure_ascii=False, indent=4) + "\n", encoding="utf-8")

    _summarize(knowledge, facts, dry=False)
    print(f"\nWrote:")
    print(f"  {out_knowledge} ({out_knowledge.stat().st_size} bytes)")
    print(f"  {out_facts} ({out_facts.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
