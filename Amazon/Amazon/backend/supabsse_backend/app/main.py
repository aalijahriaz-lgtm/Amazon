from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import products, cart, orders, profile

app = FastAPI(
    title="Amazon Clone API (Supabase)",
    description="FastAPI backend that stores data in Supabase Postgres and "
                 "validates Supabase Auth JWTs issued by the frontend.",
    version="1.0.0",
)

# Wide-open CORS since the frontend is static HTML/JS served from
# file:// or a simple dev server, and auth uses Bearer tokens (not cookies).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(profile.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "amazon-clone-api"}
