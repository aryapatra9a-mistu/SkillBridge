import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LayoutDashboard, Search, Bookmark, Home, GraduationCap, ArrowLeft, Star, FolderKanban, Award, FileCheck, Building2, Trash2 } from 'lucide-react'
import './RecruiterSavedStudents.css'
import { getSavedStudents, removeRecruiterStudent, type StudentSummary } from '../api/skillbridge'

function RecruiterSavedStudents() {
  const [students, setStudents] = useState<StudentSummary[]>([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = async () => { try { setStudents(await getSavedStudents()); setError('') } catch (err) { setError(err instanceof Error ? err.message : 'Could not load saved students.') } finally { setLoading(false) } }
  useEffect(() => { void load() }, [])
  const remove = async (id: string) => { try { await removeRecruiterStudent(id); setStudents(previous => previous.filter(item => item.student_id !== id)) } catch (err) { setError(err instanceof Error ? err.message : 'Could not remove student.') } }
  const filtered = students.filter(student => `${student.full_name} ${student.college || ''} ${student.department || ''} ${student.student_id}`.toLowerCase().includes(search.toLowerCase()))
  const colleges = new Set(students.map(student => student.college).filter(Boolean))
  const average = students.length ? students.reduce((sum, student) => sum + student.average_rating, 0) / students.length : 0
  return <div className="recruiter-saved-layout"><aside className="recruiter-saved-sidebar"><Link to="/recruiter-dashboard" className="recruiter-saved-brand"><Building2 size={25} />SkillBridge</Link><div className="recruiter-saved-menu-label">RECRUITER WORKSPACE</div><nav className="recruiter-saved-nav"><Link to="/recruiter-dashboard"><LayoutDashboard size={19} />Dashboard</Link><Link to="/recruiter-find-students"><Search size={19} />Find Students</Link><Link to="/recruiter-saved-students" className="active"><Bookmark size={19} />Saved Students</Link></nav><div className="recruiter-saved-sidebar-bottom"><Link to="/"><Home size={19} />Back to Home</Link></div></aside>
    <main className="recruiter-saved-main"><header className="recruiter-saved-header"><div><span>RECRUITER WORKSPACE</span><h1>Saved Students</h1><p>Manage and revisit your shortlisted student profiles.</p></div><Link to="/recruiter-dashboard" className="recruiter-saved-back"><ArrowLeft size={16} />Dashboard</Link></header>{error && <p role="alert" className="api-error">{error}</p>}
      <section className="recruiter-saved-summary"><div><Bookmark size={22} /><span>Total Saved Students</span><strong>{students.length}</strong></div><div><GraduationCap size={22} /><span>Colleges Represented</span><strong>{colleges.size}</strong></div><div><Star size={22} /><span>Average Rating</span><strong>{average.toFixed(1)}</strong></div></section>
      <section className="recruiter-saved-section"><div className="recruiter-saved-section-heading"><div><h2>Your Shortlist</h2><p>Students you have saved for future opportunities.</p></div><span>{filtered.length} Students</span></div><div className="recruiter-saved-search"><Search size={19} /><input placeholder="Search by student, college or department..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        {loading ? <p>Loading saved students...</p> : filtered.length ? <div className="recruiter-saved-grid">{filtered.map(student => <article className="recruiter-saved-card" key={student.user_id}><div className="recruiter-saved-card-top"><div className="recruiter-saved-avatar">{student.full_name.charAt(0)}</div><div className="recruiter-saved-student-info"><h3>{student.full_name}</h3><span>{student.institution_student_id || student.student_id}</span></div><div className="recruiter-saved-rating"><Star size={15} /><strong>{student.average_rating.toFixed(1)}</strong></div></div><div className="recruiter-saved-college">{student.college || 'College not specified'}</div><div className="recruiter-saved-department">{student.department || 'Department not set'} · {student.year || 'Year not set'}</div><div className="recruiter-saved-metrics"><span><FileCheck size={15} />{student.certificate_count}</span><span><FolderKanban size={15} />{student.project_count}</span><span><Award size={15} />{student.achievement_count}</span></div><button className="recruiter-saved-remove" onClick={() => void remove(student.student_id)}><Trash2 size={16} />Remove</button></article>)}</div> : <div className="recruiter-saved-empty"><Bookmark size={40} /><h3>{students.length ? 'No matching students' : 'No saved students yet'}</h3><p>Save profiles from Find Students to build your shortlist.</p>{students.length === 0 && <Link to="/recruiter-find-students">Find Students</Link>}</div>}
      </section>
    </main>
  </div>
}
export default RecruiterSavedStudents
