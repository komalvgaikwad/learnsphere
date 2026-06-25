import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../../api/axios';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

export default function InstructorDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/instructor/dashboard').then(r => { setData(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;

  const kpis = [
    { label: 'My Courses',       value: data?.total_courses  || 0, icon: 'bi-collection-play', bg: '#EDE7F6', ic: '#6C3EB8' },
    { label: 'Total Students',   value: data?.total_students || 0, icon: 'bi-people',          bg: '#d1fae5', ic: '#065f46' },
    { label: 'Published',        value: data?.published      || 0, icon: 'bi-broadcast',       bg: '#dbeafe', ic: '#1e40af' },
    { label: 'Total Revenue',    value: `₹${(data?.total_revenue||0).toLocaleString()}`, icon: 'bi-currency-rupee', bg: '#fef3c7', ic: '#92400e' },
  ];

  const chartOptions = { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };

  const enrollmentChart = {
    labels: data?.monthly_stats?.map(m => m.month) || [],
    datasets: [{ label: 'Enrollments', data: data?.monthly_stats?.map(m => m.count) || [], backgroundColor: '#6C3EB8', borderRadius: 6 }],
  };

  const revenueChart = {
    labels: data?.monthly_stats?.map(m => m.month) || [],
    datasets: [{ label: 'Revenue (₹)', data: data?.monthly_stats?.map((m, i) => (m.count || 0) * (data?.courses?.[i % data.courses.length]?.price || 0)) || [], borderColor: '#F4A20A', backgroundColor: 'rgba(244,162,10,.1)', fill: true, tension: 0.4 }],
  };

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title"><i className="bi bi-speedometer2 me-2"></i>Instructor Overview</span>
          <Link to="/instructor/courses/new" className="btn btn-primary btn-sm">
            <i className="bi bi-plus me-1"></i>New Course
          </Link>
        </div>
        <div className="ls-page">

          {/* KPIs */}
          <div className="row g-3 mb-4">
            {kpis.map(k => (
              <div key={k.label} className="col-6 col-lg-3">
                <div className="kpi-card ls-card">
                  <div className="d-flex align-items-center gap-3">
                    <div className="kpi-icon" style={{ background: k.bg }}><i className={`bi ${k.icon}`} style={{ color: k.ic }}></i></div>
                    <div><div className="kpi-value">{k.value}</div><div className="kpi-label">{k.label}</div></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="row g-4 mb-4">
            <div className="col-lg-6">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-bar-chart me-2"></i>Monthly Enrollments</h6>
                {data?.monthly_stats?.length > 0 ? <Bar data={enrollmentChart} options={chartOptions} /> : <p className="text-muted text-center py-4" style={{fontSize:'.88rem'}}>No enrollment data yet.</p>}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3"><i className="bi bi-graph-up me-2"></i>Revenue Trend</h6>
                {data?.monthly_stats?.length > 0 ? <Line data={revenueChart} options={{ ...chartOptions, plugins: { legend: { display: false } } }} /> : <p className="text-muted text-center py-4" style={{fontSize:'.88rem'}}>No revenue data yet.</p>}
              </div>
            </div>
          </div>

          {/* My Courses quick list */}
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="ls-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">My Courses</h6>
                  <Link to="/instructor/courses" className="btn btn-outline-primary btn-sm">Manage All</Link>
                </div>
                {data?.courses?.length === 0 && (
                  <div className="text-center py-4 text-muted">
                    <i className="bi bi-collection-play d-block mb-2" style={{fontSize:'2rem'}}></i>
                    <div style={{fontSize:'.88rem'}}>No courses yet.</div>
                    <Link to="/instructor/courses/new" className="btn btn-primary btn-sm mt-2">Create First Course</Link>
                  </div>
                )}
                {data?.courses?.slice(0, 5).map(c => (
                  <div key={c.id} className="d-flex align-items-center gap-3 mb-3 p-3 rounded-3" style={{background:'#f8f9ff'}}>
                    <div className="rounded-3 d-flex align-items-center justify-content-center" style={{width:44,height:44,background:'var(--primary)',color:'#fff',flexShrink:0}}>
                      <i className="bi bi-play-circle"></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="fw-semibold text-truncate" style={{fontSize:'.88rem'}}>{c.title}</div>
                      <div className="text-muted" style={{fontSize:'.76rem'}}>
                        {c.enrollments?.length || 0} students · {c.total_lessons} lessons
                      </div>
                    </div>
                    <span className={`badge ${c.is_published ? 'bg-success' : 'bg-secondary'}`} style={{fontSize:'.72rem'}}>
                      {c.is_published ? 'Published' : 'Draft'}
                    </span>
                    <Link to={`/instructor/courses/${c.id}`} className="btn btn-sm btn-outline-primary">Edit</Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Enrollments */}
            <div className="col-lg-5">
              <div className="ls-card p-4">
                <h6 className="fw-bold mb-3">Recent Enrollments</h6>
                {data?.recent_enrollments?.length === 0 && <p className="text-muted" style={{fontSize:'.85rem'}}>No enrollments yet.</p>}
                {data?.recent_enrollments?.slice(0, 8).map(e => (
                  <div key={e.id} className="d-flex align-items-center gap-2 mb-3">
                    <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:32,height:32,background:'var(--primary)',color:'#fff',fontSize:'.75rem',fontWeight:700,flexShrink:0}}>
                      {e.student?.name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="fw-semibold" style={{fontSize:'.84rem'}}>{e.student?.name}</div>
                      <div className="text-muted text-truncate" style={{fontSize:'.76rem'}}>{e.course?.title}</div>
                    </div>
                    <span className="text-muted" style={{fontSize:'.72rem',flexShrink:0}}>
                      {new Date(e.enrolled_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
