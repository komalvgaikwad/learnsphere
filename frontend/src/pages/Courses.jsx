import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import CourseCard from '../components/shared/CourseCard';
import api from '../api/axios';

export default function Courses() {
  const [courses,    setCourses]    = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta,       setMeta]       = useState({});
  const [loading,    setLoading]    = useState(true);
  const [params,     setParams]     = useSearchParams();

  const filters = {
    search:      params.get('search')      || '',
    category_id: params.get('category_id') || '',
    level:       params.get('level')       || '',
    free:        params.get('free')        || '',
    page:        params.get('page')        || 1,
  };

  const setFilter = (key, val) => {
    const p = new URLSearchParams(params);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setParams(p);
  };

  useEffect(() => {
    setLoading(true);
    api.get('/courses', { params: filters }).then(r => {
      setCourses(r.data.data);
      setMeta(r.data.meta || {});
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [params.toString()]);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data));
  }, []);

  return (
    <div>
      <Navbar />
      <div style={{background:'linear-gradient(135deg,#1a1a2e,#6C3EB8)',padding:'40px 0'}}>
        <div className="container text-white text-center">
          <h2 className="fw-800 mb-3">Explore All Courses</h2>
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="input-group">
                <input className="form-control form-control-lg" placeholder="Search courses..." value={filters.search} onChange={e=>setFilter('search',e.target.value)}/>
                <span className="input-group-text"><i className="bi bi-search"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          {/* Filters sidebar */}
          <div className="col-lg-3">
            <div className="ls-card p-4">
              <h6 className="fw-bold mb-3">Filters</h6>

              <div className="mb-4">
                <div className="fw-semibold mb-2" style={{fontSize:'.85rem'}}>Category</div>
                {categories.map(c => (
                  <div key={c.id} className="form-check">
                    <input className="form-check-input" type="radio" name="category" id={`cat-${c.id}`} checked={filters.category_id==c.id} onChange={()=>setFilter('category_id',c.id)}/>
                    <label className="form-check-label" htmlFor={`cat-${c.id}`} style={{fontSize:'.85rem'}}>{c.name}</label>
                  </div>
                ))}
                {filters.category_id && <button className="btn btn-link btn-sm p-0 mt-1" onClick={()=>setFilter('category_id','')}>Clear</button>}
              </div>

              <div className="mb-4">
                <div className="fw-semibold mb-2" style={{fontSize:'.85rem'}}>Level</div>
                {['beginner','intermediate','advanced'].map(l => (
                  <div key={l} className="form-check">
                    <input className="form-check-input" type="radio" name="level" id={`lvl-${l}`} checked={filters.level===l} onChange={()=>setFilter('level',l)}/>
                    <label className="form-check-label" htmlFor={`lvl-${l}`} style={{fontSize:'.85rem',textTransform:'capitalize'}}>{l}</label>
                  </div>
                ))}
                {filters.level && <button className="btn btn-link btn-sm p-0 mt-1" onClick={()=>setFilter('level','')}>Clear</button>}
              </div>

              <div className="mb-4">
                <div className="fw-semibold mb-2" style={{fontSize:'.85rem'}}>Price</div>
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="free-only" checked={filters.free==='true'} onChange={e=>setFilter('free',e.target.checked?'true':'')}/>
                  <label className="form-check-label" htmlFor="free-only" style={{fontSize:'.85rem'}}>Free Only</label>
                </div>
              </div>

              <button className="btn btn-outline-secondary btn-sm w-100" onClick={()=>setParams({})}>Reset All Filters</button>
            </div>
          </div>

          {/* Course grid */}
          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div style={{fontSize:'.9rem',color:'#6b7280'}}>{meta.total || 0} courses found</div>
              <select className="form-select form-select-sm" style={{width:'auto'}} value={params.get('sort')||'popular'} onChange={e=>setFilter('sort',e.target.value)}>
                <option value="popular">Most Popular</option>
                <option value="newest">Newest</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
            ) : courses.length === 0 ? (
              <div className="text-center py-5 text-muted"><i className="bi bi-search d-block mb-3" style={{fontSize:'3rem'}}></i>No courses found. Try different filters.</div>
            ) : (
              <div className="row g-4">
                {courses.map(c => <div key={c.id} className="col-md-6 col-xl-4"><CourseCard course={c} /></div>)}
              </div>
            )}

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="d-flex justify-content-center mt-4 gap-2">
                {Array.from({length:meta.last_page},(_, i)=>i+1).map(p=>(
                  <button key={p} className={`btn btn-sm ${meta.current_page===p?'btn-primary':'btn-outline-secondary'}`} onClick={()=>setFilter('page',p)}>{p}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
