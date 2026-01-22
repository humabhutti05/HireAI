import pytest
from fastapi.testclient import TestClient
from main import app
from database import get_db, engine
from models import Base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import models

# Setup Test Database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="module")
def client():
    # Create tables
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c
    # Drop tables
    Base.metadata.drop_all(bind=engine)

# --- SIGNUP RULES TESTS ---

def test_signup_email_validation(client):
    """Rule: Validate email format"""
    response = client.post("/auth/signup", json={
        "email": "invalid-email",
        "password": "password123",
        "role": "Company",
        "company_name": "TestCo"
    })
    assert response.status_code == 422 # Pydantic validation error

def test_signup_role_validation(client):
    """Rule: Ensure role is either 'Company' or 'Candidate'"""
    response = client.post("/auth/signup", json={
        "email": "test@example.com",
        "password": "password123",
        "role": "Admin", # Invalid role
        "company_name": "TestCo"
    })
    assert response.status_code == 422

def test_signup_company_requirements(client):
    """Rule: If role is Company, request company details"""
    # Attempt without company_name
    response = client.post("/auth/signup", json={
        "email": "company@example.com",
        "password": "password123",
        "role": "Company"
        # Missing company_name
    })
    assert response.status_code == 400
    assert "Company name required" in response.json()["detail"]

    # Success case
    response = client.post("/auth/signup", json={
        "email": "company@example.com",
        "password": "password123",
        "role": "Company",
        "company_name": "TechCorp"
    })
    assert response.status_code == 201
    assert response.json()["email"] == "company@example.com"

def test_signup_candidate_requirements(client):
    """Rule: If role is Candidate, request personal details"""
    # Attempt without full_name
    response = client.post("/auth/signup", json={
        "email": "candidate@example.com",
        "password": "password123",
        "role": "Candidate"
        # Missing full_name
    })
    assert response.status_code == 400
    assert "Full name required" in response.json()["detail"]

    # Success case
    response = client.post("/auth/signup", json={
        "email": "candidate@example.com",
        "password": "password123",
        "role": "Candidate",
        "full_name": "John Doe"
    })
    assert response.status_code == 201

# --- LOGIN RULES TESTS ---

def test_login_generic_error(client):
    """Rule: If credentials are invalid, respond with a generic error"""
    response = client.post("/auth/login", json={
        "email": "nonexistent@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect username or password"

def test_login_success(client):
    """Rule: On success, confirm authentication"""
    # Login with the company created earlier
    response = client.post("/auth/login", json={
        "email": "company@example.com",
        "password": "password123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"

if __name__ == "__main__":
    import sys
    sys.exit(pytest.main([__file__]))
