from fastapi.responses import JSONResponse
from fastapi import FastAPI, Request
import time
from collections import defaultdict
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from API.Routers.getOrder import router as getOrder
from API.Routers.getCard import router as getCard
from API.Routers.root import router as root
from API.Databases.Database.Orders import createDatabaseOrders

app = FastAPI()

requests_by_ip = defaultdict(list)

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    if request.method == "OPTIONS":
        return await call_next(request)

    ip = request.client.host if request.client else "unknown"
    now = time.time()

    requests_by_ip[ip] = [t for t in requests_by_ip[ip] if now - t < 1]

    if len(requests_by_ip[ip]) >= 30:
        return JSONResponse(
            status_code=429,
            content={"message": "Limit of 30 requests/second exceeded"},
        )

    requests_by_ip[ip].append(now)

    return await call_next(request)

origins = [
    url.strip().rstrip("/")
    for url in os.getenv("FRONTEND_URLS", "").split(",")
    if url.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Set-Cookie"],
)
app.include_router(getOrder)
app.include_router(getCard)
app.include_router(root)

@app.on_event("startup")
def startup():
    createDatabaseOrders()
