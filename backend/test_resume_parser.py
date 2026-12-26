from pathlib import Path

from backend.services.resume_parser import extract_text_from_pdf

pdf_path = Path("sample_resume.pdf")

file_bytes = pdf_path.read_bytes()

extracted_text = extract_text_from_pdf(file_bytes)

print(extracted_text)