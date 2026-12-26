#handles pdf text extraction

import pymupdf

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts text from a PDF file.

    Args:
        file_bytes (bytes): The PDF file in bytes.

    Returns:
        str: The extracted text from the PDF.
    """
    # Open the PDF file from bytes
    pdf_document = pymupdf.open(stream=file_bytes, filetype="pdf")
    
    # Initialize an empty string to hold the extracted text
    extracted_text = ""
    
    # Iterate through each page in the PDF
    for page_number in range(pdf_document.page_count):
        page = pdf_document[page_number]
        extracted_text += page.get_text()
    
    # Close the PDF document
    pdf_document.close()
    
    return extracted_text