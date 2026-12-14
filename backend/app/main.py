from __future__ import annotations

import os
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_VERSION = "0.2.0"
app = FastAPI(
    title="BIU Campus API",
    version=APP_VERSION,
    description="Backend pendamping untuk dashboard akademik BIU. eCampus tetap menjadi sumber data utama.",
)

raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class LoginRequest(BaseModel):
    nim: str = Field(min_length=4, max_length=30)
    password: str = Field(min_length=1, max_length=256)


@app.get("/")
def root():
    return {"service": "BIU Campus API", "version": APP_VERSION, "docs": "/docs"}


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "biu-campus-api",
        "version": APP_VERSION,
        "integrations": {
            "tested_task_extractor": True,
            "ecampus_login": False,
            "multi_student_sessions": False,
            "scheduled_sync": False,
        },
    }


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    # Intentionally do not log, save, or forward the submitted password.
    # A real login implementation must be added only after the actual eCampus
    # login flow and session verification are tested on the target server.
    _ = payload.nim
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "Login eCampus otomatis belum diaktifkan. Scraper yang tersedia "
            "masih membutuhkan login manual di browser lokal; kredensial tidak diproses."
        ),
    )


@app.post("/api/sync")
def sync():
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "Sinkronisasi belum aktif karena sesi eCampus per mahasiswa dan worker "
            "browser server belum tersedia. Tidak ada data yang diubah."
        ),
    )
