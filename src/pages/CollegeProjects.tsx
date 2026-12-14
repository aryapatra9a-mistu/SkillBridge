import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, FolderKanban, Search } from 'lucide-react'
import './CollegeStudents.css'
import './CollegeProjects.css'
import { getCollegeProjects } from '../api/skillbridge'

type CollegeProject = { id: number; student_id: string; student_name: string; title: string; description: string; technologies: string[]; github_url?: string | null; demo_url?: string | null }
function CollegeProjects() {
  const [items, setItems] = useState<CollegeProject[]>([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { getCollegeProjects().then(setItems).catch(err => setError(err instanceof Error ? err.message : 'Could not load projects.')) }, [])
  const filtered = items.filter(item => `${item.title} ${item.student_name} ${item.student_id} ${item.description}`.toLowerCase().includes(search.toLowerCase()))
  return <main className="college-students-main"><header className="college-students-header"><div><span className="college-students-label">COLLEGE ADMINISTRATION</span><h1>Student Projects</h1><p>Projects submitted by students at your institution.</p></div><Link to="/college-dashboard" className="college-back-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>{error && <p role="alert">{error}</p>}<section className="college-students-panel"><div className="college-student-search"><Search size={18} /><input placeholder="Search projects or students..." value={search} onChange={e => setSearch(e.target.value)} /></div><div className="college-projects-grid">{filtered.map(item => <article className="college-project-card" key={item.id}><FolderKanban size={24} /><h3>{item.title}</h3><p>{item.description}</p><strong>{item.student_name} · {item.student_id}</strong><p>{item.technologies.join(', ')}</p><div>{item.github_url && <a href={item.github_url} target="_blank" rel="noreferrer">GitHub</a>} {item.demo_url && <a href={item.demo_url} target="_blank" rel="noreferrer">Live Demo</a>}</div></article>)}</div>{filtered.length === 0 && <p>No student projects found.</p>}</section></main>
}
export default CollegeProjects
