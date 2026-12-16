from fastapi import FastAPI
import models
from database import engine
from routes import auth, users, services, slots, bookings
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI()

origins = [origin.strip() for origin in os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://localhost:3000,https://booking-one-brown.vercel.app",
).split(",") if origin.strip()]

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
