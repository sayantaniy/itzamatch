from fastapi import FastAPI
from backend.routers.auth import router as auth_router

app = FastAPI()
app.include_router(auth_router) #connects the authentication routes to your main FastAPI application.

@app.get("/")
def home():
    return {"message": "Welcome to the FastAPI application!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

