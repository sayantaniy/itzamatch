from backend.services.resume_analyzer import analyze_resume

sample_resume = """
Alex Johnson
Email: alex@example.com

Skills:
Python, SQL, FastAPI, React

Experience:
2 years as a Python Developer.

Education:
B.Tech in Computer Science.
"""

result = analyze_resume(sample_resume)

print(result)
print(type(result))