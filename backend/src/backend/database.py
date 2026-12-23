import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy import text
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Session

load_dotenv()

DATABASE_URL=os.getenv("DATABASE_URL")

engine = create_engine(
    DATABASE_URL, 
    pool_pre_ping=True,  #this option checks if the connection is alive before using it, which can help avoid errors due to stale connections
    )

if __name__ == "__main__":
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1"))
        print("Database connected!", result.scalar())

class Base(DeclarativeBase):
    pass

def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()

