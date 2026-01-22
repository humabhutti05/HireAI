from datetime import datetime
from enum import Enum
from typing import List, Optional
from sqlalchemy import create_engine, Column, Integer, String, Text, ForeignKey, Float, Boolean, DateTime, Enum as SAEnum, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, Session

# Define Enums based on requirements
class UserRole(str, Enum):
    COMPANY = "Company"
    CANDIDATE = "Candidate"

class ApplicationStatus(str, Enum):
    APPLIED = "Applied"
    SHORTLISTED = "Shortlisted"
    REJECTED = "Rejected"

class HRDecision(str, Enum):
    PENDING = "Pending"
    SELECTED = "Selected"
    REJECTED = "Rejected"

# Database connection URL (sqlite for demo, postgresql for production)
DATABASE_URL = "sqlite:///./hireai.db"

# Base Class
class Base(DeclarativeBase):
    pass

# 1. Users Table
class User(Base):
    __tablename__ = "users"

    user_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    company_profile: Mapped[Optional["Company"]] = relationship("Company", back_populates="user", uselist=False, cascade="all, delete-orphan")
    candidate_profile: Mapped[Optional["Candidate"]] = relationship("Candidate", back_populates="user", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User(user_id={self.user_id}, email='{self.email}', role='{self.role}')>"

# 2. Companies Table
class Company(Base):
    __tablename__ = "companies"

    company_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.user_id", ondelete="CASCADE"), unique=True, nullable=False)
    company_name: Mapped[str] = mapped_column(String(100), nullable=False)
    industry: Mapped[str] = mapped_column(String(100), nullable=True)
    website: Mapped[str] = mapped_column(String(255), nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="company_profile")
    jobs: Mapped[List["Job"]] = relationship("Job", back_populates="company", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Company(company_id={self.company_id}, name='{self.company_name}')>"

# 3. Candidates Table
class Candidate(Base):
    __tablename__ = "candidates"

    candidate_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.user_id", ondelete="CASCADE"), unique=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=True)
    default_resume_path: Mapped[str] = mapped_column(String(255), nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="candidate_profile")
    applications: Mapped[List["Application"]] = relationship("Application", back_populates="candidate", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Candidate(candidate_id={self.candidate_id}, name='{self.full_name}')>"

# 4. Jobs Table
class Job(Base):
    __tablename__ = "jobs"

    job_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.company_id", ondelete="CASCADE"), nullable=False)
    job_title: Mapped[str] = mapped_column(String(100), nullable=False)
    job_description: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[str] = mapped_column(String(100), nullable=True)
    posted_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    company: Mapped["Company"] = relationship("Company", back_populates="jobs")
    applications: Mapped[List["Application"]] = relationship("Application", back_populates="job", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Job(job_id={self.job_id}, title='{self.job_title}')>"

# 5. Applications Table
class Application(Base):
    __tablename__ = "applications"

    app_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False)
    candidate_id: Mapped[int] = mapped_column(ForeignKey("candidates.candidate_id", ondelete="CASCADE"), nullable=False)
    submitted_resume_path: Mapped[str] = mapped_column(String(255), nullable=True)
    ai_match_score: Mapped[float] = mapped_column(Float, nullable=True)
    status: Mapped[ApplicationStatus] = mapped_column(SAEnum(ApplicationStatus), default=ApplicationStatus.APPLIED)

    # Relationships
    job: Mapped["Job"] = relationship("Job", back_populates="applications")
    candidate: Mapped["Candidate"] = relationship("Candidate", back_populates="applications")
    interview: Mapped[Optional["Interview"]] = relationship("Interview", back_populates="application", uselist=False, cascade="all, delete-orphan")

    __table_args__ = (
        UniqueConstraint('job_id', 'candidate_id', name='_job_candidate_uc'),
    )

    def __repr__(self):
        return f"<Application(app_id={self.app_id}, status='{self.status}', score={self.ai_match_score})>"

# 6. Interviews Table
class Interview(Base):
    __tablename__ = "interviews"

    interview_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    app_id: Mapped[int] = mapped_column(ForeignKey("applications.app_id", ondelete="CASCADE"), unique=True, nullable=False)
    otp_code: Mapped[str] = mapped_column(String(10), nullable=True) # For secure access
    video_url: Mapped[str] = mapped_column(String(255), nullable=True)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    application: Mapped["Application"] = relationship("Application", back_populates="interview")
    questions: Mapped[List["InterviewQuestion"]] = relationship("InterviewQuestion", back_populates="interview", cascade="all, delete-orphan")
    result: Mapped[Optional["CandidateResult"]] = relationship("CandidateResult", back_populates="interview", uselist=False, cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Interview(interview_id={self.interview_id}, completed={self.is_completed})>"

# 7. Interview_Questions Table (AI Generated)
class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    question_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    interview_id: Mapped[int] = mapped_column(ForeignKey("interviews.interview_id", ondelete="CASCADE"), nullable=False)
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    expected_answer_keywords: Mapped[str] = mapped_column(Text, nullable=True)

    # Relationships
    interview: Mapped["Interview"] = relationship("Interview", back_populates="questions")

    def __repr__(self):
        return f"<InterviewQuestion(question_id={self.question_id}, text='{self.question_text[:30]}...')>"

# 8. Candidate_Results Table (4-Pillar AI Analysis)
class CandidateResult(Base):
    __tablename__ = "candidate_results"

    result_id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    interview_id: Mapped[int] = mapped_column(ForeignKey("interviews.interview_id", ondelete="CASCADE"), unique=True, nullable=False)
    
    # AI Scores
    resume_score: Mapped[float] = mapped_column(Float, nullable=True)         # Pillar 1
    confidence_score: Mapped[float] = mapped_column(Float, nullable=True)     # Pillar 2
    communication_score: Mapped[float] = mapped_column(Float, nullable=True)  # Pillar 3
    knowledge_score: Mapped[float] = mapped_column(Float, nullable=True)      # Pillar 4
    
    overall_percentile: Mapped[int] = mapped_column(Integer, nullable=True)
    hr_decision: Mapped[HRDecision] = mapped_column(SAEnum(HRDecision), default=HRDecision.PENDING)

    # Relationships
    interview: Mapped["Interview"] = relationship("Interview", back_populates="result")

    def __repr__(self):
        return f"<CandidateResult(result_id={self.result_id}, percentile={self.overall_percentile}, decision='{self.hr_decision}')>"

# --- Database Initialization (Helper function) ---
def init_db():
    """
    Initializes the database by creating all tables.
    """
    engine = create_engine(DATABASE_URL, echo=True)
    Base.metadata.create_all(engine)
    print("Database tables created successfully.")
    return engine

if __name__ == "__main__":
    init_db()
