'use client';

import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { setAuth } from '@/store/authSlice';
import api from '@/lib/api';

export default function LoginPage() {
  const [role, setRole] = useState<'admin' | 'employee'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const dispatch = useDispatch();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const endpoint = role === 'admin' ? '/admin/login' : '/employee/login';
      const response = await api.post(endpoint, { email, password });
      
      const { token, isFirstLogin } = response.data;
      
      dispatch(setAuth({
        token,
        role,
        isFirstLogin
      }));
      
      if (role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/employee/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex-center" style={{ backgroundImage: 'radial-gradient(var(--bg-secondary) 1px, var(--bg-primary) 1px)', backgroundSize: '24px 24px' }}>
      <main className="container flex-center" style={{ minHeight: '80vh' }}>
        <div className="glass-container animate-fade-in" style={{ padding: '2.5rem', width: '100%', maxWidth: '440px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2>Welcome Back</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Sign in to manage credentials</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <button 
              type="button"
              className={`btn`} 
              style={{ flex: 1, backgroundColor: role === 'admin' ? 'var(--bg-tertiary)' : 'transparent', border: '1px solid var(--bg-tertiary)', color: role === 'admin' ? 'white' : 'var(--text-secondary)' }}
              onClick={() => setRole('admin')}
            >
              Admin
            </button>
            <button 
              type="button"
              className={`btn`} 
              style={{ flex: 1, backgroundColor: role === 'employee' ? 'var(--bg-tertiary)' : 'transparent', border: '1px solid var(--bg-tertiary)', color: role === 'employee' ? 'white' : 'var(--text-secondary)' }}
              onClick={() => setRole('employee')}
            >
              Employee
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address</label>
              <input 
                id="email"
                type="email" 
                className="input-field" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="input-group">
              <label className="input-label" htmlFor="password">Password</label>
              <input 
                id="password"
                type="password" 
                className="input-field" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            {error && (
              <div style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1rem', padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
                {error}
              </div>
            )}
            
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
