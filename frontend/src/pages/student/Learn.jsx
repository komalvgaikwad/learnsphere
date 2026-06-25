import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function Learn() {
  const { courseId } = useParams();
  const { user }     = useAuth();
  const [enrollment, setEnrollment]     = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);
  const [quiz, setQuiz]                 = useState(null);
  const [quizAnswers, setQuizAnswers]   = useState({});
  const [quizResult, setQuizResult]     = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [tab, setTab]                   = useState('content');
  const [discussions, setDiscussions]   = useState([]);
  const [newPost, setNewPost]           = useState('');
  const [replyBody, setReplyBody]       = useState({});
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/enrollments/${courseId}`),
      api.get(`/courses/${courseId}/progress`),
    ]).then(([e, p]) => {
      setEnrollment(e.data.data);
      setCompletedIds(p.data.data.completed_lesson_ids || []);
      // Auto-select first lesson
      const firstLesson = e.data.data.course?.sections?.[0]?.lessons?.[0];
      if (firstLesson) selectLesson(firstLesson);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [courseId]);

  const selectLesson = async (lesson) => {
    setActiveLesson(lesson);
    setQuiz(null); setQuizResult(null); setQuizAnswers({});
    setTab('content');
    if (lesson.type === 'quiz') {
      try {
        const r = await api.get(`/quizzes/${lesson.quiz?.id || lesson.id}`);
        setQuiz(r.data.data);
      } catch {}
    }
  };

  const markComplete = async () => {
    if (!activeLesson || completedIds.includes(activeLesson.id)) return;
    try {
      const r = await api.post(`/lessons/${activeLesson.id}/complete`);
      setCompletedIds(prev => [...prev, activeLesson.id]);
      if (enrollment) setEnrollment(prev => ({ ...prev, course: { ...prev.course }, progress_percent: r.data.data.progress_percent }));
      toast.success('Lesson completed! ✓');
      if (r.data.data.progress_percent >= 100) toast.success('🎉 Course completed! Certificate issued.');
    } catch { toast.error('Could not mark complete'); }
  };

  const submitQuiz = async () => {
    if (!quiz) return;
    setSubmittingQuiz(true);
    try {
      const r = await api.post(`/quizzes/${quiz.id}/attempt`, { answers: quizAnswers, time_taken: 0 });
      setQuizResult(r.data.data);
      if (r.data.data.passed) { toast.success(`Passed! Score: ${r.data.data.percentage}%`); await markComplete(); }
      else toast.error(`Failed. Score: ${r.data.data.percentage}%. Need ${quiz.pass_percentage}% to pass.`);
    } catch { toast.error('Quiz submission failed'); }
    finally { setSubmittingQuiz(false); }
  };

  const loadDiscussions = async () => {
    const r = await api.get(`/courses/${courseId}/discussions`);
    setDiscussions(r.data.data || []);
  };

  useEffect(() => { if (tab === 'discussion') loadDiscussions(); }, [tab]);

  const postDiscussion = async () => {
    if (!newPost.trim()) return;
    await api.post(`/courses/${courseId}/discussions`, { body: newPost });
    setNewPost('');
    loadDiscussions();
    toast.success('Posted!');
  };

  const postReply = async (discussionId) => {
    const body = replyBody[discussionId];
    if (!body?.trim()) return;
    await api.post(`/discussions/${discussionId}/reply`, { body });
    setReplyBody(prev => ({ ...prev, [discussionId]: '' }));
    loadDiscussions();
  };

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  if (!enrollment) return <div className="text-center py-5 mt-5 text-muted">Not enrolled. <Link to="/courses">Browse courses</Link></div>;

  const course   = enrollment.course;
  const sections = course?.sections || [];
  const isDone   = (id) => completedIds.includes(id);

  const optionLabel = { A: 'option_a', B: 'option_b', C: 'option_c', D: 'option_d' };

  return (
    <div style={{height:'100vh',display:'flex',flexDirection:'column'}}>
      {/* Topbar */}
      <div className="d-flex align-items-center gap-3 px-4 bg-dark text-white" style={{height:56,flexShrink:0}}>
        <Link to="/dashboard" className="text-white text-decoration-none" style={{fontSize:'.85rem'}}>
          <i className="bi bi-arrow-left me-2"></i>Dashboard
        </Link>
        <div className="fw-bold flex-1 text-truncate" style={{fontSize:'.95rem'}}>{course?.title}</div>
        <div className="d-flex align-items-center gap-2">
          <div className="ls-progress" style={{width:120,background:'rgba(255,255,255,.2)'}}>
            <div className="ls-progress-bar" style={{width:`${enrollment.progress_percent||0}%`}}></div>
          </div>
          <span style={{fontSize:'.78rem'}}>{enrollment.progress_percent||0}%</span>
        </div>
      </div>

      {/* Body */}
      <div className="d-flex flex-1" style={{overflow:'hidden'}}>
        {/* Main content */}
        <div className="flex-1 d-flex flex-column" style={{overflow:'hidden'}}>
          {/* Video / Content area */}
          <div style={{background:'#0a0a0a',flexShrink:0}}>
            {activeLesson?.video_url ? (
              <div style={{position:'relative',paddingTop:'42%'}}>
                <iframe src={activeLesson.video_url} style={{position:'absolute',top:0,left:0,width:'100%',height:'100%'}} frameBorder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope" allowFullScreen title={activeLesson.title}></iframe>
              </div>
            ) : (
              <div className="d-flex align-items-center justify-content-center text-white" style={{minHeight:200}}>
                <i className="bi bi-file-text" style={{fontSize:'3rem',opacity:.3}}></i>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="bg-white border-bottom px-4">
            <ul className="nav nav-tabs border-0">
              {['content','quiz','discussion'].map(t => (
                <li key={t} className="nav-item">
                  <button className={`nav-link ${tab===t?'active fw-semibold':''}`} style={{fontSize:'.88rem'}} onClick={()=>setTab(t)}>
                    {t === 'content' ? 'Lesson' : t === 'quiz' ? 'Quiz' : 'Discussion'}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-auto p-4">
            {tab === 'content' && activeLesson && (
              <div>
                <div className="d-flex justify-content-between align-items-start mb-4">
                  <div>
                    <h5 className="fw-bold mb-1">{activeLesson.title}</h5>
                    {activeLesson.duration_minutes > 0 && <span className="text-muted" style={{fontSize:'.82rem'}}><i className="bi bi-clock me-1"></i>{activeLesson.duration_minutes} minutes</span>}
                  </div>
                  {!isDone(activeLesson.id) && activeLesson.type !== 'quiz' && (
                    <button className="btn btn-success btn-sm" onClick={markComplete}>
                      <i className="bi bi-check me-1"></i>Mark Complete
                    </button>
                  )}
                  {isDone(activeLesson.id) && <span className="badge bg-success"><i className="bi bi-check me-1"></i>Completed</span>}
                </div>
                {activeLesson.content && (
                  <div dangerouslySetInnerHTML={{__html: activeLesson.content}} style={{lineHeight:1.75,fontSize:'.95rem'}} />
                )}
              </div>
            )}

            {tab === 'quiz' && (
              <div style={{maxWidth:700}}>
                {!quiz ? (
                  <div className="text-center text-muted py-5"><i className="bi bi-question-circle d-block mb-2" style={{fontSize:'2.5rem'}}></i>No quiz for this lesson.</div>
                ) : quizResult ? (
                  <div>
                    <div className={`alert ${quizResult.passed?'alert-success':'alert-danger'} mb-4`}>
                      <h5 className="fw-bold">{quizResult.passed ? '🎉 Passed!' : '❌ Failed'}</h5>
                      <p>Score: {quizResult.score}/{quizResult.total} ({quizResult.percentage}%) — Need {quiz.pass_percentage}% to pass</p>
                      {!quizResult.passed && <button className="btn btn-outline-danger btn-sm" onClick={()=>{ setQuizResult(null); setQuizAnswers({}); }}>Retry Quiz</button>}
                    </div>
                    {quiz.questions.map((q,i) => {
                      const res = quizResult.results?.[q.id];
                      return (
                        <div key={q.id} className="mb-4">
                          <div className="fw-semibold mb-2">{i+1}. {q.question}</div>
                          {['A','B','C','D'].map(opt => (
                            <div key={opt} className={`quiz-option mb-2 ${res?.correct===opt?'correct':res?.given===opt&&res?.given!==res?.correct?'wrong':''}`}>
                              <strong>{opt}.</strong> {q[optionLabel[opt]]}
                            </div>
                          ))}
                          {res?.explanation && <div className="alert alert-info py-2 mt-2" style={{fontSize:'.82rem'}}><i className="bi bi-lightbulb me-2"></i>{res.explanation}</div>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <h5 className="fw-bold mb-1">{quiz.title}</h5>
                    <p className="text-muted mb-4" style={{fontSize:'.85rem'}}>{quiz.questions.length} questions · Pass at {quiz.pass_percentage}%</p>
                    {quiz.questions.map((q, i) => (
                      <div key={q.id} className="mb-4">
                        <div className="fw-semibold mb-3">{i+1}. {q.question}</div>
                        {['A','B','C','D'].map(opt => (
                          <div key={opt} className={`quiz-option mb-2 ${quizAnswers[q.id]===opt?'selected':''}`} onClick={()=>setQuizAnswers(prev=>({...prev,[q.id]:opt}))}>
                            <strong>{opt}.</strong> {q[optionLabel[opt]]}
                          </div>
                        ))}
                      </div>
                    ))}
                    <button className="btn btn-primary" onClick={submitQuiz} disabled={submittingQuiz || Object.keys(quizAnswers).length < quiz.questions.length}>
                      {submittingQuiz ? <><span className="spinner-border spinner-border-sm me-2"></span>Submitting...</> : `Submit (${Object.keys(quizAnswers).length}/${quiz.questions.length} answered)`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === 'discussion' && (
              <div style={{maxWidth:700}}>
                <div className="mb-4">
                  <textarea className="form-control mb-2" rows={3} placeholder="Ask a question or share your thoughts..." value={newPost} onChange={e=>setNewPost(e.target.value)}/>
                  <button className="btn btn-primary btn-sm" onClick={postDiscussion}>Post</button>
                </div>
                {discussions.map(d => (
                  <div key={d.id} className={`discussion-post ${d.is_pinned?'pinned':''}`}>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:30,height:30,background:'var(--primary)',color:'#fff',fontSize:'.75rem',fontWeight:700}}>{d.user?.name?.[0]}</div>
                      <span className="fw-semibold" style={{fontSize:'.88rem'}}>{d.user?.name}</span>
                      <span className="badge bg-secondary" style={{fontSize:'.68rem'}}>{d.user?.role}</span>
                      {d.is_pinned && <span className="badge bg-warning text-dark" style={{fontSize:'.68rem'}}>📌 Pinned</span>}
                    </div>
                    <p style={{fontSize:'.88rem'}}>{d.body}</p>
                    {d.replies?.map(r => (
                      <div key={r.id} className="reply-post">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:24,height:24,background:'#6b7280',color:'#fff',fontSize:'.65rem',fontWeight:700}}>{r.user?.name?.[0]}</div>
                          <span className="fw-semibold" style={{fontSize:'.82rem'}}>{r.user?.name}</span>
                          <span className="badge bg-secondary" style={{fontSize:'.65rem'}}>{r.user?.role}</span>
                        </div>
                        <p style={{fontSize:'.85rem',marginBottom:0}}>{r.body}</p>
                      </div>
                    ))}
                    <div className="d-flex gap-2 mt-2">
                      <input className="form-control form-control-sm" placeholder="Write a reply..." value={replyBody[d.id]||''} onChange={e=>setReplyBody(prev=>({...prev,[d.id]:e.target.value}))}/>
                      <button className="btn btn-outline-primary btn-sm" onClick={()=>postReply(d.id)}>Reply</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Lesson sidebar */}
        <div className="lesson-sidebar">
          <div className="p-3 border-bottom fw-bold" style={{fontSize:'.88rem',background:'#f8f9ff'}}>Course Content</div>
          {sections.map(section => (
            <div key={section.id}>
              <div className="px-3 py-2 bg-light border-bottom" style={{fontSize:'.8rem',fontWeight:600,color:'#374151'}}>{section.title}</div>
              {section.lessons?.map(lesson => (
                <div key={lesson.id} className={`lesson-item ${activeLesson?.id===lesson.id?'active':''} ${isDone(lesson.id)?'done':''}`} onClick={()=>selectLesson(lesson)}>
                  <div className="d-flex align-items-center gap-2">
                    {isDone(lesson.id)
                      ? <i className="bi bi-check-circle-fill check" style={{fontSize:'.9rem'}}></i>
                      : <i className={`bi ${lesson.type==='video'?'bi-play-circle':lesson.type==='quiz'?'bi-question-circle':'bi-file-text'}`} style={{fontSize:'.9rem',color:'#6b7280'}}></i>
                    }
                    <span className="flex-1 text-truncate">{lesson.title}</span>
                  </div>
                  {lesson.duration_minutes > 0 && <div style={{fontSize:'.72rem',color:'#9ca3af',marginLeft:26}}>{lesson.duration_minutes}m</div>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
