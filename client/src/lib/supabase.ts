// Note: For this implementation, we're using the backend API directly
// In a full Supabase implementation, you would use the Supabase client here

export interface User {
  id: string;
  email: string;
  createdAt?: Date;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
}

class AuthService {
  private user: User | null = null;

  async login(email: string, password: string): Promise<User> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    this.user = await response.json();
    localStorage.setItem('user', JSON.stringify(this.user));
    return this.user!;
  }

  async register(email: string, password: string): Promise<User> {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Registration failed');
    }

    this.user = await response.json();
    localStorage.setItem('user', JSON.stringify(this.user));
    return this.user!;
  }

  logout() {
    this.user = null;
    localStorage.removeItem('user');
  }

  getCurrentUser(): User | null {
    if (this.user) return this.user;
    
    const stored = localStorage.getItem('user');
    if (stored) {
      this.user = JSON.parse(stored);
    }
    
    return this.user;
  }
}

export const authService = new AuthService();
