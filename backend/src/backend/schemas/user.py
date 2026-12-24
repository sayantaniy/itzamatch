from pydantic import BaseModel, EmailStr, ConfigDict

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True) #from_attributes=True allows Pydantic to read values directly from our SQLAlchemy User object.

    id: int
    name: str
    email: EmailStr

class GoogleLogin(BaseModel):
    id_token: str