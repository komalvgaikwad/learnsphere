import { useState, useEffect } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function Certificates() {
  const { user } = useAuth();
  const [certs, setCerts]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/certificates').then(r => { setCerts(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const printCert = (cert) => {
    const w = window.open('', '_blank');
    w.document.write(`
      <html><head><title>Certificate — ${cert.course?.title}</title>
      <style>
        body { font-family: Georgia, serif; margin: 0; padding: 40px; background: #fff; }
        .cert { border: 8px double #6C3EB8; border-radius: 16px; padding: 60px; text-align: center; max-width: 780px; margin: auto; }
        .logo { font-size: 2rem; font-weight: 800; color: #6C3EB8; margin-bottom: 8px; }
        .logo span { color: #F4A20A; }
        h1 { font-size: 2.5rem; color: #1a1a2e; margin: 24px 0 8px; }
        .name { font-size: 2rem; color: #6C3EB8; font-style: italic; border-bottom: 2px solid #6C3EB8; display: inline-block; padding-bottom: 4px; margin: 16px 0; }
        .course { font-size: 1.2rem; color: #374151; margin: 16px 0; }
        .cert-num { font-size: .8rem; color: #9ca3af; margin-top: 32px; }
        .date { font-size: .9rem; color: #6b7280; }
        @media print { body { padding: 0; } }
      </style></head><body>
      <div class="cert">
        <div class="logo">Learn<span>Sphere</span></div>
        <p style="color:#6b7280;font-size:.9rem">Certificate of Completion</p>
        <h1>This certifies that</h1>
        <div class="name">${user?.name}</div>
        <div class="course">has successfully completed</div>
        <h2 style="color:#1a1a2e;margin:12px 0">${cert.course?.title}</h2>
        <div class="date">Completed on ${new Date(cert.completed_at || cert.enrolled_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
        <div class="cert-num">Certificate No: ${cert.certificate_number}</div>
      </div>
      <script>window.onload=()=>window.print();</script>
      </body></html>
    `);
    w.document.close();
  };

  return (
    <div>
      <div className="ls-sidebar"><Sidebar /></div>
      <div className="ls-main">
        <div className="ls-topbar">
          <span className="ls-topbar-title"><i className="bi bi-award me-2"></i>My Certificates</span>
        </div>
        <div className="ls-page">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
          ) : certs.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-award d-block mb-3" style={{fontSize:'4rem', color:'#d1d5db'}}></i>
              <h5 className="text-muted">No certificates yet</h5>
              <p className="text-muted" style={{fontSize:'.9rem'}}>Complete a course to earn your first certificate.</p>
            </div>
          ) : (
            <div className="row g-4">
              {certs.map(cert => (
                <div key={cert.id} className="col-md-6 col-lg-4">
                  <div className="certificate-card p-4 h-100">
                    <div className="text-center mb-4">
                      <i className="bi bi-award-fill d-block mb-2" style={{fontSize:'3rem', color:'#F4A20A'}}></i>
                      <div style={{fontSize:'.72rem', color:'#9ca3af', textTransform:'uppercase', letterSpacing:'.1em'}}>Certificate of Completion</div>
                    </div>
                    <div className="text-center mb-3">
                      <div style={{fontSize:'1.1rem', fontWeight:700, color:'#1a1a2e'}}>{cert.course?.title}</div>
                      <div className="text-muted mt-1" style={{fontSize:'.82rem'}}>Awarded to <strong>{user?.name}</strong></div>
                    </div>
                    <div className="text-center mb-4">
                      <span className="badge" style={{background:'#EDE7F6', color:'var(--primary)', fontSize:'.75rem'}}>
                        {cert.certificate_number}
                      </span>
                    </div>
                    <button className="btn btn-primary w-100 btn-sm" onClick={() => printCert(cert)}>
                      <i className="bi bi-download me-2"></i>Download / Print
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
