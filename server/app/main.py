from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.db import connect_db, disconnect_db
from app.routes.auth import router as auth_router
from app.routes.groups import router as groups_router


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await connect_db()
    try:
        yield
    finally:
        await disconnect_db()


app = FastAPI(title="MoneySplit API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.client_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health():
    return {"ok": True, "time": datetime.now(timezone.utc).isoformat()}


app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(groups_router, prefix="/api/groups", tags=["groups"])


# 將 HTTPException/其他 exception 的錯誤訊息統一成 { "error": "..." } 格式，
# 與原本 Node 後端、以及 client 的 ApiError 期待一致
@app.exception_handler(HTTPException)
async def on_http_exception(_req: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail if isinstance(exc.detail, str) else "error"},
    )


@app.exception_handler(RequestValidationError)
async def on_validation(_req: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    msg = first.get("msg") or "invalid input"
    return JSONResponse(status_code=400, content={"error": msg})


@app.exception_handler(Exception)
async def on_unhandled(_req: Request, exc: Exception):
    print(f"[error] {exc}")
    return JSONResponse(status_code=500, content={"error": str(exc) or "internal error"})
