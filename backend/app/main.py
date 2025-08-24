# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import projects, analysis, search, processing, export, ws_jobs
from app.db.mongodb import connect_to_mongo, close_mongo_connection

# ------------------------------------------------------------------------------
# Application setup
# ------------------------------------------------------------------------------
app = FastAPI(
    title="MSDIAL Web API",
    description="Web API for MS-DIAL Workbench (converted from desktop to web)",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# ------------------------------------------------------------------------------
# Middleware (CORS for React frontend)
# ------------------------------------------------------------------------------
origins = [
    "http://localhost:3000",   # React dev server
    "http://127.0.0.1:3000",
    "http://localhost:5173",   # Vite alternative
    "http://127.0.0.1:5173",
    "*"                        # Allow all (you can restrict later)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------------------------
# Startup / Shutdown (MongoDB)
# ------------------------------------------------------------------------------
@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

# ------------------------------------------------------------------------------
# Routers (group features like WPF modules)
# ------------------------------------------------------------------------------
app.include_router(projects.router, prefix="/api/projects", tags=["Projects"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Analysis"])
app.include_router(search.router, prefix="/api/search", tags=["Search"])
app.include_router(processing.router, prefix="/api/processing", tags=["Processing"])
app.include_router(export.router, prefix="/api/export", tags=["Export"])
app.include_router(ws_jobs.router, prefix="/api/ws", tags=["WebSocket Jobs"])


# ------------------------------------------------------------------------------
# Root healthcheck
# ------------------------------------------------------------------------------
@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "MSDIAL Web API is running"}
