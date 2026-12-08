from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.routers import admin, auth, catalog
from app.store import ensure_catalog
from app.supabase_client import check_connection


@asynccontextmanager
async def lifespan(_: FastAPI):
    ensure_catalog()
    yield


app = FastAPI(title="ClearTwo API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {"message": "ClearTwo API"}


@app.get("/health")
def health():
    try:
        check_connection()
    except Exception:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "supabase": "disconnected"},
        )
    return {"status": "ok", "supabase": "connected"}
