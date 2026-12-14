
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getSavedStudents, searchRecruiterStudents } from '../api/skillbridge'
import {
  LayoutDashboard,
  Search,
  Bookmark,
  Users,
  GraduationCap,
  ArrowUpRight,
  BriefcaseBusiness,
  ShieldCheck,
  Bell,
  Home,
} from 'lucide-react'
import './RecruiterDashboard.css'

function RecruiterDashboard() {
  const [studentCount, setStudentCount] = useState(0)
  const [collegeCount, setCollegeCount] = useState(0)
  const [savedCount, setSavedCount] = useState(0)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([searchRecruiterStudents(), getSavedStudents()]).then(([students, saved]) => {
      setStudentCount(students.length)
      setCollegeCount(new Set(students.map(student => student.college).filter(Boolean)).size)
      setSavedCount(saved.length)
    }).catch(err => setError(err instanceof Error ? err.message : 'Could not load recruiter dashboard.'))
  }, [])
  const recruiter = JSON.parse(sessionStorage.getItem('skillbridge-user') || '{}') as { full_name?: string; organization_name?: string }
  return (
    <div className="recruiter-layout">

      <aside className="recruiter-sidebar">
        <Link to="/" className="recruiter-brand">
          <span className="recruiter-brand-icon">
            <BriefcaseBusiness size={24} />
          </span>
          <span>Skill<span>Bridge</span></span>
        </Link>

        <div className="recruiter-sidebar-label">
          RECRUITER WORKSPACE
        </div>

        <nav className="recruiter-nav">
          <Link
            to="/recruiter-dashboard"
            className="recruiter-nav-link active"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            to="/recruiter-find-students"
            className="recruiter-nav-link"
          >
            <Search size={19} />
            Find Students
          </Link>

          <Link
            to="/recruiter-saved-students"
            className="recruiter-nav-link"
          >
            <Bookmark size={19} />
            Saved Students
          </Link>
        </nav>

        <div className="recruiter-sidebar-bottom">
          <Link to="/" className="recruiter-nav-link">
            <Home size={19} />
            Back to Home
          </Link>

          <div className="recruiter-user">
            <div className="recruiter-avatar">R</div>
            <div>
              <strong>{recruiter.full_name || 'Recruiter'}</strong>
              <small>{recruiter.organization_name || 'Recruiter Account'}</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="recruiter-main">

        <header className="recruiter-topbar">
          <div>
            <span className="recruiter-eyebrow">
              RECRUITER WORKSPACE
            </span>
            <h1>Recruiter Dashboard</h1>
            <p>Discover talented students and connect with future professionals.</p>
          </div>

          <div className="recruiter-topbar-actions">
            <button className="recruiter-icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="recruiter-top-avatar">R</div>
          </div>
        </header>

        <section className="recruiter-welcome">
          <div>
            <span className="recruiter-welcome-tag">
              <ShieldCheck size={15} />
              TALENT DISCOVERY
            </span>
            <h2>Find the right talent for your team.</h2>
            <p>
              Explore student profiles from different colleges,
              review their achievements and connect with promising candidates.
            </p>

            <Link
              to="/recruiter-find-students"
              className="recruiter-primary-button"
            >
              <Search size={17} />
              Find Students
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="recruiter-welcome-art">
            <div className="recruiter-art-circle">
              <Users size={65} />
            </div>
            <span className="recruiter-art-star">✦</span>
            <span className="recruiter-art-dot" />
          </div>
        </section>

        <section className="recruiter-stats">
          <div className="recruiter-stat-card">
            <div className="recruiter-stat-icon purple">
              <GraduationCap size={22} />
            </div>
            <span>Available Colleges</span>
            <h3>{collegeCount}</h3>
            <small>Colleges with student profiles</small>
          </div>

          <div className="recruiter-stat-card">
            <div className="recruiter-stat-icon blue">
              <Users size={22} />
            </div>
            <span>Student Profiles</span>
            <h3>{studentCount}</h3>
            <small>Live student profiles</small>
          </div>

          <div className="recruiter-stat-card">
            <div className="recruiter-stat-icon pink">
              <Bookmark size={22} />
            </div>
            <span>Saved Students</span>
            <h3>{savedCount}</h3>
            <small>Students in your shortlist</small>
          </div>
        </section>

        <section className="recruiter-section-heading">
          <div>
            <h2>Your workspace</h2>
            <p>Everything you need to discover and shortlist talent.</p>
          </div>
        </section>

        <section className="recruiter-action-grid">

          <Link
            to="/recruiter-find-students"
            className="recruiter-action-card"
          >
            <div className="recruiter-action-icon">
              <Search size={25} />
            </div>
            <h3>Find Students</h3>
            <p>
              Search colleges and explore student profiles,
              ratings, certificates, projects and achievements.
            </p>
            <span>
              Explore students <ArrowUpRight size={17} />
            </span>
          </Link>

          <Link
            to="/recruiter-saved-students"
            className="recruiter-action-card"
          >
            <div className="recruiter-action-icon saved">
              <Bookmark size={25} />
            </div>
            <h3>Saved Students</h3>
            <p>
              Revisit your shortlisted students and see
              their names and associated college details.
            </p>
            <span>
              View saved students <ArrowUpRight size={17} />
            </span>
          </Link>

        </section>

        {error && <div className="recruiter-demo-note" role="alert">{error}</div>}

      </main>
    </div>
  )
}

export default RecruiterDashboard