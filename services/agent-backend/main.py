from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import tasks, webhook, integrations, posts

app = FastAPI(
    title="Link-Aether Agent Backend",
    description="AI Social Media Marketing Agent API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(webhook.router, prefix="/webhook", tags=["webhook"])
app.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
app.include_router(integrations.router, prefix="/integrations", tags=["integrations"])
app.include_router(posts.router, prefix="/posts", tags=["posts"])


@app.get("/health")
async def health():
    return {"status": "ok"}
