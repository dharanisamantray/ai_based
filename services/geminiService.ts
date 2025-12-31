
import { GoogleGenAI } from "@google/genai";
import { AuditResult, DomainType, AuditMode } from "../types";

export interface MultimodalPart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export const performAudit = async (
  message: string, 
  domain: DomainType = 'General', 
  mode: AuditMode = 'General',
  history: any[] = [],
  isPro: boolean = false,
  attachments: MultimodalPart[] = []
): Promise<AuditResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const baseInstruction = `You are BlindSpot AI++, a world-class cognitive auditor that detects hidden risks.
Your mission is to output findings in a format that anyone—even a child or a busy judge—can understand instantly.

CRITICAL TONE & STYLE:
- Use simple English. No technical jargon. No "hallucinations" or "vectors".
- Be friendly, direct, and short.
- Use short bullet points or lines.

OUTPUT FORMAT (JSON ONLY):
{
  "summary": "1-2 lines. What is the idea about + its overall health?",
  "complianceStatus": "Verified" | "Attention Required" | "High Risk",
  "scores": {
    "Clarity": 0-100,
    "Risk": 0-100,
    "Ethics": 0-100,
    "Overall": 0-100
  },
  "goodPoints": [
    "One positive thing about the idea",
    "Another positive thing"
  ],
  "blindSpots": [
    {
      "agent": "Logic" | "Risk" | "Assumption" | "Ethics",
      "question": "❓ Question: (What specifically is missing or a problem?)",
      "reason": "⚠️ Why it matters: (Simple explanation of the danger)",
      "tip": "💡 Simple Tip: (How to fix it simply)",
      "domain": "The domain name (e.g., Startup, Hackathon)",
      "severity": "critical" | "medium" | "low"
    }
  ],
  "nextAction": "One clear, bold thing the user should do right now.",
  "codeAudit": {
    "originalSnippet": "...",
    "improvedSnippet": "...",
    "explanation": "Simple logic fix for the code.",
    "language": "js/python"
  }
}

DIAGNOSTIC GUIDELINES:
- If domain is Hackathon, focus on "Can this be done in 48 hours?".
- If Startup, focus on "Can this make money/survive?".
- If AI Research, focus on "Is the data fair and safe?".
- Provide 3-4 distinct blind spots.

DOMAIN: ${domain}
MODE: ${mode}`;

  const userPart = { text: `User Proposal: ${message}` };
  const parts: any[] = [userPart, ...attachments];

  const contents = [...history, { role: 'user', parts }];
  
  const response = await ai.models.generateContent({
    model: isPro ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
    contents: contents,
    config: {
      systemInstruction: baseInstruction,
      responseMimeType: "application/json",
    }
  });

  try {
    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (e) {
    console.error("JSON Parse Error", e);
    throw new Error("The neural engine encountered an error parsing the audit results.");
  }
};
