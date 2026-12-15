
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Search,
  Bookmark,
  Home,
  GraduationCap,
  ArrowLeft,
  Users,
  Star,
  FolderKanban,
  Award,
  FileCheck,
  Building2,
} from 'lucide-react'

import './RecruiterFindStudents.css'

import {
  saveRecruiterStudent,
  searchRecruiterStudents,
  getSavedStudents,
  type StudentSummary,
} from '../api/skillbridge'

function RecruiterFindStudents() {
  const [students, setStudents] = useState<StudentSummary[]>([])
  const [savedIds, setSavedIds] = useState<string[]>([])

  const [studentSearch, setStudentSearch] = useState('')
  const [department, setDepartment] = useState('')
  const [college, setCollege] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [year, setYear] = useState('')
  const [sortBy, setSortBy] = useState('rating')

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)

    try {
      const [records, saved] = await Promise.all([
        searchRecruiterStudents({
          q: studentSearch.trim() || undefined,
          department: department || undefined,
          college: college || undefined,
          skill: skillFilter.trim() || undefined,
          year: year || undefined,
          sort_by: sortBy,
        }),
        getSavedStudents(),
      ])

      setStudents(records)
      setSavedIds(saved.map(item => item.student_id))
      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load student profiles. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [studentSearch, department, college, skillFilter, year, sortBy])

  const save = async (student: StudentSummary) => {
    if (savedIds.includes(student.student_id)) return

    setSavingId(student.student_id)

    try {
      await saveRecruiterStudent(student.student_id)

      setSavedIds(previous =>
        [...new Set([...previous, student.student_id])]
      )

      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save this student. Please try again.'
      )
    } finally {
      setSavingId(null)
    }
  }

  const departments = [
    ...new Set(
      students
        .map(item => item.department)
        .filter((value): value is string => Boolean(value))
    ),
  ].sort()

  const colleges = [
    ...new Set(
      students
        .map(item => item.college)
        .filter((value): value is string => Boolean(value))
    ),
  ].sort()

  const years = [
    ...new Set(
      students
        .map(item => item.year)
        .filter((value): value is string => Boolean(value))
    ),
  ].sort()

  return (
    <div className="recruiter-find-layout">
      <aside className="recruiter-find-sidebar">
        <Link
          to="/recruiter-dashboard"
          className="recruiter-find-brand"
        >
          <Building2 size={24} />
          <span>SkillBridge</span>
        </Link>

        <div className="recruiter-find-menu-label">
          RECRUITER WORKSPACE
        </div>

        <nav className="recruiter-find-nav">
          <Link to="/recruiter-dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/recruiter-find-students"
            className="active"
          >
            <Search size={19} />
            <span>Find Students</span>
          </Link>

          <Link to="/recruiter-saved-students">
            <Bookmark size={19} />
            <span>Saved Students</span>
          </Link>
        </nav>

        <div className="recruiter-find-sidebar-bottom">
          <Link to="/">
            <Home size={19} />
            <span>Back to Home</span>
          </Link>
        </div>
      </aside>

      <main className="recruiter-find-main">
        <header className="recruiter-find-header">
          <div>
            <span>RECRUITER WORKSPACE</span>
            <h1>Find Students</h1>
            <p>
              Search student profiles and discover emerging talent.
            </p>
          </div>

          <Link
            to="/recruiter-dashboard"
            className="recruiter-find-back"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </header>

        {error && (
          <div className="recruiter-find-error" role="alert">
            {error}
          </div>
        )}

        <section className="recruiter-find-intro">
          <div>
            <span className="recruiter-find-tag">
              <Users size={15} />
              TALENT DISCOVERY
            </span>

            <h2>Discover your next great hire</h2>

            <p>
              Explore student profiles, review their skills and
              achievements, and save promising candidates for
              future opportunities.
            </p>
          </div>

          <div className="recruiter-find-intro-icon">
            <Users size={38} />
          </div>
        </section>

        <section className="recruiter-find-directory">
          <div className="recruiter-find-section-heading">
            <div>
              <h2>Student Directory</h2>
              <p>
                Search and filter student profiles using the options below.
              </p>
            </div>

            <span>
              <Users size={16} />
              {students.length} Results
            </span>
          </div>

          <div className="recruiter-find-filters">
            <label className="recruiter-find-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search name, email or student ID..."
                value={studentSearch}
                onChange={event => setStudentSearch(event.target.value)}
              />
            </label>

            <input
              className="recruiter-find-skill-input"
              type="search"
              placeholder="Filter by skill..."
              value={skillFilter}
              onChange={event => setSkillFilter(event.target.value)}
            />

            <select
              aria-label="Filter by college"
              value={college}
              onChange={event => setCollege(event.target.value)}
            >
              <option value="">All Colleges</option>
              {colleges.map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by department"
              value={department}
              onChange={event => setDepartment(event.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by year"
              value={year}
              onChange={event => setYear(event.target.value)}
            >
              <option value="">All Years</option>
              {years.map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort students"
              value={sortBy}
              onChange={event => setSortBy(event.target.value)}
            >
              <option value="rating">Sort by rating</option>
              <option value="projects">Most projects</option>
              <option value="certificates">Most certificates</option>
              <option value="achievements">Most achievements</option>
              <option value="name">Name</option>
            </select>
          </div>
        </section>

        <section className="recruiter-find-results">
          <div className="recruiter-find-results-heading">
            <div>
              <h2>Student Profiles</h2>
              <p>
                {students.length} matching students
              </p>
            </div>

            <span>
              <Users size={17} />
              {students.length} Results
            </span>
          </div>

          {loading ? (
            <div className="recruiter-find-empty">
              Loading student profiles...
            </div>
          ) : students.length === 0 ? (
            <div className="recruiter-find-empty">
              <Search size={30} />
              <h3>No students found</h3>
              <p>
                No student profiles match your current filters.
                Try changing your search criteria.
              </p>
            </div>
          ) : (
            <div className="recruiter-find-grid">
              {students.map(student => {
                const isSaved = savedIds.includes(student.student_id)
                const isSaving = savingId === student.student_id

                return (
                  <article
                    className="recruiter-student-card"
                    key={student.user_id}
                  >
                    <div className="recruiter-student-card-top">
                      <div className="recruiter-student-avatar">
                        {student.full_name?.charAt(0)?.toUpperCase() || 'S'}
                      </div>

                      <div className="recruiter-student-identity">
                        <h3>{student.full_name}</h3>
                        <span>
                          {student.institution_student_id ||
                            student.student_id}
                        </span>
                      </div>

                      <div className="recruiter-student-rating">
                        <Star size={16} />
                        <strong>
                          {Number(student.average_rating || 0).toFixed(1)}
                        </strong>
                        <small>Rating</small>
                      </div>
                    </div>

                    <div className="recruiter-student-details">
                      <p>
                        {student.department || 'Department not set'}
                        <span> · </span>
                        {student.year || 'Year not set'}
                      </p>

                      <p className="recruiter-student-college">
                        <GraduationCap size={16} />
                        {student.college || 'College not specified'}
                      </p>
                    </div>

                    <div className="recruiter-student-metrics">
                      <div>
                        <FileCheck size={17} />
                        <strong>
                          {student.verified_certificate_count}/
                          {student.certificate_count}
                        </strong>
                        <span>Verified certificates</span>
                      </div>

                      <div>
                        <FolderKanban size={17} />
                        <strong>{student.project_count}</strong>
                        <span>Projects</span>
                      </div>

                      <div>
                        <Award size={17} />
                        <strong>{student.achievement_count}</strong>
                        <span>Achievements</span>
                      </div>
                    </div>

                    <div className="recruiter-student-skills">
                      {student.skills?.length ? (
                        student.skills.slice(0, 5).map(skill => (
                          <span key={skill}>{skill}</span>
                        ))
                      ) : (
                        <span className="no-skills">
                          No skills added
                        </span>
                      )}
                    </div>

                    <div className="recruiter-student-actions">
                      <button
                        type="button"
                        className={`recruiter-save-student ${
                          isSaved ? 'is-saved' : ''
                        }`}
                        disabled={isSaved || isSaving}
                        onClick={() => void save(student)}
                      >
                        <Bookmark size={16} />

                        {isSaving
                          ? 'Saving...'
                          : isSaved
                            ? 'Saved'
                            : 'Save Student'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default RecruiterFindStudents
