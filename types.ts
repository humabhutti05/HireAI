
export type UserRole = 'CANDIDATE' | 'COMPANY';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  avatar?: string;
  isCalendarConnected?: boolean;
}

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description: string;
  location: string;
  salary: string;
  postedAt: string;
  requirements: string[];
}

export type ApplicationStatus = 'PENDING' | 'SHORTLISTED' | 'REJECTED' | 'INTERVIEW_SCHEDULED' | 'COMPLETED';

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  candidateAddress?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  resumeText: string;
  status: ApplicationStatus;
  appliedAt: string;
  aiScore?: number;
  aiFeedback?: string;
  aiStrengths?: string[];
  aiImprovements?: string[];
  interviewCode?: string;
  interviewDate?: string;
  interviewTime?: string;
  interviewResult?: {
    score: number;
    summary: string;
    recordingUrl: string;
  };
  portfolioAnalysis?: {
    score: number;
    feedback: string;
    keyProjects: string[];
    stack: string[];
  };
  skillMetrics?: { subject: string, A: number, fullMark: number }[];
  isSyncedToCalendar?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}
