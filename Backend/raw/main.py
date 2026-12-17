from fastapi import FastAPI
import models
from database import engine
from routes import auth, users, services, slots, bookings
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI()

configured_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]
default_origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
    "https://booking-one-brown.vercel.app",
]
# Keep explicitly configured production origins, while ensuring local development
# works when the frontend intentionally points at the deployed API.
origins = list(dict.fromkeys([*configured_origins, *default_origins]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://booking-one-brown(?:-[a-z0-9-]+)?\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def greet():
    return {"message": "Hellooo!"}

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(services.router)
app.include_router(slots.router)
app.include_router(bookings.router)
