from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.core.dependencies import get_current_user
from backend.models.user import User
from backend.services.resume_parser import extract_text_from_pdf

router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    file_bytes = await file.read()

    extracted_text = extract_text_from_pdf(file_bytes)

    return {
        "filename": file.filename,
        "extracted_text": extracted_text
    }