import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function MyCourses() {
  const [courses, setCourses]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', short_description: '', category_id: '', level: 'beginner', price: 0, is_free: true });
  const navigate = useNavigate();

  useEffect(() => {
    load();
    api.get('/categories').then(r => setCategories(r.data.data));
  }, []);

  const load = () => {
    setLoading(true);
    api.get('/instructor/dashboard').then(r => { setCourses(r.data.data.courses || []); setLoading(false); }).catch(() => setLoading(false));
  };

  const createCourse = async () => {
    if (!form.title) { toast.error('Title is required'); return; }
    setCreating(true);
    try {
      const r = await api.post('/instructor/courses', form);
      toast.success('Course created!');
      setShowModal(false);
      navigate(`/instructor/courses/${r.data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create course');
    } finally { setCreating(false); }
  };

  const togglePublish = async (course) => {
    try {
      await api.post(`/instructor/courses/${course.id}/publish`);
      toast.success(course.is_published ? 'Course unpublished' : 'Course published!');
      load();
    } catch { toast.error('Could not update course'); }
  };

  const deleteCourse = async (id) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    try {
      await api.delete(`/instructor/courses/${id}`);
      toast.success('Course deleted');
      load();
    } catch { toast.error('Could not delete course'); }
  };

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title"><i className="bi bi-collection-play me-2"></i>My Courses</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
            <i className="bi bi-plus me-1"></i>New Course
          </button>
        </div>
        <div className="ls-page">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
          ) : courses.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-collection-play d-block mb-3" style={{fontSize:'4rem',color:'#d1d5db'}}></i>
              <h5 className="text-muted">No courses yet</h5>
              <p className="text-muted" style={{fontSize:'.9rem'}}>Create your first course and start teaching!</p>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create First Course</button>
            </div>
          ) : (
            <div className="ls-card">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Course</th>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Students</th>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Lessons</th>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Rating</th>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Status</th>
                    <th style={{fontSize:'.78rem',textTransform:'uppercase',color:'#6b7280'}}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(c => (
                    <tr key={c.id}>
                      <td>
                        <div className="fw-semibold" style={{fontSize:'.9rem'}}>{c.title}</div>
                        <div className="text-muted" style={{fontSize:'.76rem'}}>
                          <span className={`badge-level badge-${c.level} me-2`}>{c.level}</span>
                          {c.is_free ? <span className="badge bg-success" style={{fontSize:'.68rem'}}>Free</span> : <span className="badge bg-warning text-dark" style={{fontSize:'.68rem'}}>₹{c.price}</span>}
                        </div>
                      </td>
                      <td style={{fontSize:'.88rem'}}>{c.enrollments?.length || c.total_students || 0}</td>
                      <td style={{fontSize:'.88rem'}}>{c.total_lessons}</td>
                      <td style={{fontSize:'.88rem'}}>
                        <span style={{color:'#F4A20A'}}>★</span> {c.avg_rating?.toFixed(1) || '—'}
                      </td>
                      <td>
                        <span className={`badge ${c.is_published ? 'bg-success' : 'bg-secondary'}`} style={{fontSize:'.75rem'}}>
                          {c.is_published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Link to={`/instructor/courses/${c.id}`} className="btn btn-sm btn-outline-primary">
                            <i className="bi bi-pencil"></i>
                          </Link>
                          <button className={`btn btn-sm ${c.is_published ? 'btn-outline-warning' : 'btn-outline-success'}`} onClick={() => togglePublish(c)} title={c.is_published ? 'Unpublish' : 'Publish'}>
                            <i className={`bi ${c.is_published ? 'bi-eye-slash' : 'bi-broadcast'}`}></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCourse(c.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Course Modal */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:'rgba(0,0,0,.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Create New Course</h5>
                <button className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Course Title *</label>
                    <input className="form-control" placeholder="e.g. Complete PHP & MySQL Bootcamp" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Short Description</label>
                    <textarea className="form-control" rows={2} placeholder="Brief summary of what students will learn" value={form.short_description} onChange={e => setForm({...form, short_description: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Category</label>
                    <select className="form-select" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Level</label>
                    <select className="form-select" value={form.level} onChange={e => setForm({...form, level: e.target.value})}>
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Pricing</label>
                    <div className="d-flex gap-2">
                      <div className="form-check form-check-inline mt-2">
                        <input className="form-check-input" type="radio" id="free" checked={form.is_free} onChange={() => setForm({...form, is_free: true, price: 0})} />
                        <label className="form-check-label" htmlFor="free" style={{fontSize:'.85rem'}}>Free</label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input className="form-check-input" type="radio" id="paid" checked={!form.is_free} onChange={() => setForm({...form, is_free: false})} />
                        <label className="form-check-label" htmlFor="paid" style={{fontSize:'.85rem'}}>Paid</label>
                      </div>
                    </div>
                    {!form.is_free && <input type="number" className="form-control mt-2" placeholder="Price in ₹" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={createCourse} disabled={creating}>
                  {creating ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating...</> : 'Create Course'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
