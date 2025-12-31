
import { User } from "../types";

const AUTH_KEY = 'blindspot_auth_user';

export const authService = {
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  },

  loginAsGuest: (): User => {
    const guest: User = {
      id: 'guest_' + Math.random().toString(36).substring(7),
      name: 'Guest Auditor',
      email: 'guest@blindspot.ai',
      isGuest: true
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(guest));
    return guest;
  },

  loginWithGoogle: async (): Promise<User> => {
    // Simulating OAuth delay
    await new Promise(r => setTimeout(r, 800));
    const user: User = {
      id: 'google_12345',
      name: 'Alex Innovator',
      email: 'alex@example.com',
      photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
      isGuest: false
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  loginWithEmail: async (email: string): Promise<User> => {
    // Simulating OTP/Magic link delay
    await new Promise(r => setTimeout(r, 1200));
    const name = email.split('@')[0];
    const user: User = {
      id: 'email_' + Math.random().toString(36).substring(7),
      name: name.charAt(0).toUpperCase() + name.slice(1),
      email: email,
      isGuest: false
    };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
  }
};
