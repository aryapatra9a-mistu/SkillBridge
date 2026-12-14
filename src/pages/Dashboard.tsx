
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Dashboard.css'
import {
  LayoutDashboard, UserRound, BrainCircuit, Award, Bell, ArrowRight, TrendingUp,
  FolderKanban, FileText, Home, BookOpen,
} from 'lucide-react'
import { getAchievements, getCertificates, getCareerMatches, getProjects, getStudentProfile } from '../api/skillbridge'

type DashboardStats = {
  profileCompletion: number
  projectCount: number
  achievementCount: number
  certificateCount: number
  careerMatchCount: number
}
const initialStats: DashboardStats = {
  profileCompletion: 0, projectCount: 0, achievementCount: 0,
  certificateCount: 0, careerMatchCount: 0,
}

function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>(initialStats)

  useEffect(() => {
    let active = true
    const updateDashboard = async () => {
      try {
        const [profileResult, projects, achievements, certificates, matches] = await Promise.all([
          getStudentProfile(), getProjects(), getAchievements(), getCertificates(), getCareerMatches(),
        ])
        const user = JSON.parse(sessionStorage.getItem('skillbridge-user') || '{}') as { full_name?: string; email?: string }
        const profile = profileResult.profile
        const fields = [user.full_name, user.email, profile?.phone, profile?.location, profile?.bio,
          profile?.college, profile?.department, profile?.course, profile?.year,
          profile?.skills?.length ? profile.skills.join(',') : '']
        const profileCompletion = Math.round(fields.filter(value => String(value || '').trim()).length / 10 * 100)
        if (!active) return
        setStats({ profileCompletion, projectCount: projects.length, achievementCount: achievements.length,
          certificateCount: certificates.length, careerMatchCount: matches.matches.length })
      } catch {
        if (active) setStats(initialStats)
      }
    }
    void updateDashboard()
    window.addEventListener('skillbridge-profile-updated', updateDashboard)
    window.addEventListener('skillbridge-projects-updated', updateDashboard)
    window.addEventListener('skillbridge-achievements-updated', updateDashboard)
    window.addEventListener('skillbridge-certificates-updated', updateDashboard)
    return () => {
      active = false
      window.removeEventListener('skillbridge-profile-updated', updateDashboard)
      window.removeEventListener('skillbridge-projects-updated', updateDashboard)
      window.removeEventListener('skillbridge-achievements-updated', updateDashboard)
      window.removeEventListener('skillbridge-certificates-updated', updateDashboard)
    }
  }, [])

  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <h2>
          Skill<span>Bridge</span>
        </h2>

        <p className="sidebar-label">MENU</p>

        <Link className="sidebar-active" to="/dashboard">
          <LayoutDashboard size={19} />
          Dashboard
        </Link>

        <Link to="/profile">
          <UserRound size={19} />
          My Profile
        </Link>

        <Link to="/projects">
          <FolderKanban size={19} />
          My Projects
        </Link>

        <Link to="/career-match">
          <BrainCircuit size={19} />
          Career Match
        </Link>

        <Link to="/interview-prep">
          <FileText size={19} />
          Interview Preparation
        </Link>

        <Link to="/learning-content">
          <BookOpen size={19} />
          Learning Library
        </Link>

        <Link to="/achievements">
          <Award size={19} />
          Achievements
        </Link>

        <Link to="/certificates">
          <FileText size={19} />
          My Certificates
        </Link>

                <div className="sidebar-bottom">

  <Link to="/" className="sidebar-home-link">
    <Home size={19} />
    Back to Home
  </Link>
</div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <p>STUDENT WORKSPACE</p>
            <h1>Welcome to SkillBridge!</h1>
            <span>
              Your journey from skills to opportunities starts here.
            </span>
          </div>

          <button className="notification-btn" type="button">
            <Bell size={20} />
          </button>
        </header>

        {/* BANNER */}
        <section className="dashboard-banner">
          <div>
            <span>YOUR CAREER JOURNEY</span>

            <h2>Build skills. Prove your potential.</h2>

            <p>
              Complete your profile and discover opportunities
              that match your abilities.
            </p>

            <Link to="/profile" className="dashboard-action-link">
              Complete Profile <ArrowRight size={16} />
            </Link>
          </div>

          <BrainCircuit size={85} />
        </section>

        {/* DYNAMIC STATISTICS */}
        <section className="dashboard-stats">

          <div className="dashboard-card">
            <UserRound />
            <p>Profile Completion</p>
            <h2>{stats.profileCompletion}%</h2>
            <span>Based on 10 important fields</span>
          </div>

          <div className="dashboard-card">
            <FolderKanban />
            <p>Projects Added</p>
            <h2>{stats.projectCount}</h2>
            <span>Your saved projects</span>
          </div>

          <div className="dashboard-card">
            <Award />
            <p>Achievements Added</p>
            <h2>{stats.achievementCount}</h2>
            <span>Your saved achievements</span>
          </div>

          <div className="dashboard-card">
            <FileText />
            <p>Certificates Added</p>
            <h2>{stats.certificateCount}</h2>
            <span>Your uploaded certificates</span>
          </div>

          <div className="dashboard-card">
            <TrendingUp />
            <p>Potential Career Matches</p>
            <h2>{stats.careerMatchCount}</h2>
            <span>Ranked from your mapped skills</span>
          </div>

        </section>

        {/* LOWER SECTIONS */}
        <section className="dashboard-lower">

          <div className="dashboard-panel">
            <h3>Build Your Student Portfolio</h3>

            <p>
              Add your skills, projects, achievements and
              certificates to showcase your potential.
            </p>

            <Link to="/profile" className="dashboard-action-link">
              Build My Profile <ArrowRight size={15} />
            </Link>
          </div>

          <div className="dashboard-panel">
            <h3>Career Match & Learning</h3>

            <p>
              Discover suitable career paths, identify missing
              skills, explore learning roadmaps and find relevant
              jobs and internships.
            </p>

            <Link
              to="/career-match"
              className="dashboard-action-link"
            >
              Explore Career Matches <ArrowRight size={15} />
            </Link>
          </div>

        </section>
      </main>
    </div>
  )
}

export default Dashboard
