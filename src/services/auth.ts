/**
 * ThermoGuard AI - Authentication Service
 */

const API_BASE_URL = (((import.meta as any).env?.VITE_API_BASE_URL as string) || "").replace(/\/$/, "");
const AUTH_TOKEN_KEY = "thermoguard_auth_token";

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  name: string;
  role: "CHIEF_SURVEILLANCE_OFFICER" | "SENIOR_GIS_ANALYST" | "ANALYST" | "FIELD_OPERATIONS_OFFICER" | "OPERATOR" | string;
  organisation: string;
  department: string;
  badge_number: string;
  clearance_level: string;
  created_at: string;
  last_login?: string;
}

export interface DemoAccount {
  name: string;
  username: string;
  email: string;
  role: string;
  clearance_level: string;
  description: string;
}

async function authFetch(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),12000);
  try{return await fetch(url,{...init,signal:controller.signal});}
  catch(error){if(controller.signal.aborted)throw new Error("Authentication request timed out. Please retry.");throw error;}
  finally{clearTimeout(timer);}
}
export const authService = {
  getToken(): string | null {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setToken(token: string): void {
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } catch (e) {
      console.error("Failed to persist auth token", e);
    }
  },

  removeToken(): void {
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (e) {
      console.error("Failed to remove auth token", e);
    }
  },

  async login(username: string, password: string): Promise<{ user: UserProfile; token: string }> {
    const res = await authFetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error || "Authentication failed.");
    }

    this.setToken(data.token);
    return { user: data.user, token: data.token };
  },

  async register(params: {
    username: string;
    email: string;
    name: string;
    password: string;
    role?: string;
    department?: string;
  }): Promise<{ user: UserProfile; token: string }> {
    const res = await authFetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({...params,role:"ANALYST"})
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || data.error || "Registration failed.");
    }

    this.setToken(data.token);
    return { user: data.user, token: data.token };
  },

  async getMe(): Promise<UserProfile | null> {
    const token = this.getToken();
    if (!token) return null;

    try {
      const res = await authFetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        if(res.status===401||res.status===403)this.removeToken();
        return null;
      }

      const data = await res.json();
      return data.user || null;
    } catch (err) {
      console.warn("Failed to verify user session", err);
      return null;
    }
  },

  async logout(): Promise<void> {
    const token = this.getToken();
    if (token) {
      try {
        await authFetch(`${API_BASE_URL}/api/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ token })
        });
      } catch (err) {
        console.warn("Logout API notice:", err);
      }
    }
    this.removeToken();
  },

  async getDemoAccounts(): Promise<DemoAccount[]> {
    try {
      const res = await authFetch(`${API_BASE_URL}/api/auth/demo-accounts`);
      if (res.ok) {
        const data = await res.json();
        return data.demo_accounts || [];
      }
    } catch {
      // Fallback
    }
    return [];
  }
};
