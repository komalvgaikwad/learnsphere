import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import CourseCard from '../components/shared/CourseCard';
import api from '../api/axios';

export default function Home() {
  const [courses, setCourses]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([api.get('/courses?sort=popular'), api.get('/categories')]).then(([c, cat]) => {
      setCourses(c.data.data.slice(0, 6));
      setCategories(cat.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <Navbar />

      {/* Hero */}
      <section className="hero-section d-flex align-items-center text-white px-4 py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark mb-3" style={{fontSize:'.8rem'}}>🚀 New courses every week</span>
              <h1 className="fw-800 display-5 mb-4" style={{lineHeight:1.15}}>
                Learn Without Limits.<br/>
                <span style={{color:'#F4A20A'}}>Build Real Skills.</span>
              </h1>
              <p style={{fontSize:'1.05rem',opacity:.85,maxWidth:520}}>
                Expert-led courses in web development, data science, and more. 
                Track your progress, earn certificates, and land your dream job.
              </p>
              <div className="d-flex gap-3 mt-4 flex-wrap">
                <Link to="/courses"  className="btn btn-warning fw-semibold px-4 py-2">Browse Courses</Link>
                <Link to="/register" className="btn btn-outline-light fw-semibold px-4 py-2">Start for Free</Link>
              </div>
              <div className="d-flex gap-4 mt-4" style={{fontSize:'.82rem',opacity:.75}}>
                <span><i className="bi bi-people me-1"></i>1,300+ Students</span>
                <span><i className="bi bi-collection-play me-1"></i>5 Courses</span>
                <span><i className="bi bi-award me-1"></i>Certificates</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-5 bg-white">
        <div className="container">
          <h2 className="section-title mb-4">Browse Categories</h2>
          <div className="row g-3">
            {categories.map(c => (
              <div key={c.id} className="col-6 col-md-4 col-lg-2">
                <Link to={`/courses?category=${c.id}`} className="text-decoration-none">
                  <div className="ls-card p-3 text-center h-100">
                    <i className={`bi ${c.icon} d-block mb-2`} style={{fontSize:'1.8rem',color:'var(--primary)'}}></i>
                    <div style={{fontSize:'.82rem',fontWeight:600,color:'#1a1a2e'}}>{c.name}</div>
                    <div style={{fontSize:'.72rem',color:'#6b7280'}}>{c.courses_count} courses</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-title mb-0">Popular Courses</h2>
            <Link to="/courses" className="btn btn-outline-primary btn-sm">View All</Link>
          </div>
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
          ) : (
            <div className="row g-4">
              {courses.map(c => (
                <div key={c.id} className="col-md-6 col-lg-4">
                  <CourseCard course={c} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-5" style={{background:'linear-gradient(135deg,var(--primary-dark),var(--primary))'}}>
        <div className="container text-center text-white">
          <h2 className="fw-800 mb-3">Ready to Start Learning?</h2>
          <p style={{opacity:.85}}>Join thousands of students building real-world skills today.</p>
          <Link to="/register" className="btn btn-warning fw-semibold px-5 py-2 mt-2">Get Started — It's Free</Link>
        </div>
      </section>

      <footer className="bg-dark text-white py-4 text-center" style={{fontSize:'.82rem',opacity:.8}}>
        © {new Date().getFullYear()} LearnSphere. Built with Laravel + React.js
      </footer>
    </div>
  );
}
