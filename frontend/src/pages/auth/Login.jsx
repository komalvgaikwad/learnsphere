import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'admin')      navigate('/admin');
      else if (user.role === 'instructor') navigate('/instructor');
      else navigate('/dashboard');
    } catch (err) { setError(err.response?.data?.message || 'Login failed'); }
  };

  const demoLogin = async (email) => {
    setForm({ email, password: 'password123' });
    try {
      const user = await login(email, 'password123');
      if (user.role === 'admin')      navigate('/admin');
      else if (user.role === 'instructor') navigate('/instructor');
      else navigate('/dashboard');
    } catch {}
  };

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#1a1a2e,#6C3EB8)',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{width:420,background:'#fff',borderRadius:20,padding:40,boxShadow:'0 24px 64px rgba(0,0,0,.2)'}}>
        <div className="text-center mb-4">
          <div style={{fontSize:'2.5rem',color:'#6C3EB8'}}><i className="bi bi-mortarboard-fill"></i></div>
          <h4 className="fw-800 mt-1" style={{color:'#1a1a2e'}}>Welcome Back</h4>
          <p className="text-muted" style={{fontSize:'.88rem'}}>Sign in to continue learning</p>
        </div>

        {error && <div className="alert alert-danger py-2" style={{fontSize:'.85rem'}}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Email Address</label>
            <input type="email" className="form-control" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/>
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Password</label>
            <input type="password" className="form-control" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••" required/>
          </div>
          <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-3" style={{fontSize:'.85rem'}}>
          Don't have an account? <Link to="/register" className="fw-semibold" style={{color:'var(--primary)'}}>Sign up free</Link>
        </div>

        <div className="mt-4 p-3 rounded-3" style={{background:'#f8f9ff',fontSize:'.78rem'}}>
          <div className="fw-semibold mb-2 text-muted">Quick Demo Login</div>
          <div className="d-flex gap-2 flex-wrap">
            {[['Admin','admin@learnsphere.com'],['Instructor','instructor@learnsphere.com'],['Student','student@learnsphere.com']].map(([role,email])=>(
              <button key={role} className="btn btn-outline-secondary btn-sm" style={{fontSize:'.73rem'}} onClick={()=>demoLogin(email)}>{role}</button>
            ))}
          </div>
          <div className="text-muted mt-1">Password: <code>password123</code></div>
        </div>
      </div>
    </div>
  );
}
