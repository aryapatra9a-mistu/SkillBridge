import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './CollegeStudents.css'
import './CollegeVerification.css'
import { LayoutDashboard, Users, FileCheck, FolderKanban, Award, Search, ArrowLeft, GraduationCap, FileText, ChevronDown, ChevronRight, Home, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { getCollegeVerifications, reviewCollegeAchievement, reviewCollegeCertificate, getCollegeCertificateBlob } from '../api/skillbridge'

type Submission = { id: string; record_id: number; title: string; student: string; student_id: string; type: 'Certificate' | 'Achievement'; submitted_date: string | null; status: 'pending' | 'approved' | 'rejected' }
function CollegeVerification() {
  const [items, setItems] = useState<Submission[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [studentsOpen, setStudentsOpen] = useState(true)
  const [error, setError] = useState('')
  const load = async () => { try { setItems(await getCollegeVerifications()); setError('') } catch (err) { setError(err instanceof Error ? err.message : 'Could not load verification queue.') } }
  useEffect(() => { void load() }, [])
  const previewCertificate = async (item: Submission) => {
    try {
      const blob = await getCollegeCertificateBlob(item.record_id)
      const url = URL.createObjectURL(blob)
      const opened = window.open(url, '_blank')
      if (!opened) { URL.revokeObjectURL(url); setError('Please allow pop-ups to preview this certificate.'); return }
      window.setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not open certificate.') }
  }
  const review = async (item: Submission, status: 'approved' | 'rejected') => {
    try {
      if (item.type === 'Certificate') await reviewCollegeCertificate(item.record_id, status)
      else await reviewCollegeAchievement(item.record_id, status)
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update verification status.') }
  }
  const filtered = items.filter(item => `${item.title} ${item.student} ${item.student_id}`.toLowerCase().includes(search.toLowerCase()) && (!statusFilter || item.status === statusFilter) && (!typeFilter || item.type === typeFilter))
  const count = (status: string) => items.filter(item => item.status === status).length
  return <div className="college-students-page"><aside className="college-sidebar"><div className="college-brand"><div className="college-logo"><GraduationCap size={25} /></div><div><h2>SkillBridge</h2><span>COLLEGE PORTAL</span></div></div><div className="college-menu-label">ADMINISTRATION</div><nav className="college-nav"><Link to="/college-dashboard" className="college-nav-link"><LayoutDashboard size={19} />Dashboard</Link><div className="college-students-menu"><button type="button" className="college-nav-link college-students-toggle" onClick={() => setStudentsOpen(!studentsOpen)}><Users size={19} /><span>Students</span>{studentsOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}</button>{studentsOpen && <div className="college-submenu"><Link to="/college-students"><Users size={16} />Student Directory</Link><Link to="/college-projects"><FolderKanban size={16} />Projects</Link><Link to="/college-certificates"><FileText size={16} />Certificates</Link><Link to="/college-achievements"><Award size={16} />Achievements</Link></div>}</div><Link to="/college-verification" className="college-nav-link"><FileCheck size={19} />Verifications</Link></nav><div className="college-sidebar-bottom"><Link to="/" className="college-nav-link"><Home size={19} />Back to Home</Link></div></aside>
    <main className="college-students-main"><header className="college-students-header"><div><span className="college-students-label">COLLEGE ADMINISTRATION</span><h1>Verification Centre</h1><p>Review and manage student certificates and achievements.</p></div><Link to="/college-dashboard" className="college-back-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>
      {error && <p role="alert" className="api-error">{error}</p>}
      <section className="college-verification-stats"><div><Clock size={22} /><strong>{count('pending')}</strong><span>Pending</span></div><div><CheckCircle2 size={22} /><strong>{count('approved')}</strong><span>Approved</span></div><div><XCircle size={22} /><strong>{count('rejected')}</strong><span>Rejected</span></div><div><FileCheck size={22} /><strong>{items.length}</strong><span>Total</span></div></section>
      <section className="college-verification-panel"><div className="college-verification-heading"><div><h2>Submitted Records</h2><p>Only records belonging to your institution are shown.</p></div></div><div className="college-verification-filters"><div className="college-verification-search"><Search size={18} /><input placeholder="Search title, student or ID..." value={search} onChange={e => setSearch(e.target.value)} /></div><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="">All Status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select><select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}><option value="">All Types</option><option value="Certificate">Certificate</option><option value="Achievement">Achievement</option></select></div>
        <div className="college-verification-list">{filtered.map(item => <article className="college-verification-card" key={item.id}><div className="college-verification-card-top"><div className="college-verification-document-icon">{item.type === 'Certificate' ? <FileText size={22} /> : <Award size={22} />}</div><span className={`college-verification-status ${item.status}`}>{item.status}</span></div><span className="college-verification-type">{item.type}</span><h3>{item.title}</h3><div className="college-verification-student"><strong>{item.student}</strong><span>{item.student_id}</span></div><div className="college-verification-date">{item.submitted_date ? new Date(item.submitted_date).toLocaleDateString() : 'Date not available'}</div>{item.type === 'Certificate' && <button type="button" className="college-verification-preview" onClick={() => void previewCertificate(item)}>Preview certificate</button>}{item.status === 'pending' && <div className="college-verification-actions"><button onClick={() => void review(item, 'approved')}><CheckCircle2 size={16} />Approve</button><button onClick={() => void review(item, 'rejected')}><XCircle size={16} />Reject</button></div>}</article>)}</div>{filtered.length === 0 && <p className="college-verification-empty">No records match these filters.</p>}
      </section>
    </main>
  </div>
}
export default CollegeVerification
