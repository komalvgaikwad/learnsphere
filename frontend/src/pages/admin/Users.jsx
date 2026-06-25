import { useState, useEffect } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users,   setUsers]   = useState([]);
  const [meta,    setMeta]    = useState({});
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [role,    setRole]    = useState('');
  const [page,    setPage]    = useState(1);
  const [editUser,setEditUser]= useState(null);

  const load = () => {
    setLoading(true);
    api.get('/admin/users', { params: { search, role, page } }).then(r => {
      setUsers(r.data.data);
      setMeta(r.data.meta || {});
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, role, page]);

  const updateUser = async () => {
    try {
      await api.put(`/admin/users/${editUser.id}`, { role: editUser.role, is_active: editUser.is_active });
      toast.success('User updated');
      setEditUser(null);
      load();
    } catch { toast.error('Could not update user'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try { await api.delete(`/admin/users/${id}`); toast.success('User deleted'); load(); }
    catch { toast.error('Could not delete user'); }
  };

  const roleBadge = (r) => {
    const map = { admin:'bg-danger', instructor:'bg-warning text-dark', student:'bg-primary' };
    return <span className={`badge ${map[r] || 'bg-secondary'}`} style={{fontSize:'.72rem'}}>{r}</span>;
  };

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title"><i className="bi bi-people me-2"></i>User Management</span>
          <div className="text-muted" style={{fontSize:'.82rem'}}>{meta.total || 0} total users</div>
        </div>
        <div className="ls-page">

          {/* Filters */}
          <div className="ls-card p-3 mb-4">
            <div className="row g-2 align-items-center">
              <div className="col-md-5">
                <div className="input-group input-group-sm">
                  <span className="input-group-text"><i className="bi bi-search"></i></span>
                  <input className="form-control" placeholder="Search by name or email..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
                </div>
              </div>
              <div className="col-md-3">
                <select className="form-select form-select-sm" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}>
                  <option value="">All Roles</option>
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="col-md-2">
                <button className="btn btn-sm btn-outline-secondary w-100" onClick={() => { setSearch(''); setRole(''); setPage(1); }}>Reset</button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="ls-card">
            {loading ? (
              <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
            ) : (
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th style={{fontSize:'.76rem',textTransform:'uppercase',color:'#6b7280'}}>User</th>
                    <th style={{fontSize:'.76rem',textTransform:'uppercase',color:'#6b7280'}}>Role</th>
                    <th style={{fontSize:'.76rem',textTransform:'uppercase',color:'#6b7280'}}>Status</th>
                    <th style={{fontSize:'.76rem',textTransform:'uppercase',color:'#6b7280'}}>Joined</th>
                    <th style={{fontSize:'.76rem',textTransform:'uppercase',color:'#6b7280'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:34,height:34,background:'var(--primary)',color:'#fff',fontSize:'.78rem',fontWeight:700,flexShrink:0}}>{u.name?.[0]}</div>
                          <div>
                            <div className="fw-semibold" style={{fontSize:'.88rem'}}>{u.name}</div>
                            <div style={{fontSize:'.76rem',color:'#9ca3af'}}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{roleBadge(u.role)}</td>
                      <td>
                        <span className={`badge ${u.is_active ? 'bg-success' : 'bg-secondary'}`} style={{fontSize:'.7rem'}}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{fontSize:'.82rem',color:'#6b7280'}}>
                        {new Date(u.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setEditUser({...u})}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteUser(u.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="5" className="text-center text-muted py-4">No users found.</td></tr>
                  )}
                </tbody>
              </table>
            )}

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="d-flex justify-content-center gap-2 p-3">
                {Array.from({length: meta.last_page}, (_, i) => i + 1).map(p => (
                  <button key={p} className={`btn btn-sm ${meta.current_page === p ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setPage(p)}>{p}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {editUser && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:'rgba(0,0,0,.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Edit User — {editUser.name}</h5>
                <button className="btn-close" onClick={() => setEditUser(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Role</label>
                  <select className="form-select" value={editUser.role} onChange={e => setEditUser({...editUser, role: e.target.value})}>
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Status</label>
                  <select className="form-select" value={editUser.is_active ? '1' : '0'} onChange={e => setEditUser({...editUser, is_active: e.target.value === '1'})}>
                    <option value="1">Active</option>
                    <option value="0">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={updateUser}>Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
