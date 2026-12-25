from fastapi import APIRouter, Response

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User
from backend.schemas.user import UserCreate, UserLogin, UserResponse, GoogleLogin
from backend.core.security import ACCESS_TOKEN_EXPIRE_MINUTES, hash_password, verify_password, create_access_token, verify_google_token
from backend.core.dependencies import get_current_user


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(user_data: UserCreate, db: Session = Depends(get_db)):

    # Check whether the email is already registered
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    # Hash the password
    hashed_password = hash_password(user_data.password)

    # Create the database user
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@router.post("/login")
def login_user(
    user_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if (
    not user
    or not user.password_hash
    or not verify_password(user_data.password, user.password_hash)
):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        {"sub": str(user.id)}
    )

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )

    return {"message": "Login successful"}

@router.post("/google")
def google_login(
    user_data: GoogleLogin,
    response: Response,
    db: Session = Depends(get_db)
):
    google_user = verify_google_token(user_data.id_token)

    if not google_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token"
        )

    google_sub = google_user["sub"]
    email = google_user["email"]
    name = google_user.get("name") or email.split("@")[0]

    user = db.query(User).filter(
        User.google_sub == google_sub
    ).first()

    if not user:
        user = db.query(User).filter(
            User.email == email
        ).first()

        if user:
            user.google_sub = google_sub
        else:
            user = User(
                name=name,
                email=email,
                google_sub=google_sub,
                password_hash=None
            )
            db.add(user)

    db.commit()
    db.refresh(user)

    access_token = create_access_token(
        {"sub": str(user.id)}
    )

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )

    return {"message": "Google login successful"}

@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user

@router.post("/logout")
def logout_user(response: Response):
    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=False,
        samesite="lax",
        path="/"
    )

    return {"message": "Logged out successfully"}