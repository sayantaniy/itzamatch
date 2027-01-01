### [24.11.2026]

basic frontend is set-up

### [26.11.2026]

starting backend development
made requirements.txt file

### [21.12.2026]

initialized uv 
made a virtual env named backend using uv
added fastapi and uvicorn to run the server
to run the server simple run ./dev.sh
added licence and updated gitignore
db connected

### [22.12.2026]

Database Tables Created
created a test_db to add a test user named alex
initialized alembic
congigured alembic [changed the env file to get info about the tables defined by sqlalchemy models]
made sure alembic can find the python package so configured that src path too
db migrations done

### [23.12.2026]

hashed password
database session
set up router

### [24.12.2026]

test authentication
{
  "name": "Test User",
  "email": "testuser@example.com",
  "password": "TestPassword123!"
}

Jwt, cookie, login,logout flow

### [25.12.2026]

Google Oauth, CORS backend
Initial integration of Frontend and backend

### [26.12.2026]

Resume parser module made
accepts resume 
connected resume routes to main
handled edge cases exceptions

### [27.12.2026]

create a model for storing the extracted resume text in Neon
imported both user, resume models in env.py so that alemb
ic knows about it
performed database migrations
entire resume flow completed in backend
integrated resume flow in frontend

### [28.12.2026]

update docs
update on tech stack
update on planning

### [29.12.2026]

created groq client
ai resume analyzer
testing done with backend/test_resume_analyzer.py 

### [30.12.2026]

added resume analysis column [started]

### [31.12.2026]

saved the Groq analysis in Neon.
End-to-end test passed




