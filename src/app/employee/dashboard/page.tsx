'use client';

import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState } from '@/store/store';
import { logout } from '@/store/authSlice';
import api from '@/lib/api';
import { User, LogOut, Key } from 'lucide-react';

export default function EmployeeDashboard() {
  const { token, role } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (!token || role !== 'employee') {
      router.push('/');
      return;
    }
    fetchDashboard();
  }, [token, role, router]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/employee/dashboard');
      setEmployee(res.data.employee);
    } catch (err) {
      console.error('Failed to fetch dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'New passwords do not match', type: 'error' });
      return;
    }

    setPasswordLoading(true);
    try {
      await api.post('/employee/change-password', { currentPassword, newPassword });
      setMessage({ text: 'Password changed successfully', type: 'success' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      // Update local state if it was first login
      if (employee) setEmployee({ ...employee, isFirstLogin: false });
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Failed to change password', type: 'error' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push('/');
  };

  if (loading || !employee) return <div className="min-h-screen flex-center glass-container">Loading...</div>;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <header className="glass-container" style={{ borderRadius: 0, padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--bg-tertiary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User color="var(--accent-primary)" size={24} />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Employee Portal</h2>
        </div>
        <button onClick={handleLogout} className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '0.5rem 1rem' }}>
          <LogOut size={18} style={{ marginRight: '0.5rem' }} /> Logout
        </button>
      </header>

      <main className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '800px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Welcome, {employee.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Employee ID: {employee.employeeId}</p>
        </div>

        {employee.isFirstLogin && (
          <div style={{ 
            padding: '1.25rem', 
            marginBottom: '2rem', 
            borderRadius: '8px', 
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            color: 'var(--warning)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <Key size={24} />
            <div>
              <strong>Security Notice:</strong>
              <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>It looks like this is your first time logging in. Please change your password below.</div>
            </div>
          </div>
        )}

        <div className="glass-container" style={{ padding: '2rem' }}>
          <h3 style={{ borderBottom: '1px solid var(--bg-tertiary)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>Security Settings</h3>
          
          <form onSubmit={handlePasswordChange} style={{ maxWidth: '400px' }}>
            <div className="input-group">
              <label className="input-label">Current Password</label>
              <input 
                type="password" 
                className="input-field" 
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label className="input-label">New Password</label>
              <input 
                type="password" 
                className="input-field" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Confirm New Password</label>
              <input 
                type="password" 
                className="input-field" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {message.text && (
              <div style={{ 
                marginBottom: '1.5rem', 
                fontSize: '0.875rem',
                color: message.type === 'success' ? 'var(--success)' : 'var(--danger)'
              }}>
                {message.text}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={passwordLoading}>
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
