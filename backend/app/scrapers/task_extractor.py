"""Reusable e-Learning task extractor based on the user's tested biu.py logic.

This module only extracts task cards from an already-open, authenticated Playwright
page. It does not perform login, launch a browser, or persist student credentials.
"""
from __future__ import annotations

import re
from typing import Any


def extract_tasks(page: Any) -> list[dict[str, str]]:
    """Extract e-Learning task cards from the current page.

    The date is intentionally named ``deadline`` for compatibility with the
    original script, but may be a date printed on the card rather than a verified
    submission deadline. Consumers should show that distinction to students.
    """
    cards = page.evaluate(r"""
    () => {
        const elements = [...document.querySelectorAll('div, td, li')];
        const candidates = elements.filter(el => {
            const text = (el.innerText || '').trim();
            return text.length > 30 && text.length < 1800 &&
                   /Matakuliah\s+/i.test(text) && /Upload\s*:/i.test(text) &&
                   /Tugas pertemuan ke:/i.test(text);
        });
        return candidates.filter(el =>
            ![...el.children].some(child => {
                const text = (child.innerText || '').trim();
                return text.length > 30 && text.length < 1800 &&
                       /Matakuliah\s+/i.test(text) && /Upload\s*:/i.test(text) &&
                       /Tugas pertemuan ke:/i.test(text);
            })
        ).map(el => (el.innerText || '').trim());
    }
    """)

    tasks: list[dict[str, str]] = []
    for text in cards:
        course_match = re.search(r"Matakuliah\s+(.*?)\s+semester\s+\d+", text, re.I)
        status_match = re.search(r"Anda Sudah Upload|Belum Upload", text, re.I)
        date_match = re.search(r"\b(\d{2}-\d{2}-\d{4}\s+\d{2}:\d{2})\b", text)
        if not course_match or not status_match:
            continue
        title = text.splitlines()[0].strip()
        tasks.append({
            "nama_matkul": course_match.group(1).strip(),
            "deadline": date_match.group(1) if date_match else "Tidak ditemukan",
            "status_upload": "Sudah Upload" if "sudah upload" in status_match.group(0).lower() else "Belum Upload",
            "detail": f"Nama tugas: {title}\nInformasi kartu:\n{text}",
        })

    unique: list[dict[str, str]] = []
    seen: set[tuple[str, str]] = set()
    for task in tasks:
        key = (task["nama_matkul"], task["detail"])
        if key not in seen:
            seen.add(key)
            unique.append(task)
    return unique
