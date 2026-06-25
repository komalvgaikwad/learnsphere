import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Sidebar from '../../components/layout/Sidebar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function CourseBuilder() {
  const { id } = useParams();
  const isNew  = id === 'new';
  const [course,    setCourse]    = useState(null);
  const [sections,  setSections]  = useState([]);
  const [loading,   setLoading]   = useState(!isNew);
  const [tab,       setTab]       = useState('curriculum');
  const [saving,    setSaving]    = useState(false);
  const [categories, setCategories] = useState([]);

  // Modals
  const [sectionModal, setSectionModal] = useState(false);
  const [sectionForm,  setSectionForm]  = useState({ title: '' });
  const [lessonModal,  setLessonModal]  = useState(false);
  const [lessonForm,   setLessonForm]   = useState({ title: '', type: 'video', video_url: '', content: '', duration_minutes: 0, is_preview: false });
  const [activeSectionId, setActiveSectionId] = useState(null);
  const [quizModal,   setQuizModal]   = useState(false);
  const [quizForm,    setQuizForm]    = useState({ title: '', pass_percentage: 70, questions: [{ question:'', option_a:'', option_b:'', option_c:'', option_d:'', correct_option:'A', explanation:'' }] });
  const [activeLesson, setActiveLesson] = useState(null);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data));
    if (!isNew) {
      api.get(`/courses/${id}`).then(r => {
        setCourse(r.data.data);
        setSections(r.data.data.sections || []);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [id]);

  const saveCourseDetails = async () => {
    if (!course?.title) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const r = await api.put(`/instructor/courses/${id}`, course);
      setCourse(r.data.data);
      toast.success('Course details saved!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const togglePublish = async () => {
    try {
      const r = await api.post(`/instructor/courses/${id}/publish`);
      setCourse(r.data.data);
      toast.success(r.data.message);
    } catch { toast.error('Could not update'); }
  };

  const addSection = async () => {
    if (!sectionForm.title) return;
    try {
      const r = await api.post(`/instructor/courses/${id}/sections`, { title: sectionForm.title, sort_order: sections.length + 1 });
      setSections(prev => [...prev, { ...r.data.data, lessons: [] }]);
      setSectionModal(false); setSectionForm({ title: '' });
      toast.success('Section added');
    } catch { toast.error('Failed'); }
  };

  const deleteSection = async (sectionId) => {
    if (!window.confirm('Delete this section and all its lessons?')) return;
    try {
      await api.delete(`/instructor/courses/${id}/sections/${sectionId}`);
      setSections(prev => prev.filter(s => s.id !== sectionId));
      toast.success('Section deleted');
    } catch { toast.error('Could not delete'); }
  };

  const openLessonModal = (sectionId) => { setActiveSectionId(sectionId); setLessonForm({ title:'', type:'video', video_url:'', content:'', duration_minutes:0, is_preview:false }); setLessonModal(true); };

  const addLesson = async () => {
    if (!lessonForm.title) return;
    try {
      const r = await api.post(`/instructor/sections/${activeSectionId}/lessons`, lessonForm);
      setSections(prev => prev.map(s => s.id === activeSectionId ? { ...s, lessons: [...(s.lessons||[]), r.data.data] } : s));
      setLessonModal(false);
      toast.success('Lesson added');
    } catch { toast.error('Failed'); }
  };

  const deleteLesson = async (sectionId, lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.delete(`/instructor/sections/${sectionId}/lessons/${lessonId}`);
      setSections(prev => prev.map(s => s.id === sectionId ? { ...s, lessons: s.lessons.filter(l => l.id !== lessonId) } : s));
      toast.success('Lesson deleted');
    } catch { toast.error('Could not delete'); }
  };

  const openQuizModal = (lesson) => {
    setActiveLesson(lesson);
    setQuizForm({ title: `${lesson.title} Quiz`, pass_percentage: 70, questions: [{ question:'', option_a:'', option_b:'', option_c:'', option_d:'', correct_option:'A', explanation:'' }] });
    setQuizModal(true);
  };

  const addQuestion = () => setQuizForm(prev => ({ ...prev, questions: [...prev.questions, { question:'', option_a:'', option_b:'', option_c:'', option_d:'', correct_option:'A', explanation:'' }] }));
  const removeQuestion = (i) => setQuizForm(prev => ({ ...prev, questions: prev.questions.filter((_, idx) => idx !== i) }));
  const updateQuestion = (i, field, val) => setQuizForm(prev => ({ ...prev, questions: prev.questions.map((q, idx) => idx === i ? { ...q, [field]: val } : q) }));

  const saveQuiz = async () => {
    if (!quizForm.questions.every(q => q.question && q.option_a && q.option_b && q.option_c && q.option_d)) { toast.error('Fill all question fields'); return; }
    try {
      await api.post(`/instructor/lessons/${activeLesson.id}/quiz`, quizForm);
      setQuizModal(false);
      toast.success('Quiz saved!');
    } catch { toast.error('Quiz save failed'); }
  };

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <div className="d-flex align-items-center gap-3">
            <Link to="/instructor/courses" className="btn btn-sm btn-outline-secondary"><i className="bi bi-arrow-left"></i></Link>
            <span className="ls-topbar-title text-truncate">{course?.title || 'Course Builder'}</span>
            {course && <span className={`badge ${course.is_published ? 'bg-success' : 'bg-secondary'}`} style={{fontSize:'.72rem'}}>{course.is_published ? 'Published' : 'Draft'}</span>}
          </div>
          {course && (
            <div className="d-flex gap-2">
              <button className={`btn btn-sm ${course.is_published ? 'btn-outline-warning' : 'btn-outline-success'}`} onClick={togglePublish}>
                <i className={`bi ${course.is_published ? 'bi-eye-slash' : 'bi-broadcast'} me-1`}></i>
                {course.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <Link to={`/courses/${course.slug}`} className="btn btn-sm btn-outline-secondary" target="_blank">
                <i className="bi bi-eye me-1"></i>Preview
              </Link>
            </div>
          )}
        </div>

        <div className="ls-page">
          {/* Tabs */}
          <ul className="nav nav-tabs mb-4">
            {['curriculum','details','assignments'].map(t => (
              <li key={t} className="nav-item">
                <button className={`nav-link ${tab === t ? 'active fw-semibold' : ''}`} style={{fontSize:'.88rem',textTransform:'capitalize'}} onClick={() => setTab(t)}>{t}</button>
              </li>
            ))}
          </ul>

          {/* Curriculum Tab */}
          {tab === 'curriculum' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Course Sections & Lessons</h6>
                <button className="btn btn-primary btn-sm" onClick={() => setSectionModal(true)}>
                  <i className="bi bi-plus me-1"></i>Add Section
                </button>
              </div>

              {sections.length === 0 && (
                <div className="text-center py-5 text-muted ls-card p-4">
                  <i className="bi bi-collection d-block mb-2" style={{fontSize:'2.5rem'}}></i>
                  <div>No sections yet. Add your first section to start building your curriculum.</div>
                </div>
              )}

              {sections.map((section, si) => (
                <div key={section.id} className="ls-card mb-3 overflow-hidden">
                  <div className="d-flex align-items-center gap-3 p-3 bg-light border-bottom">
                    <i className="bi bi-grip-vertical text-muted"></i>
                    <div className="fw-semibold flex-1">{section.title}</div>
                    <span className="text-muted" style={{fontSize:'.8rem'}}>{section.lessons?.length || 0} lessons</span>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => openLessonModal(section.id)}>
                      <i className="bi bi-plus me-1"></i>Add Lesson
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => deleteSection(section.id)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>

                  {section.lessons?.map((lesson, li) => (
                    <div key={lesson.id} className="d-flex align-items-center gap-3 px-4 py-2 border-bottom">
                      <i className="bi bi-grip-vertical text-muted" style={{fontSize:'.8rem'}}></i>
                      <i className={`bi ${lesson.type === 'video' ? 'bi-play-circle' : lesson.type === 'quiz' ? 'bi-question-circle' : 'bi-file-text'}`} style={{color:'var(--primary)'}}></i>
                      <span className="flex-1" style={{fontSize:'.88rem'}}>{lesson.title}</span>
                      {lesson.is_preview && <span className="badge bg-info" style={{fontSize:'.68rem'}}>Preview</span>}
                      {lesson.duration_minutes > 0 && <span className="text-muted" style={{fontSize:'.78rem'}}>{lesson.duration_minutes}m</span>}
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => openQuizModal(lesson)} title="Add Quiz">
                        <i className="bi bi-question-circle"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteLesson(section.id, lesson.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  ))}

                  {(!section.lessons || section.lessons.length === 0) && (
                    <div className="text-center py-3 text-muted" style={{fontSize:'.82rem'}}>
                      No lessons yet. <button className="btn btn-link btn-sm p-0" onClick={() => openLessonModal(section.id)}>Add first lesson</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Details Tab */}
          {tab === 'details' && course && (
            <div className="ls-card p-4" style={{maxWidth: 800}}>
              <h6 className="fw-bold mb-4">Course Details</h6>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Title *</label>
                  <input className="form-control" value={course.title || ''} onChange={e => setCourse({...course, title: e.target.value})} />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Short Description</label>
                  <input className="form-control" value={course.short_description || ''} onChange={e => setCourse({...course, short_description: e.target.value})} />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Full Description</label>
                  <textarea className="form-control" rows={5} value={course.description || ''} onChange={e => setCourse({...course, description: e.target.value})} />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Category</label>
                  <select className="form-select" value={course.category_id || ''} onChange={e => setCourse({...course, category_id: e.target.value})}>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Level</label>
                  <select className="form-select" value={course.level || 'beginner'} onChange={e => setCourse({...course, level: e.target.value})}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Price (₹)</label>
                  <input type="number" className="form-control" value={course.price || 0} onChange={e => setCourse({...course, price: e.target.value, is_free: e.target.value == 0})} />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Requirements (one per line)</label>
                  <textarea className="form-control" rows={3} value={(course.requirements || []).join('\n')} onChange={e => setCourse({...course, requirements: e.target.value.split('\n').filter(Boolean)})} placeholder="e.g. Basic PHP knowledge" />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>What Students Will Learn (one per line)</label>
                  <textarea className="form-control" rows={4} value={(course.what_you_learn || []).join('\n')} onChange={e => setCourse({...course, what_you_learn: e.target.value.split('\n').filter(Boolean)})} placeholder="e.g. Build real-world web applications" />
                </div>
                <div className="col-12">
                  <button className="btn btn-primary" onClick={saveCourseDetails} disabled={saving}>
                    {saving ? <><span className="spinner-border spinner-border-sm me-2"></span>Saving...</> : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Assignments Tab */}
          {tab === 'assignments' && (
            <div className="ls-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold mb-0">Assignments</h6>
              </div>
              <p className="text-muted" style={{fontSize:'.88rem'}}>Assignment management coming soon. You can add assignments via the API directly.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Section Modal */}
      {sectionModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:'rgba(0,0,0,.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Add Section</h5><button className="btn-close" onClick={() => setSectionModal(false)}></button></div>
              <div className="modal-body">
                <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Section Title *</label>
                <input className="form-control" placeholder="e.g. Getting Started" value={sectionForm.title} onChange={e => setSectionForm({...sectionForm, title: e.target.value})} autoFocus onKeyDown={e => e.key === 'Enter' && addSection()} />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSectionModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={addSection}>Add Section</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Lesson Modal */}
      {lessonModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:'rgba(0,0,0,.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header"><h5 className="modal-title fw-bold">Add Lesson</h5><button className="btn-close" onClick={() => setLessonModal(false)}></button></div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Lesson Title *</label>
                    <input className="form-control" placeholder="e.g. Introduction to PHP" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Type</label>
                    <select className="form-select" value={lessonForm.type} onChange={e => setLessonForm({...lessonForm, type: e.target.value})}>
                      <option value="video">Video</option>
                      <option value="text">Text / Article</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </div>
                  {lessonForm.type === 'video' && (
                    <div className="col-12">
                      <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Video URL (YouTube embed)</label>
                      <input className="form-control" placeholder="https://www.youtube.com/embed/..." value={lessonForm.video_url} onChange={e => setLessonForm({...lessonForm, video_url: e.target.value})} />
                    </div>
                  )}
                  <div className="col-12">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Content (HTML supported)</label>
                    <textarea className="form-control" rows={6} placeholder="Lesson content or notes..." value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Duration (minutes)</label>
                    <input type="number" className="form-control" value={lessonForm.duration_minutes} onChange={e => setLessonForm({...lessonForm, duration_minutes: parseInt(e.target.value) || 0})} />
                  </div>
                  <div className="col-md-4 d-flex align-items-end">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="isPreview" checked={lessonForm.is_preview} onChange={e => setLessonForm({...lessonForm, is_preview: e.target.checked})} />
                      <label className="form-check-label" htmlFor="isPreview" style={{fontSize:'.85rem'}}>Free Preview</label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setLessonModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={addLesson}>Add Lesson</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Builder Modal */}
      {quizModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{background:'rgba(0,0,0,.5)', overflowY:'auto'}}>
          <div className="modal-dialog modal-xl" style={{marginTop:20}}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Quiz Builder — {activeLesson?.title}</h5>
                <button className="btn-close" onClick={() => setQuizModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-4">
                  <div className="col-md-8">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Quiz Title</label>
                    <input className="form-control" value={quizForm.title} onChange={e => setQuizForm({...quizForm, title: e.target.value})} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold" style={{fontSize:'.85rem'}}>Pass Percentage</label>
                    <input type="number" className="form-control" min="0" max="100" value={quizForm.pass_percentage} onChange={e => setQuizForm({...quizForm, pass_percentage: parseInt(e.target.value)})} />
                  </div>
                </div>

                <h6 className="fw-bold mb-3">Questions</h6>
                {quizForm.questions.map((q, i) => (
                  <div key={i} className="ls-card p-3 mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-semibold" style={{fontSize:'.88rem'}}>Question {i + 1}</span>
                      {quizForm.questions.length > 1 && (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => removeQuestion(i)}><i className="bi bi-trash"></i></button>
                      )}
                    </div>
                    <div className="mb-3">
                      <input className="form-control" placeholder="Enter your question..." value={q.question} onChange={e => updateQuestion(i, 'question', e.target.value)} />
                    </div>
                    <div className="row g-2 mb-2">
                      {['A','B','C','D'].map(opt => (
                        <div key={opt} className="col-md-6">
                          <div className="input-group input-group-sm">
                            <span className={`input-group-text fw-bold ${q.correct_option === opt ? 'bg-success text-white' : ''}`} style={{cursor:'pointer', width:36}} onClick={() => updateQuestion(i,'correct_option',opt)} title="Click to mark as correct">
                              {opt}
                            </span>
                            <input className="form-control" placeholder={`Option ${opt}`} value={q[`option_${opt.toLowerCase()}`]} onChange={e => updateQuestion(i, `option_${opt.toLowerCase()}`, e.target.value)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <input className="form-control form-control-sm" placeholder="Explanation (optional — shown after attempt)" value={q.explanation} onChange={e => updateQuestion(i, 'explanation', e.target.value)} />
                    </div>
                    <div className="mt-2" style={{fontSize:'.76rem',color:'#6b7280'}}>
                      <i className="bi bi-info-circle me-1"></i>Click the option letter (A/B/C/D) to mark it as the correct answer. Currently: <strong>{q.correct_option}</strong>
                    </div>
                  </div>
                ))}

                <button className="btn btn-outline-primary btn-sm" onClick={addQuestion}>
                  <i className="bi bi-plus me-1"></i>Add Question
                </button>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setQuizModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveQuiz}>
                  <i className="bi bi-check me-1"></i>Save Quiz ({quizForm.questions.length} questions)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
