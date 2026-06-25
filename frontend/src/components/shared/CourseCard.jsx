import { Link } from 'react-router-dom';

export default function CourseCard({ course }) {
  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(course.avg_rating) ? '★' : '☆').join('');
  return (
    <div className="ls-card course-card h-100">
      <div className="course-thumb-placeholder">
        <i className="bi bi-play-circle"></i>
      </div>
      <div className="p-3">
        <div className="d-flex align-items-center gap-2 mb-2">
          <span className={`badge-level badge-${course.level}`}>{course.level}</span>
          {course.is_free ? <span className="badge bg-success" style={{fontSize:'.72rem'}}>FREE</span> : <span className="badge bg-warning text-dark" style={{fontSize:'.72rem'}}>₹{course.price}</span>}
        </div>
        <h6 className="fw-bold mb-1" style={{fontSize:'.95rem',lineHeight:1.3}}>{course.title}</h6>
        <p className="text-muted mb-2" style={{fontSize:'.8rem'}}>By {course.instructor?.name}</p>
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="star-rating" style={{fontSize:'.85rem'}}>{stars}</span>
          <span style={{fontSize:'.78rem',color:'#6b7280'}}>({course.avg_rating?.toFixed(1)}) · {course.total_students} students</span>
        </div>
        <div className="d-flex align-items-center gap-3 text-muted mb-3" style={{fontSize:'.78rem'}}>
          <span><i className="bi bi-play-circle me-1"></i>{course.total_lessons} lessons</span>
          <span><i className="bi bi-clock me-1"></i>{course.duration_hours}h</span>
          <span><i className="bi bi-bar-chart me-1"></i>{course.level}</span>
        </div>
        <Link to={`/courses/${course.slug}`} className="btn btn-outline-primary btn-sm w-100">View Course</Link>
      </div>
    </div>
  );
}
