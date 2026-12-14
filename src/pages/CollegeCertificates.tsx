import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react'
import './CollegeStudents.css'
import './CollegeCertificates.css'
import { getCollegeCertificates } from '../api/skillbridge'

type Item = { id: number; student_id: string; student_name: string; title: string; issuer: string; issue_date: string | null; original_filename: string; verification_status: string; verification_note?: string | null }
function CollegeCertificates() {
  const [items, setItems] = useState<Item[]>([])
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { getCollegeCertificates().then(setItems).catch(err => setError(err instanceof Error ? err.message : 'Could not load certificates.')) }, [])
  const filtered = items.filter(item => !status || item.verification_status === status)
  return <main className="college-students-main"><header className="college-students-header"><div><span className="college-students-label">COLLEGE ADMINISTRATION</span><h1>Student Certificates</h1><p>Review certificate records and their verification status.</p></div><Link to="/college-dashboard" className="college-back-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>{error && <p role="alert">{error}</p>}<section className="college-students-panel"><div className="college-student-filters"><h2>{items.length} Certificates</h2><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All Status</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div><div className="college-certificate-grid">{filtered.map(item => <article className="college-certificate-card" key={item.id}><FileText size={25} /><h3>{item.title}</h3><p>{item.student_name} · {item.student_id}</p><p>Issuer: {item.issuer}</p><p>{item.original_filename}</p><span><ShieldCheck size={15} /> {item.verification_status}</span>{item.verification_note && <p>{item.verification_note}</p>}</article>)}</div>{filtered.length === 0 && <p>No certificates found.</p>}</section></main>
}
export default CollegeCertificates
