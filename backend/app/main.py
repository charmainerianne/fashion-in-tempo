from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import routers

# Create the main FastAPI application instance
app = FastAPI(title="Fashion In-Tempo (FIT) API")

# --- THIS IS CRITICAL ---
# This 'middleware' is what allows your React frontend
# (which will run on http://localhost:3000) to send
# requests to this backend (running on http://127.0.0.1:8000).
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", # Your future React dev server
        "http://localhost:5173",  # We will add your production URL here later
    ],
    allow_credentials=True,
    allow_methods=["*"], # Allows all methods (GET, POST, etc.)
    allow_headers=["*"], # Allows all headers
)
# ------------------------
# Add router to the main app
app.include_router(routers.router, prefix="/api/v1")

# --- A simple "hello world" endpoint ---
# This defines a GET request for the root URL ("/")
@app.get("/")
def read_root():
    """
    A simple root endpoint to check if the API is running.
    """
    return {"Hello": "Welcome to the Fashion In-Tempo API!"}
