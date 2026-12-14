import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './CollegeDashboard.css'
import { LayoutDashboard, Users, FileCheck, FolderKanban, Award, TrendingUp, Bell, Search, GraduationCap, ArrowUpRight, ShieldCheck, ChevronDown, ChevronRight, FileText, Home } from 'lucide-react'
import { getCollegeDashboard, getCollegeStudents, type StudentSummary } from '../api/skillbridge'

function CollegeDashboard() {
  const [search, setSearch] = useState('')
  const [studentsOpen, setStudentsOpen] = useState(true)
  const [stats, setStats] = useState<Record<string, number>>({})
  const [students, setStudents] = useState<StudentSummary[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getCollegeDashboard(), getCollegeStudents()]).then(([summary, records]) => {
      if (!active) return
      setStats(summary); setStudents(records); setError('')
    }).catch(err => { if (active) setError(err instanceof Error ? err.message : 'Could not load college dashboard.') })
    return () => { active = false }
  }, [])

  const filteredStudents = students.filter(student => `${student.full_name} ${student.department || ''} ${student.student_id}`.toLowerCase().includes(search.toLowerCase()))
  const statCards = [
    { title: 'Total Students', value: stats.student_count ?? 0, change: 'Registered at your institution', icon: Users },
    { title: 'Pending Verifications', value: stats.pending_verifications ?? 0, change: 'Needs attention', icon: FileCheck },
    { title: 'Verified Certificates', value: stats.verified_certificates ?? 0, change: 'Approved credentials', icon: ShieldCheck },
    { title: 'Student Projects', value: stats.project_count ?? 0, change: 'Submitted portfolios', icon: FolderKanban },
  ]
  const admin = JSON.parse(sessionStorage.getItem('skillbridge-user') || '{}') as { full_name?: string; organization_name?: string }

  return <div className="college-dashboard">
    <aside className="college-sidebar"><div className="college-brand"><div className="college-logo"><GraduationCap size={25} /></div><div><h2>SkillBridge</h2><span>COLLEGE PORTAL</span></div></div><div className="college-menu-label">ADMINISTRATION</div>
      <nav className="college-nav"><Link to="/college-dashboard" className="college-nav-link active"><LayoutDashboard size={19} />Dashboard</Link><div className="college-students-menu"><button type="button" className="college-nav-link college-students-toggle" onClick={() => setStudentsOpen(!studentsOpen)} aria-expanded={studentsOpen}><Users size={19} /><span>Students</span>{studentsOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}</button>{studentsOpen && <div className="college-submenu"><Link to="/college-students"><Users size={16} />Student Directory</Link><Link to="/college-projects"><FolderKanban size={16} />Projects</Link><Link to="/college-certificates"><FileText size={16} />Certificates</Link><Link to="/college-achievements"><Award size={16} />Achievements</Link></div>}</div><Link to="/college-verification" className="college-nav-link"><FileCheck size={19} />Verifications</Link></nav>
      <div className="college-sidebar-bottom"><Link to="/" className="college-nav-link"><Home size={19} />Back to Home</Link><div className="college-admin-card"><div className="college-admin-avatar">CA</div><div><strong>{admin.full_name || 'College Admin'}</strong><span>{admin.organization_name || 'Administrator'}</span></div></div></div>
    </aside>
    <main className="college-main"><header className="college-topbar"><div><span className="college-welcome">COLLEGE ADMINISTRATION</span><h1>College Dashboard</h1><p>Monitor student progress and manage verification activities.</p></div><div className="college-top-actions"><button className="college-icon-button" aria-label="Notifications"><Bell size={20} /></button><div className="college-top-avatar">CA</div></div></header>
      <section className="college-overview"><div><span>INSTITUTION OVERVIEW</span><h2>Welcome to your College Portal</h2><p>Live student skills, achievements and credentials for {admin.organization_name || 'your institution'}.</p></div><div className="college-overview-icon"><GraduationCap size={55} /></div></section>
      {error && <p role="alert" className="api-error">{error}</p>}
      <section className="college-stats">{statCards.map(stat => { const Icon = stat.icon; return <div className="college-stat-card" key={stat.title}><div className="college-stat-top"><div className="college-stat-icon"><Icon size={21} /></div><ArrowUpRight size={18} className="college-stat-arrow" /></div><p>{stat.title}</p><h2>{stat.value}</h2><span>{stat.change}</span></div> })}</section>
      <section className="college-content-grid"><div className="college-panel"><div className="college-panel-heading"><div><h2>Student Directory</h2><p>Live student records for your institution.</p></div><Link to="/college-students">View all</Link></div><div className="college-search"><Search size={18} /><input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} /></div><div className="college-student-list">{filteredStudents.slice(0, 6).map(student => <div className="college-student-row" key={student.user_id}><div className="college-student-avatar">{student.full_name.charAt(0)}</div><div className="college-student-info"><strong>{student.full_name}</strong><span>{student.department || 'Department not set'}</span></div><span className="college-status">{student.verified_certificate_count} verified</span></div>)}{filteredStudents.length === 0 && <p className="college-empty">No matching students found.</p>}</div></div>
        <div className="college-panel college-quick-panel"><div className="college-panel-heading"><div><h2>Quick Actions</h2><p>Manage your institution.</p></div></div><Link to="/college-verification" className="college-action"><div className="college-action-icon"><FileCheck size={21} /></div><div><strong>Review Verifications</strong><span>Review submitted credentials</span></div><ArrowUpRight size={18} /></Link><Link to="/college-students" className="college-action"><div className="college-action-icon"><Users size={21} /></div><div><strong>Manage Students</strong><span>View student profiles</span></div><ArrowUpRight size={18} /></Link><Link to="/college-achievements" className="college-action"><div className="college-action-icon"><Award size={21} /></div><div><strong>Review Achievements</strong><span>Check student achievements</span></div><ArrowUpRight size={18} /></Link></div>
      </section><section className="college-insight"><div className="college-insight-icon"><TrendingUp size={23} /></div><div><strong>Student Development Insights</strong><p>Track skills, projects and verified achievements to understand student development across your institution.</p></div></section>
    </main>
  </div>
}
export default CollegeDashboard
