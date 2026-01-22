from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List
import models
import schemas
import auth
from database import engine, get_db
from config import settings

# In production, use Alembic for migrations instead of auto-create
# models.Base.metadata.create_all(bind=engine) 
# Keeping it for now to ensure the user can run the app immediately, 
# but in a real-world scenario, you would run `alembic upgrade head`
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG
)

# Robust CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to HireAI API", 
        "status": "active", 
        "env": "production" if not settings.DEBUG else "development"
    }

@app.post("/auth/signup", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check existing user
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        password_hash=hashed_password,
        role=user.role
    )
    
    try:
        db.add(new_user)
        db.flush() # Flush to get ID
        
        # Create Profiles
        if user.role == models.UserRole.COMPANY:
            if not user.company_name:
                 raise HTTPException(status_code=400, detail="Company name required for Company role")
            new_company = models.Company(
                user_id=new_user.user_id, 
                company_name=user.company_name
            )
            db.add(new_company)
            
        elif user.role == models.UserRole.CANDIDATE:
             if not user.full_name:
                 raise HTTPException(status_code=400, detail="Full name required for Candidate role")
             new_candidate = models.Candidate(
                 user_id=new_user.user_id, 
                 full_name=user.full_name
             )
             db.add(new_candidate)
             
        db.commit()
        db.refresh(new_user)
        return new_user
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        print(f"Signup error: {e}") # Log the actual error
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="An error occurred while creating the account."
        )

@app.post("/auth/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    if not user:
        # Use generic error message for security (don't reveal if email exists)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not auth.verify_password(user_credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email, "role": user.role.value}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# --- JOBS ENDPOINTS ---

@app.post("/jobs/", response_model=schemas.JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    job: schemas.JobCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role != models.UserRole.COMPANY:
        raise HTTPException(status_code=403, detail="Only companies can post jobs")
    
    if not current_user.company_profile:
        raise HTTPException(status_code=400, detail="Company profile not found")
        
    db_job = models.Job(
        **job.model_dump(),
        company_id=current_user.company_profile.company_id
    )
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

@app.get("/jobs/", response_model=List[schemas.JobResponse])
def list_jobs(db: Session = Depends(get_db)):
    return db.query(models.Job).all()

@app.get("/jobs/{job_id}", response_model=schemas.JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    db_job = db.query(models.Job).filter(models.Job.job_id == job_id).first()
    if not db_job:
        raise HTTPException(status_code=404, detail="Job not found")
    return db_job

# --- APPLICATIONS ENDPOINTS ---

@app.post("/applications/", response_model=schemas.ApplicationResponse, status_code=status.HTTP_201_CREATED)
def apply_to_job(
    application: schemas.ApplicationCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role != models.UserRole.CANDIDATE:
        raise HTTPException(status_code=403, detail="Only candidates can apply to jobs")
    
    if not current_user.candidate_profile:
        raise HTTPException(status_code=400, detail="Candidate profile not found")
        
    # Check if job exists
    db_job = db.query(models.Job).filter(models.Job.job_id == application.job_id).first()
    if not db_job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    # Check for duplicate application
    existing_app = db.query(models.Application).filter(
        models.Application.job_id == application.job_id,
        models.Application.candidate_id == current_user.candidate_profile.candidate_id
    ).first()
    if existing_app:
        raise HTTPException(status_code=400, detail="You have already applied to this job")
        
    db_app = models.Application(
        **application.model_dump(),
        candidate_id=current_user.candidate_profile.candidate_id
    )
    db.add(db_app)
    try:
        db.commit()
        db.refresh(db_app)
        return db_app
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to submit application")

@app.get("/applications/me", response_model=List[schemas.ApplicationResponse])
def my_applications(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role != models.UserRole.CANDIDATE:
        raise HTTPException(status_code=403, detail="Only candidates can view their performance")
    
    return current_user.candidate_profile.applications

@app.get("/applications/job/{job_id}", response_model=List[schemas.ApplicationResponse])
def get_job_applicants(
    job_id: int, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    if current_user.role != models.UserRole.COMPANY:
        raise HTTPException(status_code=403, detail="Only companies can view applicants")
    
    db_job = db.query(models.Job).filter(
        models.Job.job_id == job_id,
        models.Job.company_id == current_user.company_profile.company_id
    ).first()
    
    if not db_job:
        raise HTTPException(status_code=404, detail="Job not found or not owned by you")
        
    return db_job.applications
