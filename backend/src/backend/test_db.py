from backend.database import engine
from backend.models.user import User
from sqlalchemy.orm import Session

with Session(engine) as session:
    new_user = User(
        name="Alex",
        email="alex@example.com"
    )

    session.add(new_user)
    session.commit()

    print("User added successfully!")