### Tech Stack

psycopg - phoneline [adapter] postgres driver
sqlalchemy - translator
fastapi - for creating api's
uvicorn - web server

# Database

Neon serverless postgres

all code lives inside src/backend

# migrations

uv run alembic init migrations
uv run alembic revision --autogenerate -m "add password hash to users"
uv run alembic upgrade head
