import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './CollegeStudents.css'
import { LayoutDashboard, Users, FileCheck, FolderKanban, Award, Search, ArrowLeft, GraduationCap, ChevronDown, ChevronRight, Home } from 'lucide-react'
import { getCollegeStudents, type StudentSummary } from '../api/skillbridge'

function CollegeStudents() {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [students, setStudents] = useState<StudentSummary[]>([])
  const [studentsOpen, setStudentsOpen] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    getCollegeStudents({ q: search || undefined, department: department || undefined }).then(result => {
      if (!active) return
      setStudents(result); setError('')
    }).catch(err => { if (active) setError(err instanceof Error ? err.message : 'Could not load students.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [search, department])

  const departments = [...new Set(students.map(student => student.department).filter((value): value is string => Boolean(value)))].sort()

  return <div className="college-students-page">
    <aside className="college-sidebar"><div className="college-brand"><div className="college-logo"><GraduationCap size={25} /></div><div><h2>SkillBridge</h2><span>COLLEGE PORTAL</span></div></div><div className="college-menu-label">ADMINISTRATION</div><nav className="college-nav"><Link to="/college-dashboard" className="college-nav-link"><LayoutDashboard size={19} />Dashboard</Link><div className="college-students-menu"><button type="button" className="college-nav-link college-students-toggle" onClick={() => setStudentsOpen(!studentsOpen)} aria-expanded={studentsOpen}><Users size={19} /><span>Students</span>{studentsOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}</button>{studentsOpen && <div className="college-submenu"><Link to="/college-students" className="college-submenu-active"><Users size={16} />Student Directory</Link><Link to="/college-projects"><FolderKanban size={16} />Projects</Link><Link to="/college-certificates"><FileCheck size={16} />Certificates</Link><Link to="/college-achievements"><Award size={16} />Achievements</Link></div>}</div><Link to="/college-verification" className="college-nav-link"><FileCheck size={19} />Verifications</Link></nav><div className="college-sidebar-bottom"><Link to="/" className="college-nav-link"><Home size={19} />Back to Home</Link></div></aside>
    <main className="college-students-main"><header className="college-students-header"><div><span className="college-students-label">COLLEGE ADMINISTRATION</span><h1>Student Directory</h1><p>Find students and access their SkillBridge portfolios.</p></div><Link to="/college-dashboard" className="college-back-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>
      {error && <p role="alert" className="api-error">{error}</p>}
      <section className="college-student-summary"><div><span>Total Students</span><h2>{students.length}</h2></div><div><span>Departments</span><h2>{departments.length}</h2></div><div><span>Search Results</span><h2>{students.length}</h2></div></section>
      <section className="college-students-panel"><div className="college-students-panel-heading"><div><h2>Find a Student</h2><p>Search using a name, email address or Student ID.</p></div><span className="college-record-count">{students.length} records</span></div><div className="college-student-filters"><div className="college-student-search"><Search size={18} /><input placeholder="Enter Student ID, name or email..." value={search} onChange={e => setSearch(e.target.value)} /></div><select value={department} onChange={e => setDepartment(e.target.value)}><option value="">All Departments</option>{departments.map(item => <option key={item}>{item}</option>)}</select></div>
        <div className="college-student-table-wrapper"><table className="college-student-table"><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>DEPARTMENT</th><th>YEAR</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{loading ? <tr><td colSpan={6}>Loading students...</td></tr> : students.map(student => <tr key={student.user_id}><td>{student.full_name}<small>{student.email}</small></td><td>{student.institution_student_id || student.student_id}</td><td>{student.department || '—'}</td><td>{student.year || '—'}</td><td>{student.verified_certificate_count} verified credentials</td><td><Link to={`/college-student/${student.student_id}`}>View Portfolio</Link></td></tr>)}</tbody></table>{!loading && students.length === 0 && <p className="college-empty">No students found for your institution.</p>}</div>
      </section>
    </main>
  </div>
}
export default CollegeStudents
