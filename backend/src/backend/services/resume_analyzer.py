import os
import json

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def analyze_resume(resume_text: str):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                 "content": """
        You are an expert resume analyzer.

        Extract the following information from the resume:
        - name
        - email
        - phone
        - skills
        - education
        - experience
        - projects
        - certifications

        Return the result as valid JSON only.
        Do not include markdown formatting or explanations.
        If information is unavailable, use null for single values
        and an empty list for list values.
        """
            },
            {
                "role": "user",
                "content": resume_text
            }
        ],
        response_format={"type": "json_object"},
        temperature=0.2
    )

    return json.loads(response.choices[0].message.content)