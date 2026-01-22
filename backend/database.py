from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from config import settings

# Construct the database URL
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# Handle connect_args only for SQLite (it throws error for Postgres)
connect_args = {}
if "sqlite" in SQLALCHEMY_DATABASE_URL:
    connect_args = {"check_same_thread": False}

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args=connect_args,
    # connection pooling for production (Postgres)
    pool_pre_ping=True
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
