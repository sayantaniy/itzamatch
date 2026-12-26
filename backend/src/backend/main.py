from fastapi import FastAPI
from backend.routers.auth import router as auth_router
from fastapi.middleware.cors import CORSMiddleware
from backend.routers.resume import router as resume_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://itzamatch.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router) #connects the authentication routes to your main FastAPI application.
app.include_router(resume_router) #connects the resume routes to your main FastAPI application.

@app.get("/")
def home():
    return {"message": "Welcome to the FastAPI application!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

