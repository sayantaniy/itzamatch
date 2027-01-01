import pymupdf
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.core.dependencies import get_current_user
from backend.models import User, Resume
from backend.services.resume_parser import extract_text_from_pdf
from backend.services.pdf_validator import validate_pdf
from backend.services.resume_analyzer import analyze_resume

router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)

MAX_TEXT_LENGTH = 100000

@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    file_bytes = await file.read()

    validate_pdf(file_bytes, file.content_type)
     
    try:
        extracted_text = extract_text_from_pdf(file_bytes)
    except pymupdf.PyMuPDFError:
        raise HTTPException(
            status_code=400,
            detail="Error extracting text from PDF. File may be corrupted or not a valid PDF."
        )
    
    if len(extracted_text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail="Extracted text exceeds the maximum limit of 100,000 characters"
        )

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No text could be extracted from the PDF. Please ensure the PDF contains selectable text."
        )
    analysis = analyze_resume(extracted_text)

    new_resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        extracted_text=extracted_text,
        analysis=analysis
    )
    db.add(new_resume)
    db.commit()
    db.refresh(new_resume)

    return {
        "message": "Resume uploaded successfully",
        "resume_id": new_resume.id,
        "filename": new_resume.filename,
        "analysis": new_resume.analysis
    }

@router.get("/my-resumes")
def get_my_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resumes = db.query(Resume).filter(
        Resume.user_id == current_user.id
    ).all()

    result = []
    for resume in resumes:
        result.append({
            "id": resume.id,
            "filename": resume.filename,
            "analysis": resume.analysis
        })

    return result

    
@router.get("/{resume_id}")
def get_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    return {
        "id": resume.id,
        "filename": resume.filename,
        "extracted_text": resume.extracted_text,
        "analysis": resume.analysis
    }

@router.delete("/{resume_id}")
def delete_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    db.delete(resume)
    db.commit()

    return {"message": "Resume deleted successfully"}

@router.put("/{resume_id}")
async def update_resume(
    resume_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    file_bytes = await file.read()

    validate_pdf(file_bytes, file.content_type)

    try:
        extracted_text = extract_text_from_pdf(file_bytes)
       
    except pymupdf.PyMuPDFError:
        raise HTTPException(
            status_code=400,
            detail="Error extracting text from PDF. File may be corrupted or not a valid PDF."
        )

    if len(extracted_text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail="Extracted text exceeds the maximum limit of 100,000 characters"
        )

    if not extracted_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No text could be extracted from the PDF. Please ensure the PDF contains selectable text."
        )
    analysis = analyze_resume(extracted_text)

    resume.filename = file.filename
    resume.extracted_text = extracted_text
    resume.analysis = analysis
    db.commit()
    db.refresh(resume)

    return {
        "message": "Resume updated successfully",
        "resume_id": resume.id,
        "filename": resume.filename,
        "analysis": resume.analysis
    }