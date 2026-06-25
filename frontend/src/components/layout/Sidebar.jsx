import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const studentLinks = [
  { to: '/dashboard',    icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/courses',      icon: 'bi-grid',         label: 'Browse Courses' },
  { to: '/certificates', icon: 'bi-award',         label: 'Certificates' },
];

const instructorLinks = [
  { to: '/instructor',         icon: 'bi-speedometer2',    label: 'Overview' },
  { to: '/instructor/courses', icon: 'bi-collection-play', label: 'My Courses' },
  { to: '/courses',            icon: 'bi-grid',            label: 'Browse' },
];

const adminLinks = [
  { to: '/admin',        icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/users',  icon: 'bi-people',       label: 'Users' },
  { to: '/courses',      icon: 'bi-collection',   label: 'Courses' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'instructor' ? instructorLinks : studentLinks;

  const handleLogout = async () => { await logout(); navigate('/'); };

  return (
    <aside className="ls-sidebar">
      <div className="ls-sidebar-brand">
        <div className="brand">Learn<span>Sphere</span></div>
        <small style={{color:'rgba(255,255,255,.4)',fontSize:'.75rem'}}>{user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) + ' Panel' : ''}</small>
      </div>

      <nav className="ls-sidebar-nav">
        <div className="ls-nav-section">Navigation</div>
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end className={({ isActive }) => `ls-nav-link ${isActive ? 'active' : ''}`}>
            <i className={`bi ${l.icon}`}></i> {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="ls-sidebar-footer">
        <div className="d-flex align-items-center gap-2 mb-3">
          <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:36,height:36,background:'var(--primary)',color:'#fff',fontWeight:700}}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{color:'#fff',fontSize:'.85rem',fontWeight:600}}>{user?.name}</div>
            <div style={{color:'rgba(255,255,255,.4)',fontSize:'.72rem'}}>{user?.email}</div>
          </div>
        </div>
        <button className="ls-nav-link border-0 w-100 text-start bg-transparent" style={{padding:'8px 0'}} onClick={handleLogout}>
          <i className="bi bi-box-arrow-left"></i> Logout
        </button>
      </div>
    </aside>
  );
}
