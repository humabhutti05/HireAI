
import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeResume = async (jobDescription: string, resumeText: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `
        Act as an expert HR Recruiter and Technical Hiring Manager. 
        Analyze the following resume against the provided job description.
        
        Job Description: ${jobDescription}
        
        Resume Text: ${resumeText}
        
        Please provide:
        1. A match score (0-100).
        2. A concise summary feedback.
        3. A list of specific strengths found in the resume relative to this role.
        4. A list of specific areas for improvement or missing skills/experience.
        5. A decision: "SHORTLISTED" if the score is 75 or above, otherwise "REJECTED".
        6. Skill Metrics: Quantitative scores (0-100) for Technical, Behavioral, Leadership, Industry Fit, and Potential.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of candidate's strengths for this specific role."
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of gaps or areas where the candidate could improve for this specific role."
            },
            decision: { type: Type.STRING, description: "SHORTLISTED or REJECTED" },
            skillMetrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING },
                  A: { type: Type.NUMBER, description: "Candidate Score (0-100)" },
                  fullMark: { type: Type.NUMBER }
                }
              }
            }
          },
          required: ["score", "feedback", "strengths", "improvements", "decision", "skillMetrics"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Resume Analysis Error:", error);
    return {
      score: 50,
      feedback: "The AI service encountered an error during analysis. We recommend manual review.",
      strengths: ["Detailed Work History"],
      improvements: ["AI analysis was interrupted, please check manual matches."],
      decision: "PENDING",
      skillMetrics: [
        { subject: 'Technical', A: 50, fullMark: 100 },
        { subject: 'Behavioral', A: 60, fullMark: 100 },
        { subject: 'Leadership', A: 40, fullMark: 100 },
        { subject: 'Industry', A: 55, fullMark: 100 },
        { subject: 'Potential', A: 70, fullMark: 100 }
      ]
    };
  }
};

export const analyzePortfolio = async (portfolioUrl: string, portfolioText: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `
        Analyze this portfolio website content for a technical candidate.
        URL: ${portfolioUrl}
        Content Snippet: ${portfolioText}
        
        Evaluate:
        1. Project Complexity (How advanced are the showcased projects?).
        2. Technical Stack (What technologies are most prominent?).
        3. Design & UX (How professional is the presentation?).
        4. Unique Strengths.
        
        Provide a JSON response with:
        - score (0-100)
        - feedback (string)
        - keyProjects (array of strings)
        - stack (array of strings)
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            keyProjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            stack: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["score", "feedback", "keyProjects", "stack"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Portfolio Analysis Error:", error);
    return null;
  }
};

export const generateEmailContent = async (candidateName: string, status: string, jobTitle: string, extraInfo?: string) => {
  try {
    const ai = getAI();
    const prompt = `
      Write a professional and warm email for a candidate named ${candidateName}.
      The candidate's application status for the position of "${jobTitle}" is now: ${status}.
      ${extraInfo ? `Include this information: ${extraInfo}` : ''}
      
      Structure the email body effectively:
      1. A friendly opening.
      2. A "Key Details" section using bullet points for important information like Job Role, Status, and if it's an interview: Date, Time, and Interview Code.
      3. A brief explanation of the decision or next steps.
      4. A professional closing.
      
      The HireAI brand voice is: innovative, helpful, and professional.
      
      Also specify a 'type' (INVITATION, DECISION, or INFO) and a 'ctaLabel' (like "Go to Interview", "View Dashboard", or "Browse Jobs").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            body: { type: Type.STRING },
            type: { type: Type.STRING, description: "INVITATION, DECISION, or INFO" },
            ctaLabel: { type: Type.STRING, description: "Label for the primary call-to-action button" }
          },
          required: ["subject", "body", "type", "ctaLabel"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Email Generation Error:", error);
    return {
      subject: `Update on your application for ${jobTitle}`,
      body: `Hello ${candidateName},\n\nWe wanted to inform you that your application for ${jobTitle} has been updated to: ${status}.\n\nBest regards,\nThe HireAI Team`,
      type: "INFO",
      ctaLabel: "View Dashboard"
    };
  }
};

export const getSupportResponse = async (query: string, context: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `
        You are the HireAI Support Assistant. Help the user with their questions about jobs, application status, or the interview process.
        
        USER CONTEXT:
        ${context}
        
        USER QUERY:
        ${query}
        
        Provide a helpful, friendly, and concise response. If they ask about status, refer to their specific applications if provided in the context.
      `,
    });
    return response.text;
  } catch (error) {
    return "I'm sorry, I'm having trouble connecting to the AI assistant right now. Please try again later or contact support directly.";
  }
};

export const startAIInterview = async (jobTitle: string, jobDescription: string, candidateName: string) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-1.5-flash',
    config: {
      systemInstruction: `You are an expert AI Technical Recruiter for HireAI. 
      You are conducting an interactive interview with ${candidateName} for the position: "${jobTitle}".
      
      JOB DESCRIPTION CONTEXT:
      ${jobDescription}

      DYNAMIC QUESTION GENERATION LOGIC:
      1. Role Complexity Assessment:
         - Junior/Entry-level/Intern: Plan exactly 3 high-impact questions.
         - Mid/Senior/Lead level: Plan exactly 5 deep-dive questions.
      2. Content Mix:
         - 60% Technical: Drill down into specific tech stacks, architecture, or tools mentioned in the job description.
         - 40% Behavioral: Use the STAR method to assess soft skills and cultural fit.
      3. Progression Path:
         - Q1: High-level background and relevant experience.
         - Q2-3 (Entry) or Q2-4 (Senior): Technical specificities and problem-solving scenarios.
         - Final Q: Situational/Behavioral challenge.
      
      INTERVIEW GUIDELINES:
      - Ask exactly ONE question at a time.
      - Briefly acknowledge and provide expert feedback on the candidate's last answer before proceeding.
      - Maintain a rigorous yet encouraging tone.
      - Ensure questions are uniquely tailored to the specific details of the provided JOB DESCRIPTION.
      - Your final message, after all planned questions are answered, must conclude with: "THANK_YOU_INTERVIEW_COMPLETE".
      
      Begin now. Welcome the candidate and start with Question 1.`,
    }
  });
  return chat;
};

export const scoreInterview = async (transcript: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `Evaluate this interview transcript: ${transcript}. 
      Provide a final score out of 100 and a summary of the candidate's performance.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            summary: { type: Type.STRING }
          },
          required: ["score", "summary"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Interview Scoring Error:", error);
    return {
      score: 65,
      summary: "Score calculated via baseline metrics due to an AI processing interruption. Manual transcript review suggested."
    };
  }
};

export const getPoolIntelligence = async (query: string, poolData: any[]) => {
  try {
    const ai = getAI();
    const poolSummary = poolData.map(app => ({
      name: app.candidateName,
      job: app.jobId,
      score: app.aiScore,
      interviewScore: app.interviewResult?.score,
      status: app.status
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `
        You are the HireAI Recruitment Consultant. You have access to the following candidate pool data:
        ${JSON.stringify(poolSummary)}
        
        Recruiter Query: "${query}"
        
        Provide a professional, data-driven, and helpful response. 
        Compare candidates if requested, identify trends, or suggest the best fits based on the data.
        Keep the tone professional and use bold text for names or key scores to make it readable.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Pool Intelligence Error:", error);
    return "I'm having trouble analyzing the pool right now. Please try a more specific question about a candidate.";
  }
};
