import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CourseDetail() {
  const { slug }    = useParams();
  const { user, isAuth } = useAuth();
  const navigate    = useNavigate();
  const [course,    setCourse]    = useState(null);
  const [enrolled,  setEnrolled]  = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [openSection, setOpenSection] = useState(0);
  const [myReview,  setMyReview]  = useState({ rating: 5, comment: '' });
  const [reviews,   setReviews]   = useState([]);

  useEffect(() => {
    Promise.all([
      api.get(`/courses/${slug}`),
      api.get(`/courses/${slug}`).then(r => api.get(`/courses/${r.data.data.id}/reviews`)),
    ]).catch(() => {}).finally(() => {});

    api.get(`/courses/${slug}`).then(r => {
      setCourse(r.data.data);
      setLoading(false);
      if (isAuth) {
        api.get('/enrollments').then(e => {
          setEnrolled(e.data.data.some(en => en.course_id === r.data.data.id));
        }).catch(() => {});
        api.get(`/courses/${r.data.data.id}/reviews`).then(rv => setReviews(rv.data.data)).catch(() => {});
      }
    }).catch(() => setLoading(false));
  }, [slug, isAuth]);

  const enroll = async () => {
    if (!isAuth) { navigate('/login'); return; }
    setEnrolling(true);
    try {
      await api.post(`/courses/${course.id}/enroll`);
      setEnrolled(true);
      toast.success('Enrolled! Start learning now.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    } finally { setEnrolling(false); }
  };

  const submitReview = async () => {
    try {
      await api.post(`/courses/${course.id}/reviews`, myReview);
      toast.success('Review submitted!');
    } catch { toast.error('Could not submit review'); }
  };

  if (loading) return <div className="text-center py-5 mt-5"><div className="spinner-border text-primary"></div></div>;
  if (!course)  return <div className="text-center py-5 mt-5 text-muted">Course not found.</div>;

  const totalLessons = course.sections?.reduce((s, sec) => s + (sec.lessons?.length || 0), 0) || 0;
  const stars = n => Array.from({length:5},(_,i)=><span key={i} style={{color:i<n?'#F4A20A':'#ddd'}}>★</span>);

  return (
    <div>
      <Navbar />
      {/* Header */}
      <div style={{background:'linear-gradient(135deg,#1a1a2e,#4B2880)',color:'#fff',padding:'48px 0'}}>
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <span className={`badge-level badge-${course.level} mb-3`}>{course.level}</span>
              <h1 className="fw-800 mb-3" style={{fontSize:'1.9rem',lineHeight:1.25}}>{course.title}</h1>
              <p style={{opacity:.85,maxWidth:600}}>{course.short_description}</p>
              <div className="d-flex align-items-center gap-3 mt-3" style={{fontSize:'.85rem',opacity:.8}}>
                <span>⭐ {course.avg_rating?.toFixed(1)} ({course.total_reviews} reviews)</span>
                <span>👥 {course.total_students} students</span>
                <span>🎬 {totalLessons} lessons</span>
                <span>⏱ {course.duration_hours}h</span>
              </div>
              <div className="mt-2" style={{fontSize:'.83rem',opacity:.7}}>
                By <strong>{course.instructor?.name}</strong> · {course.category?.name}
              </div>
            </div>
            <div className="col-lg-4 mt-4 mt-lg-0">
              <div className="ls-card p-4">
                <div className="text-center mb-3">
                  {course.is_free ? <div className="fs-3 fw-800 text-success">FREE</div> : <div className="fs-3 fw-800" style={{color:'var(--primary)'}}>₹{course.price}</div>}
                </div>
                {enrolled ? (
                  <button className="btn btn-success w-100 py-2 fw-semibold" onClick={()=>navigate(`/learn/${course.id}`)}>
                    <i className="bi bi-play-circle me-2"></i>Continue Learning
                  </button>
                ) : (
                  <button className="btn btn-primary w-100 py-2 fw-semibold" onClick={enroll} disabled={enrolling}>
                    {enrolling ? <><span className="spinner-border spinner-border-sm me-2"></span>Enrolling...</> : 'Enroll Now'}
                  </button>
                )}
                <div className="mt-3" style={{fontSize:'.8rem',color:'#6b7280'}}>
                  <div className="mb-1"><i className="bi bi-infinity me-2"></i>Lifetime access</div>
                  <div className="mb-1"><i className="bi bi-phone me-2"></i>Access on mobile & desktop</div>
                  <div><i className="bi bi-award me-2"></i>Certificate on completion</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-5">
        <div className="row">
          <div className="col-lg-8">
            {/* What you'll learn */}
            {course.what_you_learn?.length > 0 && (
              <div className="ls-card p-4 mb-4">
                <h5 className="fw-bold mb-3">What You'll Learn</h5>
                <div className="row g-2">
                  {course.what_you_learn.map((item, i) => (
                    <div key={i} className="col-md-6 d-flex align-items-start gap-2" style={{fontSize:'.88rem'}}>
                      <i className="bi bi-check-circle-fill mt-1" style={{color:'#10b981',flexShrink:0}}></i>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum */}
            <div className="ls-card p-4 mb-4">
              <h5 className="fw-bold mb-3">Course Content</h5>
              <div style={{fontSize:'.82rem',color:'#6b7280',marginBottom:12}}>{course.sections?.length} sections · {totalLessons} lessons</div>
              {course.sections?.map((section, si) => (
                <div key={section.id} className="mb-2 border rounded-3 overflow-hidden">
                  <button className="w-100 text-start px-4 py-3 border-0 bg-light fw-semibold d-flex justify-content-between" style={{fontSize:'.9rem'}} onClick={()=>setOpenSection(openSection===si?-1:si)}>
                    {section.title}
                    <span><i className={`bi bi-chevron-${openSection===si?'up':'down'}`}></i></span>
                  </button>
                  {openSection === si && section.lessons?.map(lesson => (
                    <div key={lesson.id} className="d-flex align-items-center gap-3 px-4 py-2 border-top" style={{fontSize:'.85rem'}}>
                      <i className={`bi ${lesson.type==='video'?'bi-play-circle':lesson.type==='quiz'?'bi-question-circle':'bi-file-text'}`} style={{color:'var(--primary)'}}></i>
                      <span className="flex-1">{lesson.title}</span>
                      {lesson.is_preview && <span className="badge bg-success" style={{fontSize:'.7rem'}}>Preview</span>}
                      {lesson.duration_minutes > 0 && <span className="text-muted">{lesson.duration_minutes}m</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Reviews */}
            <div className="ls-card p-4 mb-4">
              <h5 className="fw-bold mb-3">Student Reviews</h5>
              {enrolled && (
                <div className="mb-4 p-3 rounded-3" style={{background:'#f8f9ff'}}>
                  <div className="fw-semibold mb-2" style={{fontSize:'.88rem'}}>Leave a Review</div>
                  <div className="d-flex gap-1 mb-2">
                    {[1,2,3,4,5].map(n=>(
                      <span key={n} style={{fontSize:'1.5rem',cursor:'pointer',color:n<=myReview.rating?'#F4A20A':'#ddd'}} onClick={()=>setMyReview({...myReview,rating:n})}>★</span>
                    ))}
                  </div>
                  <textarea className="form-control mb-2" rows={3} placeholder="Share your experience..." value={myReview.comment} onChange={e=>setMyReview({...myReview,comment:e.target.value})}/>
                  <button className="btn btn-primary btn-sm" onClick={submitReview}>Submit Review</button>
                </div>
              )}
              {reviews.map(r => (
                <div key={r.id} className="mb-3 pb-3 border-bottom">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:32,height:32,background:'var(--primary)',color:'#fff',fontSize:'.75rem',fontWeight:700}}>{r.student?.name?.[0]}</div>
                    <div>
                      <div className="fw-semibold" style={{fontSize:'.88rem'}}>{r.student?.name}</div>
                      <div className="star-rating" style={{fontSize:'.8rem'}}>{stars(r.rating)}</div>
                    </div>
                  </div>
                  <p style={{fontSize:'.85rem',color:'#374151'}}>{r.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-muted" style={{fontSize:'.88rem'}}>No reviews yet. Be the first!</p>}
            </div>
          </div>

          {/* Instructor */}
          <div className="col-lg-4">
            <div className="ls-card p-4">
              <h6 className="fw-bold mb-3">Your Instructor</h6>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="rounded-circle d-flex align-items-center justify-content-center" style={{width:56,height:56,background:'var(--primary)',color:'#fff',fontSize:'1.2rem',fontWeight:700}}>{course.instructor?.name?.[0]}</div>
                <div>
                  <div className="fw-bold">{course.instructor?.name}</div>
                  <div className="text-muted" style={{fontSize:'.82rem'}}>Senior Developer & Educator</div>
                </div>
              </div>
              <p style={{fontSize:'.85rem',color:'#374151'}}>{course.instructor?.bio}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
