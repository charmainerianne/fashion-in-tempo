from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import routers, auth

# Create the main FastAPI application instance
app = FastAPI(title="Fashion In-Tempo (FIT) API")

# --- CORS FIX ---
# We are setting allow_origins to ["*"] to allow connections from ANYWHERE.
# This prevents 400 Bad Request errors during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ----------------

# Routers to the main app
app.include_router(routers.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1/auth")

@app.get("/")
def read_root():
    """
    A simple root endpoint to check if the API is running.
    """
    return {"Hello": "Welcome to the Fashion In-Tempo API!"}

