import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../api/axios';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function AdminDashboard() {
  const [data,    setData]    = useState(null);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/admin/dashboard'), api.get('/admin/stats')]).then(([d, s]) => {
      setData(d.data.data);
      setStats(s.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const toggleCourse = async (id) => {
    try { await api.put(`/admin/courses/${id}/toggle`); window.location.reload(); }
    catch { toast.error('Could not update'); }
  };

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;

  const kpis = [
    { label:'Total Users',       value: data?.total_users       || 0, icon:'bi-people',          bg:'#EDE7F6', ic:'#6C3EB8' },
    { label:'Total Courses',     value: data?.total_courses     || 0, icon:'bi-collection-play', bg:'#d1fae5', ic:'#065f46' },
    { label:'Total Enrollments', value: data?.total_enrollments || 0, icon:'bi-person-check',    bg:'#dbeafe', ic:'#1e40af' },
    { label:'Instructors',       value: data?.total_instructors || 0, icon:'bi-person-video3',   bg:'#fef3c7', ic:'#92400e' },
  ];

  const enrollmentChart = {
    labels: stats?.monthly_enrollments?.map(m => m.month) || [],
    datasets: [{ label: 'Enrollments', data: stats?.monthly_enrollments?.map(m => m.count) || [], backgroundColor: '#6C3EB8', borderRadius: 6 }],
  };

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title"><i className="bi bi-shield-check me-2"></i>Admin Dashboard</span>
          <Link to="/admin/users" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-people me-1"></i>Manage Users
          </Link>
        </div>
        <div className="ls-page">

          {/* KPIs */}
          <div className="row g-3 mb-4">
            {kpis.map(k => (
              <div key={k.label} className="col-6 col-lg-3">
                <div className="kpi-card ls-card">
                  <div className="d-flex align-items-center gap-3">
                    <div className="kpi-icon" style={{background:k.bg}}><i className={`bi ${k.icon}`} style={{color:k.ic}}></i></div>
                    <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mb-4">
            {/* Enrollment Chart */}
            <div className="col-lg-7">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-bar-chart me-2"></i>Monthly Enrollments</h6>
                {stats?.monthly_enrollments?.length > 0 ? (
                  <Bar data={enrollmentChart} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }} />
                ) : (
                  <p className="text-muted text-center py-4" style={{fontSize:'.88rem'}}>No enrollment data yet.</p>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div className="col-lg-5">
              <div className="ls-card p-4 h-100">
                <h6 className="fw-bold mb-3">Platform Stats</h6>
                {[
                  { label: 'Students',          value: data?.total_students     || 0, color: '#6C3EB8' },
                  { label: 'Instructors',        value: data?.total_instructors  || 0, color: '#10b981' },
                  { label: 'Published Courses',  value: data?.published_courses  || 0, color: '#F4A20A' },
                  { label: 'Draft Courses',      value: (data?.total_courses||0) - (data?.published_courses||0), color: '#6b7280' },
                ].map(s => (
                  <div key={s.label} className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                    <span style={{fontSize:'.88rem',color:'#374151'}}>{s.label}</span>
                    <span className="fw-bold" style={{color: s.color, fontSize:'1.1rem'}}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Users */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="ls-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Recent Users</h6>
                  <Link to="/admin/users" className="btn btn-outline-primary btn-sm">View All</Link>
                </div>
                <table className="table table-hover table-sm mb-0">
                  <thead><tr><th style={{fontSize:'.76rem',color:'#6b7280'}}>Name</th><th style={{fontSize:'.76rem',color:'#6b7280'}}>Role</th><th style={{fontSize:'.76rem',color:'#6b7280'}}>Joined</th></tr></thead>
                  <tbody>
                    {data?.recent_users?.map(u => (
                      <tr key={u.id}>
                        <td><div style={{fontSize:'.85rem'}}>{u.name}</div><div style={{fontSize:'.75rem',color:'#9ca3af'}}>{u.email}</div></td>
                        <td><span className={`badge ${u.role==='admin'?'bg-danger':u.role==='instructor'?'bg-warning text-dark':'bg-primary'}`} style={{fontSize:'.7rem'}}>{u.role}</span></td>
                        <td style={{fontSize:'.78rem',color:'#6b7280'}}>{new Date(u.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Courses */}
            <div className="col-lg-6">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3">Recent Courses</h6>
                <table className="table table-hover table-sm mb-0">
                  <thead><tr><th style={{fontSize:'.76rem',color:'#6b7280'}}>Course</th><th style={{fontSize:'.76rem',color:'#6b7280'}}>Instructor</th><th style={{fontSize:'.76rem',color:'#6b7280'}}>Status</th><th style={{fontSize:'.76rem',color:'#6b7280'}}>Action</th></tr></thead>
                  <tbody>
                    {data?.recent_courses?.map(c => (
                      <tr key={c.id}>
                        <td style={{fontSize:'.85rem',maxWidth:160}}><div className="text-truncate">{c.title}</div></td>
                        <td style={{fontSize:'.82rem'}}>{c.instructor?.name}</td>
                        <td><span className={`badge ${c.is_published?'bg-success':'bg-secondary'}`} style={{fontSize:'.7rem'}}>{c.is_published?'Live':'Draft'}</span></td>
                        <td>
                          <button className="btn btn-xs btn-outline-secondary" style={{fontSize:'.72rem',padding:'2px 8px'}} onClick={() => toggleCourse(c.id)}>
                            {c.is_published ? 'Hide' : 'Publish'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
