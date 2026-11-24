# ItzAmatch ~ AI Job Matcher

> An AI-powered job recommendation system that analyzes resumes and recommends relevant
> job opportunities using LLMs, embeddings, semantic search, and intelligent ranking.

**Status:** In Development

## Overview

AI Job Matcher simplifies the job-search process by matching candidates with relevant
job opportunities based on skills, experience, and profile.

Unlike keyword-only matching, the system uses semantic similarity to understand the
relationship between a candidate's profile and job descriptions.

### Features

- Upload resumes in PDF format
- Extract relevant information from resumes
- Generate a structured candidate profile using an LLM
- Create embeddings for candidate profiles and job descriptions
- Search for semantically relevant job opportunities
- Rank recommendations using multiple matching criteria
- Explain why a particular job is recommended

## Tech Stack

### Frontend

- [Next.js](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

### Backend

- [Python](https://www.python.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Pydantic](https://docs.pydantic.dev/)

### Database

- [PostgreSQL](https://www.postgresql.org/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
- [Alembic](https://alembic.sqlalchemy.org/)
- [pgvector](https://github.com/pgvector/pgvector)

### AI and Machine Learning

- **Gemini API** - Resume information extraction and match explanations
- **Sentence Transformers** - Text embeddings
- **Cosine similarity** - Semantic similarity calculation

### Other Tools

- Git and GitHub
- VS Code
- Docker *(planned)*

## Architecture

The project follows a modular monolithic architecture. The frontend and backend are
separate applications, while the backend is divided into independent feature modules.

```mermaid
flowchart TD
    A[Next.js Frontend] -->|REST API| B[FastAPI Backend]
    B --> C[Resume Processing]
    B --> D[AI / LLM Services]
    B --> E[Embedding Service]
    B --> F[Search and Ranking]
    B --> G[Recommendation Service]
    C --> H[(PostgreSQL + pgvector)]
    D --> H
    E --> H
    F --> H
    G --> H
```

## How It Works

The planned recommendation pipeline is:

1. **Resume upload** - The candidate uploads a PDF resume.
2. **Text extraction** - PyMuPDF extracts text from the uploaded document.
3. **Information extraction** - Gemini generates a structured candidate profile.
4. **Embedding generation** - Sentence Transformers encode candidate profiles and job descriptions.
5. **Semantic search** - pgvector retrieves job descriptions similar to the candidate profile.
6. **Recommendation ranking** - Retrieved jobs are ranked using semantic similarity,
   skill overlap, and experience compatibility.
7. **Match explanation** - The LLM explains why a job matches the candidate.

## Recommendation Logic

The system initially uses a weighted scoring approach:

```text
final_score =
    0.5 * semantic_similarity +
    0.3 * skill_overlap +
    0.2 * experience_compatibility
```

| Factor | Description |
| --- | --- |
| Semantic similarity | How closely the candidate profile relates to the job description |
| Skill overlap | The overlap between candidate skills and required job skills |
| Experience compatibility | How closely the candidate's experience matches the role requirements |

> These weights are initial placeholders and should be evaluated and adjusted.

## Project Structure

### Planned Backend Structure

```text
backend/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   └── main.py
├── tests/
├── requirements.txt
├── .env.example
└── README.md
```

### Planned Frontend Structure

```text
frontend/
├── src/
│   ├── app/
│   ├── components/
│   ├── services/
│   └── types/
├── public/
└── package.json
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- PostgreSQL
- Git

### Backend Setup

Clone the repository:

```bash
git clone <repository-url>
cd ai-job-matcher/backend
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload
```

Open the API documentation at:

<http://127.0.0.1:8000/docs>

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open the frontend at:

<http://localhost:3000>

## Environment Variables

Create a `.env` file in the backend directory:

```dotenv
GEMINI_API_KEY=your_api_key
DATABASE_URL=your_database_url
```

Never commit API keys, credentials, or secrets to GitHub.

## Development Roadmap

- [ ] Set up a Python virtual environment and FastAPI backend
- [ ] Build frontend and backend communication
- [ ] Implement PDF resume extraction
- [ ] Integrate Gemini for structured resume parsing
- [ ] Design candidate and job database models
- [ ] Generate embeddings using Sentence Transformers
- [ ] Implement semantic search using pgvector
- [ ] Develop the recommendation and ranking algorithm
- [ ] Build the recommendation dashboard
- [ ] Add match explanations
- [ ] Implement RAG-based explanations
- [ ] Explore an agentic job-search assistant
- [ ] Add testing and deployment

## Future Improvements

- Retrieval-Augmented Generation (RAG) for grounded explanations
- Agentic workflows for advanced job-search assistance
- Personalized recommendations based on candidate preferences
- Job application tracking
- Improved ranking through evaluation and feedback
- Integration with external job data sources

## Design Principles

- Modular and maintainable backend architecture
- Separation of frontend and backend responsibilities
- Structured and validated AI outputs
- Semantic retrieval instead of keyword-only matching
- Explainable recommendations
- Secure handling of resumes and API credentials

## Disclaimer

This project is intended for educational and portfolio purposes. Recommendations are
provided to assist job discovery and should not be treated as guarantees of employment
or suitability.

## License

To be decided.