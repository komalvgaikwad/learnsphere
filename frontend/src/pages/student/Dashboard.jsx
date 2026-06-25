import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => { setData(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title">My Dashboard</span>
          <span className="text-muted" style={{fontSize:'.82rem'}}>{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span>
        </div>
        <div className="ls-page">
          <div className="mb-4">
            <h5 className="fw-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h5>
            <p className="text-muted" style={{fontSize:'.88rem'}}>Continue where you left off</p>
          </div>

          {/* KPI Cards */}
          <div className="row g-3 mb-4">
            {[
              { label:'Enrolled Courses', value: data?.total_enrolled || 0, icon:'bi-collection-play', color:'#EDE7F6', iconColor:'#6C3EB8' },
              { label:'Completed',        value: data?.total_completed || 0, icon:'bi-check-circle',   color:'#d1fae5', iconColor:'#065f46' },
              { label:'In Progress',      value: data?.in_progress?.length || 0, icon:'bi-hourglass-split', color:'#dbeafe', iconColor:'#1e40af' },
              { label:'Certificates',     value: data?.total_completed || 0, icon:'bi-award',          color:'#fef3c7', iconColor:'#92400e' },
            ].map(k => (
              <div key={k.label} className="col-6 col-lg-3">
                <div className="kpi-card ls-card" style={{background:'#fff'}}>
                  <div className="d-flex align-items-center gap-3">
                    <div className="kpi-icon" style={{background:k.color}}><i className={`bi ${k.icon}`} style={{color:k.iconColor}}></i></div>
                    <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* In Progress Courses */}
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3">Continue Learning</h6>
                {data?.in_progress?.length === 0 && (
                  <div className="text-center py-4 text-muted">
                    <i className="bi bi-collection-play d-block mb-2" style={{fontSize:'2rem'}}></i>
                    <div style={{fontSize:'.88rem'}}>No courses in progress.</div>
                    <Link to="/courses" className="btn btn-primary btn-sm mt-2">Browse Courses</Link>
                  </div>
                )}
                {data?.in_progress?.map(e => (
                  <div key={e.id} className="d-flex align-items-center gap-3 mb-3 p-3 rounded-3" style={{background:'#f8f9ff'}}>
                    <div className="rounded-3 d-flex align-items-center justify-content-center" style={{width:52,height:52,background:'var(--primary)',color:'#fff',flexShrink:0}}>
                      <i className="bi bi-play-circle" style={{fontSize:'1.5rem'}}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="fw-semibold" style={{fontSize:'.9rem'}}>{e.course?.title}</div>
                      <div className="text-muted" style={{fontSize:'.78rem'}}>By {e.course?.instructor?.name}</div>
                      <div className="mt-2">
                        <div className="d-flex justify-content-between mb-1" style={{fontSize:'.75rem',color:'#6b7280'}}>
                          <span>Progress</span><span>{e.progress_percent}%</span>
                        </div>
                        <div className="ls-progress"><div className="ls-progress-bar" style={{width:`${e.progress_percent}%`}}></div></div>
                      </div>
                    </div>
                    <Link to={`/learn/${e.course_id}`} className="btn btn-primary btn-sm">Continue</Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Notifications */}
            <div className="col-lg-4">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3">Recent Activity</h6>
                {data?.notifications?.length === 0 && <p className="text-muted" style={{fontSize:'.85rem'}}>No recent activity.</p>}
                {data?.notifications?.map(n => (
                  <div key={n.id} className={`mb-3 pb-3 border-bottom ${!n.is_read?'text-dark':'text-muted'}`}>
                    <div className="fw-semibold" style={{fontSize:'.85rem'}}>{n.title}</div>
                    <div style={{fontSize:'.78rem'}}>{n.body}</div>
                  </div>
                ))}

                {data?.total_completed > 0 && (
                  <div className="mt-3">
                    <Link to="/certificates" className="btn btn-outline-primary btn-sm w-100">
                      <i className="bi bi-award me-2"></i>View Certificates
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Completed */}
          {data?.completed?.length > 0 && (
            <div className="ls-card p-4 mt-4">
              <h6 className="fw-bold mb-3">Completed Courses 🎉</h6>
              <div className="row g-3">
                {data.completed.map(e => (
                  <div key={e.id} className="col-md-6 col-lg-4">
                    <div className="p-3 rounded-3 border d-flex align-items-center gap-3">
                      <i className="bi bi-check-circle-fill" style={{color:'#10b981',fontSize:'1.5rem'}}></i>
                      <div>
                        <div className="fw-semibold" style={{fontSize:'.88rem'}}>{e.course?.title}</div>
                        {e.certificate_number && <div style={{fontSize:'.75rem',color:'#6b7280'}}>{e.certificate_number}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
