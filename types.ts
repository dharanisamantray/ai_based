
export interface AuditFinding {
  problem: string;
  tip: string;
  severity: 'critical' | 'medium' | 'low';
  details?: string;
}

export interface AgentFinding {
  agent: string;
  question: string;
  reason: string;
  tip: string;
  domain: string;
  severity: 'critical' | 'medium' | 'low';
}

export interface DomainAnalysis {
  domain: string;
  findings: AuditFinding[];
}

export interface CodeImprovement {
  originalSnippet: string;
  improvedSnippet: string;
  explanation: string;
  language: string;
}

export interface AuditResult {
  scores: {
    Clarity: number;
    Risk: number;
    Ethics: number;
    Overall: number;
  };
  summary: string;
  complianceStatus: 'Verified' | 'Attention Required' | 'High Risk';
  goodPoints: string[];
  blindSpots: AgentFinding[];
  nextAction: string;
  codeAudit?: CodeImprovement;
}

export interface CollabSession {
  roomId: string;
  roomName: string;
  activeUsers: User[];
  memberCount: number;
}

export interface AuditHistoryEntry {
  id: string;
  timestamp: number;
  input: string;
  domain: DomainType;
  result: AuditResult;
  teamId?: string;
}

export interface ChatMessage {
  id: string;
  user: string;
  text: string;
  timestamp: number;
  isBot?: boolean;
  auditResult?: AuditResult;
  senderId?: string;
  attachments?: { name: string; type: string; url: string }[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  isGuest: boolean;
  isPro?: boolean;
  photoUrl?: string;
}

export enum AppView {
  HOME = 'home',
  AUDIT = 'audit',
  AUTH = 'auth',
  HISTORY = 'history',
  PRO = 'pro'
}

export type AuditMode = 'General' | 'Code';
export type DomainType = 'Startup' | 'Hackathon' | 'Ideathon' | 'AI Research' | 'Policy' | 'Education' | 'General';
