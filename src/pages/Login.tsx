import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldPlus, User, Lock, Mail, ChevronRight, UserPlus, CheckCircle, Smartphone, Globe, ShieldCheck } from 'lucide-react';
import { useDatabase } from '../context/DatabaseContext';
import './Login.css';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<'admin' | 'patient'>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, signup } = useDatabase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const user = login(email, password, role);
      if (user) {
        navigate(role === 'admin' ? '/admin/dashboard' : '/patient/dashboard');
      } else {
        setError('Invalid credentials for this role');
      }
    } else {
      const success = signup({ email, password, name });
      if (success) {
        setMode('login');
        setError('Account created! Please sign in.');
      } else {
        setError('Email already registered');
      }
    }
  };

  return (
    <div className="login-container">
      {/* Left Hero Section - Only on Desktop */}
      <div className="login-hero animate-fade-in">
         <div className="hero-logo">
            <ShieldPlus size={48} color="white" fill="white" style={{ opacity: 0.9 }} />
            <h1>PharmaCore</h1>
         </div>
         <div className="hero-content">
            <h2>The smarter way to <br/>manage pharmacy.</h2>
            <p className="text-xl opacity-80 max-w-md">Experience a unified healthcare ecosystem designed for pharmacists and patients alike.</p>
            
            <div className="hero-features">
               <div className="feature-item">
                  <Smartphone size={24} className="text-white" />
                  <span>Real-time Mobile Order Tracking</span>
               </div>
               <div className="feature-item">
                  <Globe size={24} className="text-white" />
                  <span>Seamless Global Stock Management</span>
               </div>
               <div className="feature-item">
                  <ShieldCheck size={24} className="text-white" />
                  <span>AI-Powered Rx Validation</span>
               </div>
            </div>
         </div>
         <div className="hero-footer mt-auto opacity-50 text-xs">
            © 2026 PharmaCore Systems. UAE Approved Software.
         </div>
      </div>

      {/* Right Form Section */}
      <div className="login-form-area animate-slide-up">
        <div className="login-panel">
          <div className="login-header">
            <div className="logo-box">
              <ShieldPlus size={32} color="white" />
            </div>
            <h2 className="text-2xl font-bold text-main">Welcome Back</h2>
            <p className="text-muted mt-2">{mode === 'login' ? `Please sign in as ${role}` : 'Join our healthcare network'}</p>
          </div>
          
          {mode === 'login' && (
            <div className="role-selector">
              <button className={`role-btn ${role === 'patient' ? 'active' : ''}`} onClick={() => setRole('patient')}>Patient</button>
              <button className={`role-btn ${role === 'admin' ? 'active' : ''}`} onClick={() => setRole('admin')}>pharmacist</button>
            </div>
          )}

          {error && <div className={`login-error ${error.includes('created') ? 'success' : 'danger'}`}>{error}</div>}
          
          <form onSubmit={handleSubmit} className="login-form">
            {mode === 'signup' && (
              <div className="form-group">
                <label><User size={16} /> Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="John Doe" />
              </div>
            )}
            <div className="form-group">
              <label><Mail size={16} /> {role === 'admin' ? 'Username' : 'Email Address'}</label>
              <input 
                type="text" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder={role === 'admin' ? 'admin' : 'patient@example.com'}
                required
              />
            </div>
            <div className="form-group">
              <label><Lock size={16} /> Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder={role === 'admin' ? 'Admin123' : '••••••••'}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary login-btn">
              {mode === 'login' ? 'Sign In to Portal' : 'Create Patient Account'}
              <ChevronRight size={18} />
            </button>
          </form>

          <div className="login-footer">
            {role === 'patient' && (
              <button className="link-btn" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? (
                  <><UserPlus size={16} /> New here? Create account</>
                ) : (
                  'Already have an account? Sign In'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
