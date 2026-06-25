import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]   = useState({ name:'', email:'', password:'', password_confirmation:'', role:'student' });
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    if (form.password !== form.password_confirmation) { setError('Passwords do not match'); return; }
    try {
      const user = await register(form);
      navigate(user.role === 'instructor' ? '/instructor' : '/dashboard');
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs ? Object.values(errs).flat().join(', ') : err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{minHeight:'100vh',background:'linear-gradient(135deg,#1a1a2e,#6C3EB8)',display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}>
      <div style={{width:460,background:'#fff',borderRadius:20,padding:40,boxShadow:'0 24px 64px rgba(0,0,0,.2)'}}>
        <div className="text-center mb-4">
          <div style={{fontSize:'2.2rem',color:'#6C3EB8'}}><i className="bi bi-mortarboard-fill"></i></div>
          <h4 className="fw-bold mt-1">Create Your Account</h4>
          <p className="text-muted" style={{fontSize:'.88rem'}}>Join thousands of learners today</p>
        </div>

        {error && <div className="alert alert-danger py-2" style={{fontSize:'.85rem'}}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Full Name</label>
            <input className="form-control" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Komal Gaikwad" required/>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Email</label>
            <input type="email" className="form-control" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>I want to</label>
            <div className="d-flex gap-3">
              {[['student','Learn — I want to take courses'],['instructor','Teach — I want to create courses']].map(([val,label])=>(
                <label key={val} className={`flex-1 p-3 rounded-3 cursor-pointer border-2 ${form.role===val?'border-primary bg-light':'border'}`} style={{cursor:'pointer',flex:1,fontSize:'.82rem'}}>
                  <input type="radio" className="d-none" name="role" value={val} checked={form.role===val} onChange={()=>setForm({...form,role:val})}/>
                  <i className={`bi ${val==='student'?'bi-mortarboard':'bi-camera-video'} me-2`}></i>{label.split(' — ')[0]}<br/>
                  <span className="text-muted" style={{fontSize:'.75rem'}}>{label.split(' — ')[1]}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Password</label>
            <input type="password" className="form-control" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 characters" required minLength={6}/>
          </div>
          <div className="mb-4">
            <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Confirm Password</label>
            <input type="password" className="form-control" value={form.password_confirmation} onChange={e=>setForm({...form,password_confirmation:e.target.value})} placeholder="Repeat password" required/>
          </div>
          <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold" disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating account...</> : 'Create Account'}
          </button>
        </form>

        <div className="text-center mt-3" style={{fontSize:'.85rem'}}>
          Already have an account? <Link to="/login" style={{color:'var(--primary)',fontWeight:600}}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
