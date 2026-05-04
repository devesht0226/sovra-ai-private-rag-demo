"""Simple TF-IDF retrieval over local JSON knowledge (no cloud)."""

from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Below this cosine score the query is treated as no confident match (filters trivia / off-topic).
_DEFAULT_MIN = "0.14"


def _min_relevance() -> float:
    raw = os.getenv("RAG_MIN_RELEVANCE", _DEFAULT_MIN).strip()
    try:
        return max(0.0, min(1.0, float(raw)))
    except ValueError:
        return float(_DEFAULT_MIN)


def _fmt_score(x: float) -> str:
    return f"{x:.4f}" if x < 0.01 else f"{x:.2f}"


@dataclass
class RetrievedChunk:
    id: str
    category: str
    title: str
    text: str
    score: float


class SimpleRAG:
    def __init__(self, knowledge_path: Path | None = None) -> None:
        base = Path(__file__).resolve().parent.parent
        self._path = knowledge_path or (base / "data" / "knowledge.json")
        self._records: list[dict[str, Any]] = []
        self._vectorizer: TfidfVectorizer | None = None
        self._matrix = None
        self._load()

    def _load(self) -> None:
        raw = json.loads(self._path.read_text(encoding="utf-8"))
        self._records = raw
        corpus = []
        for r in raw:
            blob = " ".join(
                [
                    r.get("title", ""),
                    r.get("text", ""),
                    r.get("tags", ""),
                    r.get("category", ""),
                ]
            )
            corpus.append(_normalize(blob))

        self._vectorizer = TfidfVectorizer(
            max_features=4096,
            ngram_range=(1, 2),
            min_df=1,
        )
        self._matrix = self._vectorizer.fit_transform(corpus)

    def retrieve(self, query: str, top_k: int = 3) -> list[RetrievedChunk]:
        if not self._vectorizer or self._matrix is None:
            return []
        q = _normalize(query)
        qv = self._vectorizer.transform([q])
        sims = cosine_similarity(qv, self._matrix).flatten()
        idx = sims.argsort()[::-1][:top_k]
        out: list[RetrievedChunk] = []
        for i in idx:
            r = self._records[int(i)]
            out.append(
                RetrievedChunk(
                    id=r["id"],
                    category=r.get("category", ""),
                    title=r.get("title", ""),
                    text=r.get("text", ""),
                    score=float(sims[int(i)]),
                )
            )
        return out

    def answer(self, query: str) -> dict[str, Any]:
        chunks = self.retrieve(query, top_k=3)
        min_rel = _min_relevance()
        if not chunks or chunks[0].score < min_rel:
            return {
                "answer": (
                    "No confident match in your **private local knowledge base** for that question "
                    f"(best score { _fmt_score(chunks[0].score) if chunks else '0' }, minimum {_fmt_score(min_rel)}). "
                    "Try vehicle topics (lane assist, tires, phone pairing, ACC, EV charging, warnings) or "
                    "enterprise topics (on‑prem documents, workflow automation, data residency)."
                ),
                "sources": [],
            }
        best = chunks[0]
        # Drop negligible tail hits so the source list matches what humans expect (no 0.0000 noise).
        cite_floor = max(min_rel * 0.35, 0.04)
        cited = [c for c in chunks if c.score >= cite_floor]
        if not cited:
            cited = [best]

        lines = [
            f"**{best.title}**",
            "",
            best.text,
            "",
            "---",
            "",
            "*Sources from your private on-device knowledge base (retrieval scores):*",
        ]
        for c in cited:
            lines.append(f"- {c.title} (relevance {_fmt_score(c.score)})")

        return {
            "answer": "\n".join(lines),
            "sources": [
                {
                    "id": c.id,
                    "title": c.title,
                    "category": c.category,
                    "score": round(c.score, 4),
                }
                for c in cited
            ],
        }


def _normalize(s: str) -> str:
    s = s.lower()
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()
