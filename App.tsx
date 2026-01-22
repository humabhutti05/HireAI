
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  User as UserIcon,
  Building2,
  Search,
  LogOut,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  ChevronRight,
  FileText,
  Mail,
  Video,
  ThumbsUp,
  AlertCircle,
  MessageCircle,
  X,
  Send,
  Loader2,
  Bell,
  Inbox,
  ArrowRight,
  Calendar,
  ExternalLink,
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Upload,
  File,
  Timer,
  Mic,
  Camera,
  PlayCircle,
  Award,
  ChevronLeft,
  Sparkles,
  Brain,
  Shuffle,
  HelpCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { User, Job, Application, AuthState, UserRole } from './types';
import { analyzeResume, startAIInterview, scoreInterview, getSupportResponse, generateEmailContent, analyzePortfolio, getPoolIntelligence } from './geminiService';

declare const pdfjsLib: any;

interface Notification {
  id: string;
  candidateId: string;
  subject: string;
  body: string;
  sentAt: string;
  read: boolean;
  type: 'INVITATION' | 'DECISION' | 'INFO';
  ctaLabel: string;
}

const INITIAL_JOBS: Job[] = [
  {
    id: 'j1',
    companyId: 'c1',
    companyName: 'TechNova',
    title: 'Senior Frontend Developer',
    description: 'Looking for a React expert to build modern web apps. Must have deep knowledge of performance optimization, state management (Redux/Zustand), and CI/CD pipelines.',
    location: 'Remote',
    salary: '$130k - $170k',
    postedAt: new Date(Date.now() - 604800000).toISOString(),
    requirements: ['React', 'TypeScript', 'Tailwind CSS']
  },
  {
    id: 'j2',
    companyId: 'c2',
    companyName: 'DataEdge',
    title: 'AI/ML Engineer',
    description: 'Help us integrate LLMs into our data pipelines. Experience with vector databases, prompt engineering, and fine-tuning models is highly preferred.',
    location: 'New York, NY',
    salary: '$150k - $210k',
    postedAt: new Date(Date.now() - 259200000).toISOString(),
    requirements: ['Python', 'PyTorch', 'Gemini API']
  },
  {
    id: 'j3',
    companyId: 'c1',
    companyName: 'TechNova',
    title: 'Product Designer (UI/UX)',
    description: 'We need a visionary designer to lead our design system evolution. You will work closely with engineering to build a world-class user experience.',
    location: 'San Francisco, CA',
    salary: '$110k - $150k',
    postedAt: new Date(Date.now() - 172800000).toISOString(),
    requirements: ['Figma', 'Prototyping', 'Design Systems']
  },
  {
    id: 'j4',
    companyId: 'c3',
    companyName: 'CloudStream',
    title: 'DevOps Architect',
    description: 'Scale our multi-cloud infrastructure to handle millions of concurrent users. Expertise in Kubernetes, Terraform, and AWS is essential.',
    location: 'Austin, TX',
    salary: '$160k - $220k',
    postedAt: new Date(Date.now() - 432000000).toISOString(),
    requirements: ['Kubernetes', 'AWS', 'Terraform']
  },
  {
    id: 'j5',
    companyId: 'c4',
    companyName: 'FinFlow',
    title: 'Backend Lead (Go)',
    description: 'Build high-performance, distributed financial systems. You will be responsible for the core transaction engine and API scalability.',
    location: 'London, UK',
    salary: '£90k - £130k',
    postedAt: new Date(Date.now() - 86400000).toISOString(),
    requirements: ['Go', 'PostgreSQL', 'Microservices']
  },
  {
    id: 'j6',
    companyId: 'c5',
    companyName: 'CyberShield',
    title: 'Security Researcher',
    description: 'Help us identify vulnerabilities and protect our users. You should have a deep understanding of network security and cryptographical protocols.',
    location: 'Remote',
    salary: '$140k - $185k',
    postedAt: new Date(Date.now() - 518400000).toISOString(),
    requirements: ['Security Audit', 'Ethical Hacking', 'Rust']
  },
  {
    id: 'j7',
    companyId: 'c2',
    companyName: 'DataEdge',
    title: 'Senior Data Scientist',
    description: 'Turn massive datasets into actionable strategic insights. Deep knowledge of statistical modeling and predictive analytics is required.',
    location: 'Chicago, IL',
    salary: '$135k - $175k',
    postedAt: new Date(Date.now() - 691200000).toISOString(),
    requirements: ['R', 'SQL', 'TensorFlow']
  },
  {
    id: 'j8',
    companyId: 'c6',
    companyName: 'LoomHealth',
    title: 'Mobile Engineer (SwiftUI)',
    description: 'Craft the next generation of healthcare experiences on iOS. Focus on accessibility, performance, and beautiful animations.',
    location: 'Boston, MA',
    salary: '$125k - $165k',
    postedAt: new Date(Date.now() - 345600000).toISOString(),
    requirements: ['SwiftUI', 'CoreData', 'Combine']
  },
  {
    id: 'j9',
    companyId: 'c7',
    companyName: 'VibeMedia',
    title: 'Growth Marketing Manager',
    description: 'Drive user acquisition and retention through data-driven campaigns. You will own the full funnel from top of the shelf to conversion.',
    location: 'Los Angeles, CA',
    salary: '$95k - $140k',
    postedAt: new Date(Date.now() - 259200000).toISOString(),
    requirements: ['SEO/SEM', 'Analytics', 'Conversion Optimization']
  },
  {
    id: 'j10',
    companyId: 'c3',
    companyName: 'CloudStream',
    title: 'Technical Writer',
    description: 'Translate complex technical concepts into clear, concise documentation for our enterprise SDKs and API platform.',
    location: 'Remote',
    salary: '$80k - $120k',
    postedAt: new Date(Date.now() - 777600000).toISOString(),
    requirements: ['Markdown', 'API Documentation', 'Git']
  }
];

const ResumeUploadZone: React.FC<{
  onFileSelect: (file: File) => void;
  onTriggerAnalysis: () => void;
  selectedFile: File | null;
  isLoading: boolean;
  jobTitle: string;
}> = ({ onFileSelect, onTriggerAnalysis, selectedFile, isLoading, jobTitle }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      <div
        onClick={() => !isLoading && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer group
          ${selectedFile ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/30'}
          ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          type="file"
          ref={inputRef}
          className="hidden"
          accept=".pdf"
          onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
        />

        <div className="flex flex-col items-center gap-4">
          <div className={`p-4 rounded-2xl transition-transform group-hover:scale-110
            ${selectedFile ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}
          `}>
            {selectedFile ? <FileText className="w-8 h-8" /> : <Upload className="w-8 h-8" />}
          </div>

          <div>
            <h4 className="font-bold text-lg text-slate-800">
              {selectedFile ? selectedFile.name : 'Upload your PDF Resume'}
            </h4>
            <p className="text-sm text-slate-500 mt-1">
              {selectedFile
                ? `Ready to analyze for ${jobTitle}`
                : 'Drag and drop or click to browse files'}
            </p>
          </div>

          {selectedFile && (
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider">
              <CheckCircle className="w-3 h-3" /> PDF Selected
            </div>
          )}
        </div>
      </div>

      <button
        onClick={onTriggerAnalysis}
        disabled={!selectedFile || isLoading}
        className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95
          ${selectedFile && !isLoading
            ? 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700'
            : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'}
        `}
      >
        {isLoading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> AI Analyzing Resume...</>
        ) : (
          <><Target className="w-5 h-5" /> Start AI Screening</>
        )}
      </button>
    </div>
  );
};

const FeatureCard = ({ title, description, points, icon: Icon }: any) => (
  <motion.div
    whileHover={{ y: -10 }}
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.4 }}
    className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all group"
  >
    <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
      <Icon className="w-8 h-8" />
    </div>
    <h4 className="text-2xl font-black text-slate-900 mb-4">{title}</h4>
    <p className="text-slate-500 mb-8 leading-relaxed font-medium">{description}</p>
    <ul className="space-y-4">
      {points.map((p: string, i: number) => (
        <li key={i} className="flex items-center gap-3 text-sm text-slate-600 font-bold">
          <CheckCircle className="w-5 h-5 text-emerald-500" /> {p}
        </li>
      ))}
    </ul>
  </motion.div>
);
const Footer = () => (
  <footer className="bg-slate-900 border-t border-white/5 py-16">
    <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10">
      <div>
        <h3 className="text-white font-black text-2xl tracking-tight">
          Hire<span className="text-indigo-400">AI</span>
        </h3>
        <p className="text-slate-400 text-sm mt-4 leading-relaxed font-medium">
          The world's most advanced AI-powered automated hiring platform for modern recruitment.
        </p>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest text-indigo-400/50">Platform</h4>
        <ul className="space-y-3 text-slate-400 text-sm font-medium">
          <li className="hover:text-white cursor-pointer transition">About System</li>
          <li className="hover:text-white cursor-pointer transition">Core Features</li>
          <li className="hover:text-white cursor-pointer transition">Job Listings</li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest text-indigo-400/50">For Users</h4>
        <ul className="space-y-3 text-slate-400 text-sm font-medium">
          <li className="hover:text-white cursor-pointer transition">Candidate Portal</li>
          <li className="hover:text-white cursor-pointer transition">Employer Suite</li>
          <li className="hover:text-white cursor-pointer transition">Get Started</li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6 text-sm uppercase tracking-widest text-indigo-400/50">Connect</h4>
        <p className="text-slate-400 text-sm leading-relaxed font-medium">
          Stay updated with high-performance hiring trends and AI insights.
        </p>
        <p className="text-slate-500 text-xs mt-6 font-bold">
          © 2024 HireAI. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'home' | 'jobs' | 'login' | 'signup' | 'candidate-dashboard' | 'company-dashboard' | 'interview' | 'about'>('home');
  const [auth, setAuth] = useState<AuthState>({ user: null, isAuthenticated: false });
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('hireai_applications');
    return saved ? JSON.parse(saved) : [];
  });
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('hireai_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'info' } | null>(null);

  useEffect(() => {
    if (typeof pdfjsLib !== 'undefined') {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('hireai_jobs', JSON.stringify(jobs));
    localStorage.setItem('hireai_applications', JSON.stringify(applications));
    localStorage.setItem('hireai_notifications', JSON.stringify(notifications));
  }, [jobs, applications, notifications]);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAddJob = (jobData: any) => {
    const newJob: Job = {
      id: Math.random().toString(36).substr(2, 9),
      companyId: auth.user!.id,
      companyName: auth.user!.companyName || 'Company',
      postedAt: new Date().toISOString(),
      ...jobData
    };
    setJobs(prev => [newJob, ...prev]);
    showToast('New job posted successfully!', 'success');
  };

  const sendEmail = async (candidateId: string, candidateName: string, status: string, jobTitle: string, extra?: string) => {
    const content = await generateEmailContent(candidateName, status, jobTitle, extra);
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      candidateId,
      subject: content.subject,
      body: content.body,
      sentAt: new Date().toISOString(),
      read: false,
      type: (content.type as any) || 'INFO',
      ctaLabel: content.ctaLabel || 'View Details'
    };
    setNotifications(prev => [newNotification, ...prev]);
    showToast(`Notification: ${content.subject}`, 'info');
  };

  const handleLogin = (role: UserRole, email: string) => {
    const user: User = {
      id: role === 'COMPANY' ? 'c1' : Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email,
      role,
      companyName: role === 'COMPANY' ? 'TechNova' : undefined
    };
    setAuth({ user, isAuthenticated: true });
    setCurrentPage(role === 'CANDIDATE' ? 'candidate-dashboard' : 'company-dashboard');
    showToast(`Welcome back, ${user.name}!`, 'success');
  };

  const handleSignup = (data: { name: string, email: string, role: UserRole, companyName?: string }) => {
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: data.name,
      email: data.email,
      role: data.role,
      companyName: data.companyName
    };
    setAuth({ user, isAuthenticated: true });
    setCurrentPage(data.role === 'CANDIDATE' ? 'candidate-dashboard' : 'company-dashboard');
    showToast(`Account created successfully! Welcome, ${data.name}.`, 'success');
  };

  const navigate = (page: typeof currentPage) => setCurrentPage(page);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {toast && (
        <div className="fixed top-24 right-6 z-[110] p-4 rounded-xl shadow-2xl border bg-white flex items-center gap-3 animate-in slide-in-from-right-4 duration-300">
          <div className={`p-2 rounded-lg ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-indigo-500'}`}>
            <Bell className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium text-sm text-slate-700">{toast.message}</span>
        </div>
      )}

      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('home')}>
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Briefcase className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent tracking-tight">HireAI</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => navigate('home')} className="hover:text-indigo-600 font-medium transition">Home</button>
          <button onClick={() => navigate('jobs')} className="hover:text-indigo-600 font-medium transition">Jobs</button>
          <button onClick={() => navigate('about')} className="hover:text-indigo-600 font-medium transition">About</button>
          {auth.isAuthenticated ? (
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(auth.user?.role === 'CANDIDATE' ? 'candidate-dashboard' : 'company-dashboard')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition font-bold"
              >
                Dashboard
              </button>
              <button onClick={() => { setAuth({ user: null, isAuthenticated: false }); navigate('home'); }} className="p-2 text-slate-400 hover:text-rose-500 transition">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button onClick={() => navigate('login')} className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition font-bold">Sign In</button>
          )}
        </div>
      </nav>

      <main className="flex-1">
        {currentPage === 'home' && <HomePage onExplore={() => navigate('jobs')} onStart={() => navigate('login')} />}
        {currentPage === 'about' && <AboutPage />}
        {currentPage === 'jobs' && (
          <JobsPage
            jobs={jobs}
            onApply={(job) => {
              if (!auth.isAuthenticated) navigate('login');
              else setSelectedJob(job);
            }}
          />
        )}
        {currentPage === 'login' && <LoginPage onLogin={handleLogin} onSwitchToSignup={() => navigate('signup')} />}
        {currentPage === 'signup' && <SignupPage onSignup={handleSignup} onSwitchToLogin={() => navigate('login')} />}
        {currentPage === 'candidate-dashboard' && auth.user && (
          <CandidateDashboard
            user={auth.user}
            applications={applications.filter(a => a.candidateId === auth.user!.id)}
            notifications={notifications.filter(n => n.candidateId === auth.user!.id)}
            onEnterInterview={() => navigate('interview')}
            onToggleCalendar={(connected) => setAuth(prev => ({ ...prev, user: prev.user ? { ...prev.user, isCalendarConnected: connected } : null }))}
          />
        )}
        {currentPage === 'company-dashboard' && auth.user && (
          <CompanyDashboard
            user={auth.user}
            jobs={jobs.filter(j => j.companyId === auth.user!.id)}
            applications={applications.filter(a => jobs.some(j => j.id === a.jobId && j.companyId === auth.user!.id))}
            onUpdateApplication={(id, updates) => setApplications(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a))}
            onSendEmail={sendEmail}
            onAddJob={handleAddJob}
          />
        )}
        {currentPage === 'interview' && (
          <InterviewPortal
            candidate={auth.user!}
            applications={applications.filter(a => a.candidateId === auth.user?.id && a.status === 'INTERVIEW_SCHEDULED')}
            jobs={jobs}
            onComplete={(res, appId) => {
              setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'COMPLETED', interviewResult: res } : a));
              navigate('candidate-dashboard');
              showToast("Interview recorded and completed!", "success");
            }}
          />
        )}
      </main>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          user={auth.user!}
          onClose={() => setSelectedJob(null)}
          onSubmit={async (data) => {
            const job = selectedJob;
            const newApp: Application = {
              id: Math.random().toString(36).substr(2, 9),
              jobId: job.id,
              candidateId: auth.user!.id,
              candidateName: data.name,
              candidateEmail: data.email,
              candidatePhone: data.phone,
              candidateAddress: data.address,
              linkedinUrl: data.linkedin,
              portfolioUrl: data.portfolio,
              resumeText: data.resumeText,
              status: 'PENDING',
              appliedAt: new Date().toISOString(),
            };
            setApplications(prev => [...prev, newApp]);
            setSelectedJob(null);
            showToast(`Analyzing your profile...`, 'info');

            let portfolioAnalysisResult = undefined;
            if (data.portfolio) {
              try {
                const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(data.portfolio)}`;
                const res = await fetch(proxyUrl);
                const json = await res.json();
                const text = json.contents.replace(/<[^>]*>?/gm, ' ').substring(0, 10000); // Strip HTML and limit text
                portfolioAnalysisResult = await analyzePortfolio(data.portfolio, text);
              } catch (e) {
                console.warn("Portfolio scan failed, continuing with resume analysis only.", e);
              }
            }

            const analysis = await analyzeResume(job.description, data.resumeText);

            // Intelligence Logic: Combined Profile Scoring
            const resumeScore = analysis.score;
            const portfolioScore = portfolioAnalysisResult?.score || 0;

            // Calculate a weighted profile score: 60% Resume, 40% Portfolio (if exists)
            const finalProfileScore = portfolioAnalysisResult
              ? Math.round((resumeScore * 0.6) + (portfolioScore * 0.4))
              : resumeScore;

            // Auto-Shortlisting Rule: Score >= 70 OR Resume specific match >= 75
            const isShortlisted = finalProfileScore >= 70 || resumeScore >= 75;

            const updates: Partial<Application> = {
              aiScore: resumeScore,
              aiFeedback: portfolioAnalysisResult
                ? `[Combined Profile Score: ${finalProfileScore}%] ${analysis.feedback}`
                : analysis.feedback,
              aiStrengths: analysis.strengths,
              aiImprovements: analysis.improvements,
              status: isShortlisted ? 'INTERVIEW_SCHEDULED' : 'REJECTED',
              interviewCode: isShortlisted ? Math.random().toString(36).substr(2, 6).toUpperCase() : undefined,
              interviewDate: isShortlisted ? new Date(Date.now() + 86400000).toISOString().split('T')[0] : undefined,
              interviewTime: isShortlisted ? '10:00 AM' : undefined,
              portfolioAnalysis: portfolioAnalysisResult,
              skillMetrics: analysis.skillMetrics,
              isSyncedToCalendar: isShortlisted && auth.user?.isCalendarConnected
            };

            setApplications(prev => prev.map(a => a.id === newApp.id ? { ...a, ...updates } : a));

            showToast(`Profile Analysis Complete! Score: ${finalProfileScore}%`, isShortlisted ? 'success' : 'info');

            const extra = isShortlisted
              ? `Shortlisted! Profile Power Score: ${finalProfileScore}%\nInterview Code: ${updates.interviewCode}\nDate: ${updates.interviewDate}`
              : `Application updated. Profile Score: ${finalProfileScore}%. We've decided not to move forward.`;

            if (isShortlisted && auth.user?.isCalendarConnected) {
              showToast("Interview synced to your Google Calendar!", "success");
            }

            await sendEmail(auth.user!.id, auth.user!.name, isShortlisted ? 'SHORTLISTED' : 'REJECTED', job.title, extra);
          }}
        />
      )}

      <Footer />
    </div>
  );
};

const HowItWorks = () => {
  const steps = [
    {
      step: "01",
      title: "Upload & Post",
      desc: "Candidates upload resumes, companies post job requirements",
    },
    {
      step: "02",
      title: "AI Screening",
      desc: "Intelligent matching and automated question generation",
    },
    {
      step: "03",
      title: "Smart Interview",
      desc: "Voice-enabled AI interviews with real-time analysis",
    },
    {
      step: "04",
      title: "Get Results",
      desc: "Comprehensive reports with percentile scoring",
    },
  ];

  return (
    <section className="relative py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
            How It <span className="text-indigo-600">Works</span>
          </h2>
          <p className="text-slate-500 font-medium max-w-lg text-center">
            Streamlined hiring process in four simple steps, powered by advanced recruitment artificial intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {steps.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative bg-white border border-slate-100 rounded-[2.5rem] p-8 text-center shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black mx-auto mb-6 group-hover:scale-110 transition-transform">
                {item.step}
              </div>
              <h3 className="text-slate-900 text-lg font-bold">
                {item.title}
              </h3>
              <p className="text-slate-500 text-sm mt-3 leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const testimonials = [
    {
      name: "Sarah Ahmed",
      role: "HR Manager",
      company: "TechNova",
      text: "HireAI completely transformed our hiring process. Screening that used to take weeks now takes minutes.",
    },
    {
      name: "Ali Raza",
      role: "Talent Lead",
      company: "NextGen Solutions",
      text: "The AI interview system is a game changer. The insights and scoring are incredibly accurate.",
    },
    {
      name: "Emily Johnson",
      role: "Recruitment Head",
      company: "CloudWorks",
      text: "We hired better candidates faster. The automation saved us countless hours.",
    },
  ];

  return (
    <section className="relative py-16 px-6 bg-slate-100/50 rounded-[4rem]">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col items-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4 tracking-tight">
            Trusted by <span className="text-indigo-600">Experts</span>
          </h2>
          <p className="text-slate-500 font-medium text-center italic">
            "The industry benchmark for AI-integrated recruitment."
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm transition-all duration-300"
            >
              <p className="text-slate-600 text-md leading-relaxed mb-8 font-medium italic">
                “{item.text}”
              </p>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-bold">
                  {item.name[0]}
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-sm">{item.name}</h4>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    {item.role} · {item.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CTA = ({ onStart }: { onStart: () => void }) => {
  return (
    <section className="relative bg-slate-900 py-20 px-6 rounded-[3rem] mt-16 shadow-2xl overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-violet-600/20 opacity-40"></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-2xl mx-auto"
      >
        <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
          Ready to Start?
        </h2>
        <p className="text-slate-400 mb-10 text-lg font-medium">
          Join the future of recruitment today.
        </p>

        <button
          onClick={onStart}
          className="bg-indigo-600 text-white px-12 py-5 rounded-2xl font-black text-lg shadow-xl shadow-indigo-900/40 hover:bg-indigo-700 transition-all duration-300 uppercase tracking-[0.2em]"
        >
          Get Started
        </button>
      </motion.div>
    </section>
  );
};

const AboutPage = () => {
  const flowSteps = [
    { title: "Resume / JD Upload", icon: FileText },
    { title: "AI Parsing", icon: Brain },
    { title: "Smart Matching", icon: Shuffle },
    { title: "Question Generator", icon: HelpCircle },
    { title: "Voice Interview", icon: Mic },
    { title: "Scoring Engine", icon: BarChart3 },
    { title: "Final Report", icon: CheckCircle },
  ];

  const timelineSteps = [
    { step: "01", title: "Smart Intake", desc: "Upload CVs or connect LinkedIn. Our AI extracts every nuance of professional experience." },
    { step: "02", title: "Cognitive Matching", desc: "Advanced LLMs score candidates against job deep-requirements, not just keywords." },
    { step: "03", title: "Automated Interviews", desc: "Dynamic, voice-enabled AI interviews that adjust difficulty in real-time." },
    { step: "04", title: "Enterprise Insights", desc: "Receive comprehensive talent health reports and hiring recommendations." }
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tight">The Future of <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Hiring</span></h2>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">We use state-of-the-art AI to eliminate bias, reduce hiring time by 90%, and identify true talent.</p>
      </section>

      {/* Timeline */}
      <section className="bg-slate-50 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <h3 className="text-3xl font-black text-slate-900 mb-16 text-center">How <span className="text-indigo-600">HireAI</span> Works</h3>
          <div className="relative border-l-2 border-indigo-100 ml-4 space-y-12">
            {timelineSteps.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative pl-12"
              >
                <span className="absolute -left-[21px] flex items-center justify-center w-10 h-10 rounded-2xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200">
                  {item.step}
                </span>
                <h4 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h4>
                <p className="text-slate-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Flow Visualization */}
      <section className="py-24 max-w-7xl mx-auto px-6 overflow-hidden">
        <h3 className="text-3xl font-black text-slate-900 mb-20 text-center">Engine <span className="text-indigo-600">Architecture</span></h3>

        {/* Desktop Flow */}
        <div className="hidden lg:flex items-center justify-between relative gap-4">
          {flowSteps.map((step, i) => {
            const Icon = step.icon;
            const isScoring = i === 5;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative z-10 flex-1 flex flex-col items-center"
              >
                <div className={`p-6 rounded-[2rem] border transition-all duration-500 text-center ${isScoring ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xl shadow-indigo-200' : 'bg-white border-slate-100 text-slate-600 shadow-sm'}`}>
                  <Icon className={`w-6 h-6 mx-auto mb-3 ${isScoring ? 'text-white' : 'text-indigo-600'}`} />
                  <p className="text-[10px] font-black uppercase tracking-widest">{step.title}</p>
                </div>
                {i !== flowSteps.length - 1 && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    className="absolute top-10 left-full w-full h-0.5 bg-indigo-100 origin-left -z-10"
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Flow (Vertical) */}
        <div className="flex lg:hidden flex-col items-center gap-8">
          {flowSteps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm w-full max-w-xs text-center">
                <Icon className="w-8 h-8 text-indigo-600 mx-auto mb-3" />
                <p className="font-bold text-slate-900">{step.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-24 bg-slate-100/50">
        <div className="max-w-7xl mx-auto px-6">
          <h3 className="text-3xl font-black text-slate-900 mb-16 text-center">Core <span className="text-indigo-600">Capabilities</span></h3>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              title="Bias-Free"
              description="Our LLMs are trained to strictly evaluate skills and professional merit, stripping away demographic indicators."
              points={["Blind Resume Processing", "Fairness Scoring", "Anti-Bias Filters"]}
              icon={Target}
            />
            <FeatureCard
              title="Behavioral"
              description="Analyze candidate responses beyond keywords. We assess confidence, tone, and logical consistency."
              points={["Sentiment Analysis", "STAR Method Scoring", "Tone Detection"]}
              icon={Brain}
            />
            <FeatureCard
              title="Scale"
              description="Handle thousands of applications in parallel without compromising on the depth of evaluation."
              points={["Instant Ranking", "Cluster Analysis", "Batch Processing"]}
              icon={TrendingUp}
            />
          </div>
        </div>
      </section>

      {/* CTA Wrap */}
      <div className="py-24 px-6 max-w-7xl mx-auto text-center">
        <button className="px-12 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl hover:bg-slate-800 transition shadow-2xl">Start Your Journey</button>
      </div>
    </div>
  );
};

const HomePage = ({ onExplore, onStart }: any) => (
  <div className="max-w-7xl mx-auto px-6 py-12">
    <div className="text-center mb-16">
      <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-white border border-slate-100 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 shadow-sm">
        <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
        AI-Powered Recruitment 2.0
      </div>
      <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-none tracking-tight">
        Next-Gen <br /> <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Recruitment</span>
      </h1>
      <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
        Automate your entire hiring funnel. From smart resume screening to AI-led video interviews with real-time scoring.
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button onClick={onExplore} className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black text-md shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all duration-300 text-center">Find Your Next Role</button>
        <button onClick={onStart} className="px-10 py-5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-md hover:bg-slate-50 transition-all duration-300">For Employers</button>
      </div>
    </div>

    <HowItWorks />
    <Testimonials />
    <CTA onStart={onStart} />
  </div>
);

const LoginPage = ({ onLogin, onSwitchToSignup }: any) => (
  <div className="max-w-md mx-auto py-20 px-6">
    <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100">
      <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center">Welcome Back</h2>
      <p className="text-slate-500 mb-8 text-center">Choose your portal to continue.</p>
      <div className="space-y-4">
        <button
          onClick={() => onLogin('CANDIDATE', 'candidate@demo.com')}
          className="w-full p-6 border-2 border-slate-100 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition flex items-center justify-between group text-left"
        >
          <div className="flex items-center gap-4 text-slate-700 font-bold">
            <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-indigo-100 transition">
              <UserIcon className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
            </div>
            <div>
              <p className="font-bold">Candidate Account</p>
              <p className="text-xs text-slate-400 font-normal mt-0.5">Quick access for testing</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition" />
        </button>
        <button
          onClick={() => onLogin('COMPANY', 'hr@technova.com')}
          className="w-full p-6 border-2 border-slate-100 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition flex items-center justify-between group text-left"
        >
          <div className="flex items-center gap-4 text-slate-700 font-bold">
            <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-indigo-100 transition">
              <Building2 className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
            </div>
            <div>
              <p className="font-bold">Business Enterprise</p>
              <p className="text-xs text-slate-400 font-normal mt-0.5">Recruiter dashboard demo</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition" />
        </button>
      </div>
      <div className="mt-8 text-center">
        <p className="text-slate-500 text-sm italic">New to HireAI?</p>
        <button
          onClick={onSwitchToSignup}
          className="mt-2 text-indigo-600 font-bold hover:underline"
        >
          Create an Account
        </button>
      </div>
    </div>
  </div>
);

const SignupPage = ({ onSignup, onSwitchToLogin }: any) => {
  const [role, setRole] = useState<UserRole>('CANDIDATE');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    companyName: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim() || (role === 'COMPANY' && !formData.companyName.trim())) {
      return alert("Please fill in all required fields to create your account.");
    }
    onSignup({
      ...formData,
      role
    });
  };

  return (
    <div className="max-w-xl mx-auto py-20 px-6">
      <div className="bg-white p-10 rounded-[40px] shadow-2xl border border-slate-100">
        <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Join HireAI</h2>
        <p className="text-slate-500 mb-8">Ready to revolutionize your {role === 'CANDIDATE' ? 'career' : 'hiring process'}?</p>

        <div className="flex gap-4 mb-8 bg-slate-50 p-2 rounded-2xl">
          <button
            onClick={() => setRole('CANDIDATE')}
            className={`flex-1 py-3 rounded-xl font-bold transition ${role === 'CANDIDATE' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
          >
            I'm a Candidate
          </button>
          <button
            onClick={() => setRole('COMPANY')}
            className={`flex-1 py-3 rounded-xl font-bold transition ${role === 'COMPANY' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
          >
            We're a Company
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
            <input
              type="email"
              placeholder="john@example.com"
              className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {role === 'COMPANY' && (
            <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Company Name</label>
              <input
                type="text"
                placeholder="TechCorp Inc."
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 uppercase tracking-widest"
          >
            Create {role === 'CANDIDATE' ? 'Candidate' : 'Company'} Account
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          <span className="text-slate-400">Already have an account?</span>
          <button
            onClick={onSwitchToLogin}
            className="ml-2 text-indigo-600 font-bold hover:underline"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

const JobsPage = ({ jobs, onApply }: any) => (
  <div className="max-w-7xl mx-auto px-6 py-12">
    <div className="mb-12">
      <h2 className="text-4xl font-bold text-slate-900 mb-2">Open Positions</h2>
      <p className="text-slate-500">Fast-track your application with our AI-driven process.</p>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {jobs.map((job: Job) => (
        <div key={job.id} className="bg-white p-8 rounded-3xl border border-slate-200 hover:shadow-2xl transition group flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition">
              <Building2 className="w-6 h-6" />
            </div>
            <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">{job.salary}</span>
          </div>
          <h3 className="text-xl font-bold mb-1 text-slate-900">{job.title}</h3>
          <p className="text-indigo-600 font-bold mb-4">{job.companyName}</p>
          <p className="text-slate-500 text-sm mb-6 line-clamp-3 leading-relaxed flex-grow">{job.description}</p>
          <button
            onClick={() => onApply(job)}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition"
          >
            Apply Now
          </button>
        </div>
      ))}
    </div>
  </div>
);

const ApplyModal = ({ job, user, onClose, onSubmit }: any) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    linkedin: '',
    portfolio: ''
  });

  const extractText = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const text = await page.getTextContent();
      fullText += text.items.map((item: any) => item.str).join(" ") + "\n";
    }
    return fullText;
  };

  const handleTrigger = async () => {
    if (!file) return alert("Please upload your resume first.");
    if (!formData.fullName || !formData.email || !formData.phone) {
      return alert("Please fill in all your contact details.");
    }
    if (typeof pdfjsLib === 'undefined') {
      return alert("PDF library is still loading or failed to load. Please refresh the page.");
    }
    setIsLoading(true);
    try {
      const text = await extractText(file);
      await onSubmit({
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        linkedin: formData.linkedin,
        portfolio: formData.portfolio,
        resumeText: text
      });
    } catch (err) {
      console.error("PDF Parsing Error:", err);
      alert("PDF parsing failed. This usually happens with scanned images or encrypted files. Please try a standard text-based PDF.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white w-full max-w-2xl rounded-[40px] p-10 relative shadow-2xl animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900"><X /></button>
        <h3 className="text-3xl font-bold mb-2">Apply for {job.title}</h3>
        <p className="text-slate-500 mb-8 leading-relaxed text-sm">Please finalize your contact details and upload your latest resume for AI screening.</p>

        <div className="grid md:grid-cols-2 gap-6 mb-8 text-left">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</label>
            <input
              type="text"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. John Smith"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
            <input
              type="email"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. john@example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone Number</label>
            <input
              type="tel"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. +1 234 567 890"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Home Address</label>
            <input
              type="text"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. New York, NY"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 flex items-center gap-1">
              LinkedIn Profile
            </label>
            <input
              type="url"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.linkedin}
              onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
              placeholder="linkedin.com/in/user"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 flex items-center gap-1">
              Portfolio Site
            </label>
            <input
              type="url"
              className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition text-sm"
              value={formData.portfolio}
              onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
              placeholder="portfolio.com"
            />
          </div>
        </div>

        <ResumeUploadZone
          onFileSelect={setFile}
          onTriggerAnalysis={handleTrigger}
          selectedFile={file}
          isLoading={isLoading}
          jobTitle={job.title}
        />
      </div>
    </div>
  );
};

const SimulatedCalendarAuth = ({ onClose, onConnect }: any) => {
  const [step, setStep] = useState(1);
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white w-full max-w-sm rounded-[40px] p-10 relative shadow-2xl text-center">
        {step === 1 ? (
          <>
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg viewBox="0 0 48 48" className="w-10 h-10"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /><path fill="none" d="M0 0h48v48H0z" /></svg>
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Sync with Google</h3>
            <p className="text-slate-500 text-sm mb-8">HireAI wants to access your Google Calendar to automatically schedule your interviews.</p>
            <button
              onClick={() => setStep(2)}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
            >
              Allow Access
            </button>
          </>
        ) : (
          <div className="py-10">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-6" />
            <p className="text-lg font-bold text-slate-800">Finalizing Connection...</p>
            {setTimeout(() => onConnect(), 1500) && null}
          </div>
        )}
      </div>
    </div>
  );
};

const CandidateDashboard = ({ user, applications, notifications, onEnterInterview, onToggleCalendar }: any) => {
  const [selectedAppResult, setSelectedAppResult] = useState<Application | null>(null);
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {showAuth && (
        <SimulatedCalendarAuth
          onClose={() => setShowAuth(false)}
          onConnect={() => {
            onToggleCalendar(true);
            setShowAuth(false);
          }}
        />
      )}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-700 p-12 rounded-[50px] text-white flex flex-col md:flex-row justify-between items-center gap-8 mb-12 shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-5xl font-black mb-2 tracking-tight">Welcome back, {user.name}</h2>
          <p className="text-white/70 text-lg font-medium">You have {applications.length} active application pathways.</p>
        </div>
        <button onClick={onEnterInterview} className="relative z-10 px-10 py-5 bg-white text-indigo-600 font-black rounded-3xl flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-2xl group">
          <Play className="w-6 h-6 fill-current group-hover:animate-pulse" /> Live Interview Portal
        </button>
      </div>

      <div className="grid lg:grid-cols-4 gap-8 mb-12">
        <div className="lg:col-span-1 bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl flex flex-col justify-between group">
          <div>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all ${user.isCalendarConnected ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500'}`}>
              <Calendar className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-black text-slate-900 mb-2">Google Calendar</h4>
            <p className="text-sm text-slate-500 leading-relaxed mb-6 font-medium">
              {user.isCalendarConnected
                ? "Your interview dates are automatically synced to your calendar."
                : "Sync your interviews with Google Calendar for automated reminders."}
            </p>
          </div>
          <button
            onClick={() => user.isCalendarConnected ? onToggleCalendar(false) : setShowAuth(true)}
            className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${user.isCalendarConnected ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}
          >
            {user.isCalendarConnected ? "Synced & Active" : "Connect Calendar"}
          </button>
        </div>

        <div className="lg:col-span-3 grid md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Average Match</p>
            <p className="text-4xl font-black text-indigo-600">88%</p>
          </div>
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Job Saves</p>
            <p className="text-4xl font-black text-slate-900">14</p>
          </div>
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Profile Views</p>
            <p className="text-4xl font-black text-indigo-600">342</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2"><Target className="w-6 h-6 text-indigo-600" /> Active Journeys</h3>
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400">
                No applications yet. Go to the jobs page to start!
              </div>
            ) : (
              applications.map((app: Application) => (
                <div key={app.id} className="bg-white p-6 rounded-3xl border border-slate-200 flex justify-between items-center hover:border-indigo-200 transition">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-2xl text-indigo-600"><Briefcase className="w-6 h-6" /></div>
                    <div>
                      <h4 className="font-bold text-slate-800">Application #{app.id}</h4>
                      <p className="text-sm text-slate-500">{new Date(app.appliedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {app.status === 'COMPLETED' && (
                      <button
                        onClick={() => setSelectedAppResult(app)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                        title="View Feedback"
                      >
                        <Award className="w-5 h-5" />
                      </button>
                    )}
                    {app.isSyncedToCalendar && (
                      <div className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100 animate-pulse">
                        <Calendar className="w-3 h-3" /> Synced
                      </div>
                    )}
                    <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest
                      ${app.status === 'PENDING' ? 'bg-amber-100 text-amber-600' :
                        app.status === 'INTERVIEW_SCHEDULED' ? 'bg-indigo-100 text-indigo-600' :
                          app.status === 'REJECTED' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}
                    `}>
                      {app.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-2"><Inbox className="w-6 h-6 text-indigo-600" /> Notifications</h3>
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            {notifications.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">Inbox is empty.</div>
            ) : (
              notifications.map((n: Notification) => (
                <div key={n.id} className="p-4 border-b last:border-0 hover:bg-slate-50 transition cursor-pointer">
                  <p className="text-[10px] font-bold text-indigo-600 uppercase mb-1">{new Date(n.sentAt).toLocaleDateString()}</p>
                  <h5 className="font-bold text-slate-800 line-clamp-1">{n.subject}</h5>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-1">{n.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {selectedAppResult && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedAppResult(null)}></div>
          <div className="bg-white w-full max-w-2xl rounded-[40px] p-10 relative shadow-2xl animate-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setSelectedAppResult(null)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900"><X /></button>
            <div className="flex items-center gap-4 mb-8">
              <div className="p-4 bg-indigo-100 rounded-3xl text-indigo-600"><Award className="w-8 h-8" /></div>
              <div>
                <h3 className="text-2xl font-bold">Interview Results</h3>
                <p className="text-slate-500">Completed Session #{selectedAppResult.id}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-indigo-50 p-6 rounded-3xl text-center">
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Performance Score</p>
                <p className="text-4xl font-black text-indigo-600">{selectedAppResult.interviewResult?.score}%</p>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                <p className="text-xl font-bold text-slate-700">Evaluated</p>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="font-bold mb-3 flex items-center gap-2"><ThumbsUp className="w-4 h-4 text-indigo-600" /> AI Insights</h4>
              <div className="p-6 bg-slate-50 rounded-3xl text-slate-600 text-sm leading-relaxed italic">
                "{selectedAppResult.interviewResult?.summary}"
              </div>
            </div>

            <button
              onClick={() => setSelectedAppResult(null)}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const PostJobModal = ({ onClose, onSubmit }: { onClose: () => void, onSubmit: (job: Omit<Job, 'id' | 'companyId' | 'companyName' | 'postedAt'>) => void }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    requirements: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      requirements: formData.requirements.split(',').map(r => r.trim()).filter(r => r)
    });
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={onClose}></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] pointer-events-auto"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Post New Role</h3>
            <p className="text-slate-500 text-sm font-medium">Find your next star employee</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Job Title</label>
              <input
                required
                type="text"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
                placeholder="e.g. Senior Product Designer"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Location</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
                  placeholder="e.g. Remote / New York, NY"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Salary Range</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
                  placeholder="e.g. $120k - $150k"
                  value={formData.salary}
                  onChange={e => setFormData({ ...formData, salary: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Description</label>
              <textarea
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition h-32 resize-none"
                placeholder="Describe the role responsibilities and team culture..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Requirements</label>
              <p className="text-[10px] text-slate-400 mb-2">Separate skills with commas (e.g. React, Node.js, TypeScript)</p>
              <input
                required
                type="text"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:border-indigo-500 focus:bg-white transition"
                placeholder="Required skills..."
                value={formData.requirements}
                onChange={e => setFormData({ ...formData, requirements: e.target.value })}
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all"
              >
                Post Job Now
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

const CompanyDashboard = ({ user, jobs, applications, onUpdateApplication, onSendEmail, onAddJob }: any) => {
  const [selectedReview, setSelectedReview] = useState<Application | null>(null);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [isPostJobOpen, setIsPostJobOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [input, setInput] = useState("");

  const handlePoolQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setChatMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const response = await getPoolIntelligence(input, applications);
    setChatMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsTyping(false);
  };

  const stats = useMemo(() => {
    const aiScores = applications.filter((a: any) => a.aiScore).map((a: any) => a.aiScore);
    const avg = aiScores.length ? Math.round(aiScores.reduce((a: any, b: any) => a + b, 0) / aiScores.length) : 0;
    return {
      total: applications.length,
      avgScore: avg,
      perJob: jobs.map((j: any) => ({ name: j.title.substring(0, 10), apps: applications.filter((a: any) => a.jobId === j.id).length }))
    };
  }, [jobs, applications]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">{user.companyName}</h2>
          <p className="text-slate-500 mt-2 font-medium">Hiring Intelligence Dashboard</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setIsAIChatOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition shadow-lg shadow-slate-100 border border-slate-800"
          >
            <MessageCircle className="w-5 h-5 text-indigo-400" /> Ask AI Pool
          </button>
          <button
            onClick={() => setIsPostJobOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
          >
            <Plus className="w-5 h-5" /> Post New Role
          </button>
        </div>
      </div>

      {isAIChatOpen && (
        <div className="fixed inset-0 z-[150] flex items-end justify-end p-8 pointer-events-none">
          <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] pointer-events-auto" onClick={() => setIsAIChatOpen(false)}></div>
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="bg-white w-full max-w-lg h-[600px] rounded-[40px] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.3)] border border-slate-100 flex flex-col relative pointer-events-auto overflow-hidden"
          >
            <div className="p-8 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="font-bold">Pool Intelligence</h4>
                  <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest">Active AI Consultant</p>
                </div>
              </div>
              <button onClick={() => setIsAIChatOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition"><X /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/50">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center px-8">
                  <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-xl mb-6">
                    <Sparkles className="w-8 h-8 text-indigo-500" />
                  </div>
                  <h5 className="font-bold text-slate-800 mb-2">How can I help you analyze your pool?</h5>
                  <p className="text-sm text-slate-500 leading-relaxed italic">
                    "Who are my top 3 candidates by performance?" <br />
                    "Compare candidate names for the React role."
                  </p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm leading-relaxed ${msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-100 text-slate-700 shadow-sm rounded-tl-none font-medium'
                    }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-100 p-4 rounded-[2rem] rounded-tl-none flex gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handlePoolQuery} className="p-8 bg-white border-t border-slate-100 flex gap-4">
              <input
                type="text"
                placeholder="Ask about your candidates..."
                className="flex-1 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:border-indigo-600 outline-none transition"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button
                type="submit"
                className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
              >
                <Send className="w-6 h-6" />
              </button>
            </form>
          </motion.div>
        </div>
      )}

      <div className="grid md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Active Pipeline</p>
          <div className="flex items-end gap-2">
            <p className="text-5xl font-black text-slate-900">{stats.total}</p>
            <span className="text-emerald-500 font-bold text-xs mb-2 flex items-center gap-0.5"><Plus className="w-3 h-3" /> 12%</span>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Talent QA Index</p>
          <p className="text-5xl font-black text-indigo-600">{stats.avgScore}%</p>
        </div>
        <div className="md:col-span-2 bg-slate-900 p-8 rounded-[40px] shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] -mr-32 -mt-32 rounded-full" />
          <div className="relative z-10 flex items-center justify-between gap-8 h-full">
            <div className="flex-1">
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3">Hiring Distribution</p>
              <ResponsiveContainer width="100%" height={80}>
                <BarChart data={stats.perJob}>
                  <Bar dataKey="apps" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-right">
              <p className="text-white text-2xl font-black tracking-tighter">AI Driven</p>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Optimization Active</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <Award className="w-6 h-6 text-amber-500" />
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Top Talent Leaderboard</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {applications
            .sort((a, b) => (b.aiScore + (b.portfolioAnalysis?.score || 0)) - (a.aiScore + (a.portfolioAnalysis?.score || 0)))
            .slice(0, 3)
            .map((app, i) => (
              <div key={app.id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-lg relative overflow-hidden flex items-center gap-4 group hover:border-amber-400 transition-colors">
                <div className={`absolute top-0 left-0 w-1 h-full ${i === 0 ? 'bg-amber-400' : i === 1 ? 'bg-slate-300' : 'bg-orange-400'}`} />
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-xl text-slate-400 group-hover:scale-110 transition-transform">
                  {i + 1}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{app.candidateName}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">Elite Match</span>
                    <span className="text-[10px] font-black text-slate-400">{app.aiScore}% Score</span>
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      <h3 className="text-2xl font-bold mb-6">Talent Pipeline</h3>
      <div className="space-y-4">
        {applications.length === 0 ? (
          <div className="p-20 text-center bg-white border border-slate-200 rounded-[40px] text-slate-400">
            Pipeline is currently empty.
          </div>
        ) : (
          applications.map((app: Application) => (
            <div key={app.id} className="bg-white p-6 md:p-8 rounded-[40px] border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group hover:border-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 transition-all duration-500 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[40px] -mr-16 -mt-16 group-hover:bg-indigo-500/10 transition-colors" />
              <div className="flex items-center gap-6 relative z-10">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-slate-50 to-slate-100 rounded-3xl flex items-center justify-center font-black text-3xl text-slate-300 group-hover:text-indigo-400 group-hover:from-indigo-50 group-hover:to-white transition-all duration-300">
                    {app.candidateName.charAt(0)}
                  </div>
                  {app.aiScore >= 80 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                      <Award className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-900 tracking-tight">{app.candidateName}</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-widest group-hover:bg-white transition-colors">
                      <Clock className="w-3 h-3 text-slate-400" /> {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                    {app.portfolioAnalysis && (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                        <FileText className="w-3 h-3" /> Portfolio Analyzed
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-12 relative z-10 w-full md:w-auto">
                <div className="flex gap-8">
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-bold">Profile</p>
                    <div className="flex items-baseline gap-1">
                      <p className="font-black text-indigo-600 text-3xl">{app.aiScore}</p>
                      <span className="text-xs text-slate-300 font-bold">%</span>
                    </div>
                  </div>

                  {app.interviewResult && (
                    <div className="text-center border-l border-slate-100 pl-8">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2 font-bold">Interview</p>
                      <div className="flex items-baseline gap-1">
                        <p className="font-black text-emerald-600 text-3xl">{app.interviewResult.score}</p>
                        <span className="text-xs text-slate-300 font-bold">%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  {app.interviewResult ? (
                    <button
                      onClick={() => setSelectedReview(app)}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-100"
                    >
                      Review
                    </button>
                  ) : (
                    <button className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-indigo-600 transition-all opacity-40 cursor-not-allowed">
                      Pending
                    </button>
                  )}
                  <button
                    onClick={() => onUpdateApplication(app.id, { status: 'REJECTED' })}
                    className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                  >
                    <XCircle className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedReview && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setSelectedReview(null)}></div>
          <div className="bg-white w-full max-w-5xl rounded-[40px] overflow-hidden relative shadow-2xl animate-in zoom-in duration-300 flex flex-col lg:flex-row h-[80vh]">
            <button onClick={() => setSelectedReview(null)} className="absolute top-6 right-6 z-10 p-2 bg-white/20 backdrop-blur-xl text-white rounded-full hover:bg-white/40 transition"><X /></button>

            <div className="lg:w-2/3 bg-black flex items-center justify-center relative">
              <video
                src={selectedReview.interviewResult?.recordingUrl}
                controls
                className="w-full h-full object-contain"
                autoPlay
              />
              <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 bg-rose-500/80 backdrop-blur-md rounded-full text-white text-[10px] font-bold uppercase tracking-widest">
                <Video className="w-3 h-3" /> Recorded Session
              </div>
            </div>

            <div className="lg:w-1/3 p-10 overflow-y-auto bg-slate-50">
              <h3 className="text-2xl font-black mb-1">{selectedReview.candidateName}</h3>
              <p className="text-slate-500 text-sm mb-8 font-medium italic border-b border-slate-200 pb-4">Session Analysis Report</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-indigo-600 p-6 rounded-3xl text-white">
                  <p className="text-[10px] font-bold opacity-70 uppercase mb-1">AI Final Score</p>
                  <p className="text-4xl font-black tracking-tight">{selectedReview.interviewResult?.score}%</p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Resume Match</p>
                  <p className="text-2xl font-black text-slate-700 tracking-tight">{selectedReview.aiScore}%</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <MessageCircle className="w-4 h-4 text-indigo-600" /> Behavioral Insight
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed italic bg-white p-4 rounded-2xl border border-slate-100">
                    "{selectedReview.interviewResult?.summary}"
                  </p>
                </div>

                {selectedReview.skillMetrics && (
                  <div className="bg-white p-4 rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-4">Competency Radar</p>
                    <div className="h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={selectedReview.skillMetrics}>
                          <PolarGrid stroke="#f1f5f9" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 800 }} />
                          <Radar
                            name="Candidate"
                            dataKey="A"
                            stroke="#4f46e5"
                            fill="#6366f1"
                            fillOpacity={0.6}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                <div className="bg-white p-6 rounded-3xl border border-slate-100 space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-[10px] font-bold uppercase tracking-widest">
                    <div>
                      <span className="text-slate-400 block mb-1">Phone</span>
                      <span className="text-slate-700">{selectedReview.candidatePhone}</span>
                    </div>
                    {selectedReview.candidateAddress && (
                      <div>
                        <span className="text-slate-400 block mb-1">Location</span>
                        <span className="text-slate-700">{selectedReview.candidateAddress}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-2 flex gap-3">
                    {selectedReview.linkedinUrl && (
                      <a href={selectedReview.linkedinUrl.startsWith('http') ? selectedReview.linkedinUrl : `https://${selectedReview.linkedinUrl}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-center text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition flex items-center justify-center gap-2">
                        <ExternalLink className="w-3 h-3" /> LinkedIn
                      </a>
                    )}
                    {selectedReview.portfolioUrl && (
                      <a href={selectedReview.portfolioUrl.startsWith('http') ? selectedReview.portfolioUrl : `https://${selectedReview.portfolioUrl}`} target="_blank" rel="noopener noreferrer" className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl text-center text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition flex items-center justify-center gap-2">
                        <ExternalLink className="w-3 h-3" /> Portfolio
                      </a>
                    )}
                  </div>
                </div>

                {selectedReview.portfolioAnalysis && (
                  <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[32px] text-white space-y-6 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-white/20 transition-all duration-700"></div>
                    <div className="flex justify-between items-start relative">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] opacity-70 mb-1">AI Portfolio Scan</h4>
                        <p className="text-2xl font-black">Quality Index</p>
                      </div>
                      <div className="text-4xl font-black bg-white/20 px-4 py-2 rounded-2xl backdrop-blur-md">
                        {selectedReview.portfolioAnalysis.score}%
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed opacity-90 italic">"{selectedReview.portfolioAnalysis.feedback}"</p>

                    <div className="space-y-4 pt-2 border-t border-white/10">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-3">Key Projects Found</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedReview.portfolioAnalysis.keyProjects.map((p, i) => (
                            <span key={i} className="px-3 py-1 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-[10px] font-bold transition cursor-default">{p}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-3">Detected Tech Stack</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedReview.portfolioAnalysis.stack.map((s, i) => (
                            <span key={i} className="px-3 py-1 bg-emerald-400/20 text-emerald-300 border border-emerald-400/20 rounded-lg text-[10px] font-bold">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <CheckCircle className="w-4 h-4 text-emerald-600" /> Key Strengths
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedReview.aiStrengths?.map((s, i) => (
                      <span key={i} className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-100">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-12 space-y-3">
                <button className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-100">Move to Next Stage</button>
                <button className="w-full py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl font-bold hover:bg-rose-50 hover:text-rose-500 transition">Discontinue Application</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isPostJobOpen && (
        <PostJobModal
          onClose={() => setIsPostJobOpen(false)}
          onSubmit={(data) => {
            onAddJob(data);
            setIsPostJobOpen(false);
          }}
        />
      )}
    </div>
  );
};

const InterviewPortal = ({ candidate, applications, jobs, onComplete }: any) => {
  const [step, setStep] = useState<'start' | 'chat'>('start');
  const [code, setCode] = useState('');
  const [chatLog, setChatLog] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const [activeAppId, setActiveAppId] = useState<string | null>(null);

  const chatRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const requestPermissionsAndStart = async () => {
    const app = applications.find((a: any) => a.interviewCode === code.toUpperCase());
    if (!app) return alert("Invalid Access Code. Please check your invitation email.");

    try {
      setLoading(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true
      });
      setStream(mediaStream);
      setActiveAppId(app.id);

      const supportedMimeTypes = [
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];

      const mimeType = supportedMimeTypes.find(type => MediaRecorder.isTypeSupported(type));

      const mediaRecorder = new MediaRecorder(mediaStream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);

      setStep('chat');
      const job = jobs.find((j: any) => j.id === app.jobId);
      const chat = await startAIInterview(job.title, job.description || "Exciting role at HireAI", candidate.name);
      chatRef.current = chat;
      const firstMsg = await chat.sendMessage({ message: "Candidate is connected and recording session has started." });
      setChatLog([{ role: 'ai', text: firstMsg.text }]);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("Connection Error: Please ensure your camera/mic permissions are granted and you have a stable internet connection.");
    }
  };

  const finalizeSession = async () => {
    if (!activeAppId) return;
    setLoading(true);

    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }

    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    // Small delay to ensure all chunks are collected
    setTimeout(async () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const recordingUrl = URL.createObjectURL(blob);

      const transcript = chatLog.map((l: any) => `${l.role}: ${l.text}`).join("\n");
      const result = await scoreInterview(transcript);

      onComplete({
        ...result,
        recordingUrl
      }, activeAppId);
    }, 500);
  };

  useEffect(() => {
    if (step === 'chat' && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [step, stream]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 min-h-[80vh] flex items-center justify-center">
      {step === 'start' ? (
        <div className="max-w-xl w-full bg-white p-12 rounded-[50px] shadow-2xl text-center border border-slate-100">
          <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Video className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-black mb-4 text-slate-900 tracking-tight">AI Interview Portal</h2>
          <p className="text-slate-500 mb-10 leading-relaxed font-medium">This session is monitored by HireAI. Your video and audio will be recorded and analyzed for evaluation.</p>
          <div className="relative mb-6">
            <input
              type="text"
              placeholder="ENTER UNIQUE CODE"
              className="w-full px-8 py-5 text-center text-3xl font-mono border-2 border-slate-100 rounded-3xl uppercase focus:border-indigo-600 outline-none transition bg-slate-50/50"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={loading}
            />
            {loading && <div className="absolute inset-y-0 right-6 flex items-center"><Loader2 className="w-6 h-6 animate-spin text-indigo-600" /></div>}
          </div>
          <button
            onClick={requestPermissionsAndStart}
            disabled={!code || loading}
            className="w-full py-5 bg-indigo-600 text-white font-black rounded-3xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
          >
            Launch Virtual Room
          </button>
          <div className="mt-8 flex items-center justify-center gap-6 opacity-30">
            <div className="flex items-center gap-1"><Mic className="w-4 h-4" /> <span className="text-[10px] font-bold">MIC READY</span></div>
            <div className="flex items-center gap-1"><Camera className="w-4 h-4" /> <span className="text-[10px] font-bold">CAM READY</span></div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 w-full">
          <div className="lg:col-span-8 bg-slate-900 rounded-[48px] h-[750px] flex flex-col overflow-hidden shadow-2xl border border-white/5 relative">
            <div className="p-6 bg-slate-800/50 backdrop-blur-xl text-white flex justify-between items-center border-b border-white/5">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-2 rounded-xl"><Briefcase className="w-4 h-4" /></div>
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-300">HireAI Interview System</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse shadow-[0_0_8px_#f43f5e]"></div>
                    <span className="text-[10px] font-bold text-white uppercase tracking-widest opacity-80">Encryption: Active</span>
                  </div>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase px-3 py-1 bg-black/40 rounded-full border border-white/5">ID: {applications[0]?.interviewCode}</div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gradient-to-b from-slate-900 to-black scrollbar-hide">
              {chatLog.map((m: any, i: any) => (
                <div key={i} className={`flex ${m.role === 'ai' ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-4 duration-500`}>
                  <div className={`max-w-[75%] p-6 rounded-[32px] text-sm leading-relaxed shadow-2xl ${m.role === 'ai' ? 'bg-indigo-600 text-white rounded-bl-none' : 'bg-slate-800/80 backdrop-blur-md text-slate-100 rounded-br-none border border-white/5'}`}>
                    {m.text.replace("THANK_YOU_INTERVIEW_COMPLETE", "")}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800/40 backdrop-blur-xl px-6 py-4 rounded-3xl border border-white/5">
                    <div className="flex gap-1.5 items-center">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-900 border-t border-white/5 flex gap-4">
              <input
                className="flex-1 bg-slate-800/50 text-white px-8 py-5 rounded-[24px] outline-none focus:ring-2 focus:ring-indigo-500 transition disabled:opacity-50 border border-white/5 placeholder:text-slate-500 text-sm"
                placeholder={loading ? "Interviewer is evaluating..." : "Express your answer..."}
                disabled={loading}
                autoFocus
                onKeyPress={async (e) => {
                  if (e.key === 'Enter' && !loading) {
                    const txt = (e.target as HTMLInputElement).value;
                    if (!txt.trim()) return;
                    (e.target as HTMLInputElement).value = '';
                    setChatLog([...chatLog, { role: 'user', text: txt }]);
                    setLoading(true);
                    const res = await chatRef.current.sendMessage({ message: txt });
                    setChatLog((prev: any) => [...prev, { role: 'ai', text: res.text }]);
                    setLoading(false);
                    if (res.text.includes("THANK_YOU_INTERVIEW_COMPLETE")) {
                      setTimeout(finalizeSession, 2000);
                    }
                  }
                }}
              />
              <button
                className="bg-indigo-600 text-white p-5 rounded-[24px] hover:bg-indigo-700 transition shadow-xl shadow-indigo-900/40 active:scale-95 disabled:opacity-50"
                disabled={loading}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="relative aspect-video lg:aspect-auto lg:h-[350px] bg-black rounded-[40px] overflow-hidden shadow-2xl border border-white/10 ring-4 ring-indigo-600/20 group">
              <video
                ref={videoRef}
                autoPlay
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <div className="absolute top-6 right-6 flex gap-2">
                <div className="bg-black/40 backdrop-blur-xl p-3 rounded-2xl border border-white/10 shadow-xl">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <div className="bg-indigo-600/80 backdrop-blur-xl p-3 rounded-2xl border border-white/10 shadow-xl">
                  <Mic className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="absolute bottom-6 left-6 flex items-center gap-2.5 px-4 py-2 bg-rose-600/80 backdrop-blur-xl rounded-full border border-white/10 shadow-2xl">
                <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Capture</span>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50"></div>
              <h4 className="font-black text-slate-800 mb-6 flex items-center gap-3 tracking-tight">
                <Award className="w-6 h-6 text-indigo-600" /> Professional Tips
              </h4>
              <ul className="space-y-4 text-xs text-slate-500 font-medium leading-relaxed">
                <li className="flex gap-4">
                  <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
                  Maintain steady eye contact with the camera for high engagement scores.
                </li>
                <li className="flex gap-4">
                  <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
                  Elaborate on technical concepts using specific architectural examples.
                </li>
                <li className="flex gap-4">
                  <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-1.5 shrink-0"></div>
                  The AI interviewer tracks sentiment and technical depth in real-time.
                </li>
              </ul>
            </div>

            <button
              onClick={finalizeSession}
              disabled={loading}
              className="w-full py-5 bg-slate-100 text-slate-500 rounded-[32px] font-bold text-xs hover:bg-rose-50 hover:text-rose-600 transition border border-transparent hover:border-rose-100 flex items-center justify-center gap-2 uppercase tracking-widest disabled:opacity-50"
            >
              Terminate Session Early
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
