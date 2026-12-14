import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, Search, Bookmark, Home, GraduationCap, ArrowLeft, Users, Star, FolderKanban, Award, FileCheck, Building2 } from 'lucide-react'
import './RecruiterFindStudents.css'
import { saveRecruiterStudent, searchRecruiterStudents, getSavedStudents, type StudentSummary } from '../api/skillbridge'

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

  const load = async () => {
    try {
      const [records, saved] = await Promise.all([
        searchRecruiterStudents({ q: studentSearch || undefined, department: department || undefined, college: college || undefined, skill: skillFilter || undefined, year: year || undefined, sort_by: sortBy }),
        getSavedStudents(),
      ])
      setStudents(records); setSavedIds(saved.map(item => item.student_id)); setError('')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load students.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [studentSearch, department, college, sortBy])

  const save = async (student: StudentSummary) => {
    try { await saveRecruiterStudent(student.student_id); setSavedIds(previous => [...new Set([...previous, student.student_id])]); setError('') }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save student.') }
  }
  const departments = [...new Set(students.map(item => item.department).filter((value): value is string => Boolean(value)))].sort()
  const colleges = [...new Set(students.map(item => item.college).filter((value): value is string => Boolean(value)))].sort()
  const years = [...new Set(students.map(item => item.year).filter((value): value is string => Boolean(value)))].sort()

  return <div className="recruiter-find-layout"><aside className="recruiter-find-sidebar"><Link to="/recruiter-dashboard" className="recruiter-find-brand"><span><Building2 size={24} /></span>SkillBridge</Link><nav><Link to="/recruiter-dashboard"><LayoutDashboard size={19} />Dashboard</Link><Link to="/recruiter-find-students" className="active"><Search size={19} />Find Students</Link><Link to="/recruiter-saved-students"><Bookmark size={19} />Saved Students</Link></nav><div className="recruiter-find-sidebar-bottom"><Link to="/"><Home size={19} />Back to Home</Link></div></aside>
    <main className="recruiter-find-main"><header className="recruiter-find-header"><div><span>RECRUITER WORKSPACE</span><h1>Find Students</h1><p>Search verified student profiles and discover emerging talent.</p></div><Link to="/recruiter-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>{error && <p role="alert" className="api-error">{error}</p>}
      <section className="recruiter-find-filters"><div className="recruiter-find-search"><Search size={18} /><input placeholder="Search name, email or student ID..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} /></div><input placeholder="Filter by skill..." value={skillFilter} onChange={e => setSkillFilter(e.target.value)} /><select value={college} onChange={e => setCollege(e.target.value)}><option value="">All Colleges</option>{colleges.map(value => <option key={value}>{value}</option>)}</select><select value={department} onChange={e => setDepartment(e.target.value)}><option value="">All Departments</option>{departments.map(value => <option key={value}>{value}</option>)}</select><select value={year} onChange={e => setYear(e.target.value)}><option value="">All Years</option>{years.map(value => <option key={value}>{value}</option>)}</select><select value={sortBy} onChange={e => setSortBy(e.target.value)}><option value="rating">Sort by rating</option><option value="projects">Most projects</option><option value="certificates">Most certificates</option><option value="achievements">Most achievements</option><option value="name">Name</option></select></section>
      <section className="recruiter-find-results"><div className="recruiter-find-results-heading"><div><h2>Student Profiles</h2><p>{students.length} matching students</p></div><span><Users size={17} />{students.length} Results</span></div>{loading ? <p>Loading student profiles...</p> : students.length === 0 ? <div className="recruiter-find-empty">No student profiles match your filters.</div> : <div className="recruiter-find-grid">{students.map(student => <article className="recruiter-student-card" key={student.user_id}><div className="recruiter-student-card-top"><div className="recruiter-student-avatar">{student.full_name.charAt(0)}</div><div><h3>{student.full_name}</h3><span>{student.institution_student_id || student.student_id}</span></div><div className="recruiter-student-rating"><Star size={15} />{student.average_rating.toFixed(1)}</div></div><p>{student.department || 'Department not set'} · {student.year || 'Year not set'}</p><p className="recruiter-student-college"><GraduationCap size={15} />{student.college || 'College not specified'}</p><div className="recruiter-student-metrics"><span><FileCheck size={15} />{student.verified_certificate_count}/{student.certificate_count}</span><span><FolderKanban size={15} />{student.project_count}</span><span><Award size={15} />{student.achievement_count}</span></div><div className="recruiter-student-skills">{student.skills.slice(0, 5).map(skill => <span key={skill}>{skill}</span>)}</div><button type="button" disabled={savedIds.includes(student.student_id)} onClick={() => void save(student)}><Bookmark size={16} />{savedIds.includes(student.student_id) ? 'Saved' : 'Save Student'}</button></article>)}</div>}</section>
    </main>
  </div>
}
export default RecruiterFindStudents
