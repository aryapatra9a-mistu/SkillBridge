import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GraduationCap, LayoutDashboard, Users, FileCheck, FolderKanban, Award, FileText, Home, ArrowLeft, Star, MapPin, Mail, Code, ShieldCheck } from 'lucide-react'
import './CollegeStudentPortfolio.css'
import { getCollegePortfolio, getCollegeStudentRating, rateCollegeStudent } from '../api/skillbridge'

type Portfolio = {
  student: { student_id: string; full_name: string; email: string; department?: string | null; year?: string | null; college?: string | null; skills: string[] }
  profile: { bio?: string | null; location?: string | null; college?: string | null; linkedin?: string | null; github?: string | null }
  projects: Array<{ id: number; title: string; description: string; technologies: string[]; github_url?: string | null; demo_url?: string | null }>
  certificates: Array<{ id: number; title: string; issuer: string; issue_date?: string | null; verification_status: string }>
  achievements: Array<{ id: number; title: string; description?: string | null; category: string; achieved_on?: string | null; verification_status: string }>
}
function CollegeStudentPortfolio() {
  const { studentId = '' } = useParams<{ studentId: string }>()
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [rating, setRating] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getCollegePortfolio(studentId), getCollegeStudentRating(studentId)]).then(([data, review]) => {
      if (!active) return
      setPortfolio(data as Portfolio)
      setRating(review.rating || 0)
      setFeedback(review.review || '')
    }).catch(err => { if (active) setError(err instanceof Error ? err.message : 'Could not load student portfolio.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [studentId])

  const saveRating = async () => {
    if (!rating) return
    try { await rateCollegeStudent(studentId, rating, feedback); setSaved(true); setError('') }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save evaluation.') }
  }
  const student = portfolio?.student
  const profile = portfolio?.profile

  return <div className="college-portfolio-page">
    <aside className="college-sidebar"><div className="college-brand"><div className="college-logo"><GraduationCap size={25} /></div><div><h2>SkillBridge</h2><span>COLLEGE PORTAL</span></div></div><div className="college-menu-label">ADMINISTRATION</div><nav className="college-nav"><Link to="/college-dashboard" className="college-nav-link"><LayoutDashboard size={19} />Dashboard</Link><Link to="/college-students" className="college-nav-link active"><Users size={19} />Students</Link><Link to="/college-verification" className="college-nav-link"><FileCheck size={19} />Verifications</Link></nav><div className="college-sidebar-bottom"><Link to="/" className="college-nav-link"><Home size={19} />Back to Home</Link></div></aside>
    <main className="college-portfolio-main"><header className="college-portfolio-header"><div><span>COLLEGE ADMINISTRATION</span><h1>Student Portfolio</h1><p>Review student profiles, credentials and development.</p></div><Link to="/college-students" className="portfolio-back-link"><ArrowLeft size={16} />Back to Students</Link></header>
      {error && <p role="alert" className="api-error">{error}</p>}
      {loading ? <p>Loading student portfolio...</p> : !portfolio || !student ? <section className="portfolio-not-found"><Users size={40} /><h2>Student Not Found</h2><p>We couldn't find a student record for {studentId}.</p><Link to="/college-students">Return to Student Directory</Link></section> : <>
        <section className="portfolio-profile"><div className="portfolio-avatar">{student.full_name.charAt(0)}</div><div className="portfolio-profile-info"><span className="portfolio-id">STUDENT ID: {student.student_id}</span><h2>{student.full_name}</h2><p>{student.department || 'Department not set'} · {student.year || 'Year not set'}</p><div className="portfolio-meta"><span><Mail size={15} />{student.email}</span><span><MapPin size={15} />{profile?.location || 'Location not set'}</span></div></div><div className="portfolio-profile-status"><ShieldCheck size={17} />Live Profile</div></section>
        <section className="portfolio-section"><div className="portfolio-section-heading"><GraduationCap size={21} /><h2>About Student</h2></div><p className="portfolio-bio">{profile?.bio || 'No biography provided.'}</p><p className="portfolio-college-name"><strong>Institution:</strong> {profile?.college || student.college || 'Not specified'}</p></section>
        <section className="portfolio-section"><div className="portfolio-section-heading"><Code size={21} /><h2>Skills</h2></div><div className="portfolio-skills">{student.skills.map(skill => <span key={skill}>{skill}</span>)}</div></section>
        <section className="portfolio-section"><div className="portfolio-section-heading"><FolderKanban size={21} /><h2>Projects ({portfolio.projects.length})</h2></div>{portfolio.projects.length ? <div className="portfolio-item-grid">{portfolio.projects.map(project => <article className="portfolio-item" key={project.id}><FolderKanban size={21} /><h3>{project.title}</h3><p>{project.description}</p><span>{project.technologies.join(', ')}</span>{project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">GitHub</a>}{project.demo_url && <a href={project.demo_url} target="_blank" rel="noreferrer">Demo</a>}</article>)}</div> : <p className="portfolio-empty">No projects added yet.</p>}</section>
        <section className="portfolio-section"><div className="portfolio-section-heading"><FileText size={21} /><h2>Certificates ({portfolio.certificates.length})</h2></div>{portfolio.certificates.length ? <div className="portfolio-list">{portfolio.certificates.map(item => <div className="portfolio-list-item" key={item.id}><div className="portfolio-list-icon"><FileText size={20} /></div><div><h3>{item.title}</h3><p>{item.issuer}</p><span>{item.issue_date || 'Date not set'} · {item.verification_status}</span></div></div>)}</div> : <p className="portfolio-empty">No certificates added yet.</p>}</section>
        <section className="portfolio-section"><div className="portfolio-section-heading"><Award size={21} /><h2>Achievements ({portfolio.achievements.length})</h2></div>{portfolio.achievements.length ? <div className="portfolio-list">{portfolio.achievements.map(item => <div className="portfolio-list-item" key={item.id}><div className="portfolio-list-icon"><Award size={20} /></div><div><h3>{item.title}</h3><p>{item.description}</p><span>{item.achieved_on || 'Date not set'} · {item.verification_status}</span></div></div>)}</div> : <p className="portfolio-empty">No achievements added yet.</p>}</section>
        <section className="portfolio-rating-section"><div className="portfolio-section-heading"><Star size={21} /><h2>Portfolio Evaluation</h2></div><p>Rate the student's portfolio based on the quality of their work and the information presented.</p><div className="portfolio-stars">{[1,2,3,4,5].map(value => <button type="button" key={value} onClick={() => { setRating(value); setSaved(false) }} aria-label={`Rate ${value} out of 5`} className={value <= rating ? 'selected' : ''}><Star size={27} fill={value <= rating ? 'currentColor' : 'none'} /></button>)}<span>{rating ? `${rating}/5` : 'Not rated'}</span></div><label htmlFor="portfolio-feedback">Administrator Feedback</label><textarea id="portfolio-feedback" placeholder="Write constructive feedback..." value={feedback} onChange={e => { setFeedback(e.target.value); setSaved(false) }} rows={4} /><button type="button" className="portfolio-save-rating" onClick={() => void saveRating()} disabled={!rating}>Save Evaluation</button>{saved && <p className="portfolio-saved-message">Evaluation saved to the SkillBridge database.</p>}</section>
      </>}
    </main>
  </div>
}
export default CollegeStudentPortfolio
