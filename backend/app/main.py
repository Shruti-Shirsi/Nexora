import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import check_database_connection
from app.api.v1.api import api_router

STORAGE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../storage"))
os.makedirs(STORAGE_DIR, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup validation
    print(f"[*] Starting {settings.PROJECT_NAME} Backend Engine...")
    db_status = check_database_connection()
    if db_status["status"] == "connected":
        print(f"[+] MySQL connected successfully to '{db_status['database']}' (v{db_status['version']}) in {db_status['latency_ms']}ms")
    else:
        print(f"[!] Warning: MySQL connection failed: {db_status['error']}")
    yield
    print(f"[*] Shutting down {settings.PROJECT_NAME} Backend Engine...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Autonomous Multi-Agent Web Research & Execution Platform",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount local storage directory
app.mount("/storage", StaticFiles(directory=STORAGE_DIR), name="storage")

# Include API v1 Router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["Root"])
def root():
    return {
        "app": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": "1.0.0",
        "status": "operational",
        "api_docs": f"{settings.API_V1_STR}/docs",
        "health_endpoint": f"{settings.API_V1_STR}/health"
    }
