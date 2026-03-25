'use client';

import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { RootState } from '@/store/store';
import { logout } from '@/store/authSlice';
import api from '@/lib/api';
import { Users, UserPlus, LogOut, RefreshCw, Power } from 'lucide-react';

interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  isActive: boolean;
  lastLogin?: string;
}

export default function AdminDashboard() {
  const { token, role } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (!token || role !== 'admin') {
      router.push('/');
      return;
    }
    fetchEmployees();
  }, [token, role, router]);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/admin/employees');
      setEmployees(res.data.employees);
    } catch (err) {
      console.error('Failed to fetch employees', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      await api.post('/admin/create-employee', { name: newEmpName, email: newEmpEmail });
      await fetchEmployees();
      setShowModal(false);
      setNewEmpName('');
      setNewEmpEmail('');
      showMessage('Employee created and credentials sent via email.', 'success');
    } catch (err: any) {
      showMessage(err.response?.data?.message || 'Failed to create employee', 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/admin/employee/${id}/status`);
      setEmployees(employees.map(emp => emp._id === id ? { ...emp, isActive: !currentStatus } : emp));
      showMessage(`Employee ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (err) {
      showMessage('Failed to update status', 'error');
    }
  };

  const resetPassword = async (id: string) => {
    if (!window.confirm("Are you sure you want to reset this user's password?")) return;
    try {
      await api.post(`/admin/reset-password/${id}`);
      showMessage('Password reset and credentials sent', 'success');
    } catch (err) {
      showMessage('Failed to reset password', 'error');
    }
  };

  const showMessage = (text: string, type: 'success' | 'error') => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage({ text: '', type: '' }), 4000);
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push('/');
  };

  if (loading) return <div className="min-h-screen flex-center glass-container">Loading...</div>;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <header className="glass-container" style={{ borderRadius: 0, padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--bg-tertiary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users color="var(--accent-primary)" size={24} />
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Admin Portal</h2>
        </div>
        <button onClick={handleLogout} className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '0.5rem 1rem' }}>
          <LogOut size={18} style={{ marginRight: '0.5rem' }} /> Logout
        </button>
      </header>

      <main className="container animate-fade-in" style={{ padding: '2rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Employee Directory</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your team and their access credentials</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <UserPlus size={18} style={{ marginRight: '0.5rem' }} /> Add Employee
          </button>
        </div>

        {actionMessage.text && (
          <div style={{ 
            padding: '1rem', 
            marginBottom: '1.5rem', 
            borderRadius: '8px', 
            backgroundColor: actionMessage.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: actionMessage.type === 'success' ? 'var(--success)' : 'var(--danger)',
            border: `1px solid ${actionMessage.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
          }}>
            {actionMessage.text}
          </div>
        )}

        <div className="glass-container" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Last Login</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No employees found.</td>
                </tr>
              ) : employees.map(emp => (
                <tr key={emp._id}>
                  <td style={{ fontWeight: '500' }}>{emp.employeeId}</td>
                  <td>{emp.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{emp.email}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label className="toggle-switch" title={emp.isActive ? "Deactivate Employee" : "Activate Employee"}>
                        <input 
                          type="checkbox" 
                          checked={emp.isActive} 
                          onChange={() => toggleStatus(emp._id, emp.isActive)}
                        />
                        <span className="toggle-slider"></span>
                      </label>
                      <span style={{ fontSize: '0.875rem', color: emp.isActive ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {emp.lastLogin ? new Date(emp.lastLogin).toLocaleDateString() : 'Never'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => resetPassword(emp._id)}
                        className="btn"
                        style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: '1px solid var(--bg-tertiary)', color: 'var(--accent-primary)' }}
                        title="Reset Password"
                      >
                        <RefreshCw size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modal Overlay */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass-container animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Create New Employee</h3>
            <form onSubmit={handleCreateEmployee}>
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  required 
                />
              </div>
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input 
                  type="email" 
                  className="input-field" 
                  value={newEmpEmail}
                  onChange={(e) => setNewEmpEmail(e.target.value)}
                  required 
                />
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                A secure password will be automatically generated and emailed to the user.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn" style={{ background: 'transparent', border: '1px solid var(--bg-tertiary)', color: 'var(--text-secondary)' }} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={modalLoading}>
                  {modalLoading ? 'Creating...' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
