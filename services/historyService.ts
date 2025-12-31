
import { AuditHistoryEntry, AuditResult, DomainType } from "../types";

const HISTORY_KEY = 'blindspot_audit_history';

export const historyService = {
  saveAudit: (
    userId: string, 
    isGuest: boolean, 
    input: string, 
    domain: DomainType, 
    result: AuditResult
  ): AuditHistoryEntry => {
    const entry: AuditHistoryEntry = {
      id: 'audit_' + Date.now(),
      timestamp: Date.now(),
      input,
      domain,
      result
    };

    // Guests only get history in session storage (ephemeral)
    // Registered users get it in local storage (persistent)
    const storage = isGuest ? sessionStorage : localStorage;
    const key = `${HISTORY_KEY}_${userId}`;
    const history = JSON.parse(storage.getItem(key) || '[]');
    history.unshift(entry); // Newest first
    storage.setItem(key, JSON.stringify(history.slice(0, 50))); // Cap at 50 entries
    
    return entry;
  },

  getHistory: (userId: string, isGuest: boolean): AuditHistoryEntry[] => {
    const storage = isGuest ? sessionStorage : localStorage;
    const key = `${HISTORY_KEY}_${userId}`;
    return JSON.parse(storage.getItem(key) || '[]');
  },

  clearHistory: (userId: string, isGuest: boolean) => {
    const storage = isGuest ? sessionStorage : localStorage;
    storage.removeItem(`${HISTORY_KEY}_${userId}`);
  }
};
