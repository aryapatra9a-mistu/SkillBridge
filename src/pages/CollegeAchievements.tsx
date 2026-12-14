import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Award } from 'lucide-react'
import './CollegeStudents.css'
import './CollegeAchievements.css'
import { getCollegeAchievements } from '../api/skillbridge'

type Item = { id: number; student_id: string; student_name: string; title: string; category: string; date: string; description: string; verification_status: string }
function CollegeAchievements() {
  const [items, setItems] = useState<Item[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { getCollegeAchievements().then(setItems).catch(err => setError(err instanceof Error ? err.message : 'Could not load achievements.')) }, [])
  const filtered = items.filter(item => `${item.title} ${item.student_name} ${item.student_id}`.toLowerCase().includes(search.toLowerCase()) && (!category || item.category === category))
  const categories = [...new Set(items.map(item => item.category))]
  return <main className="college-students-main"><header className="college-students-header"><div><span className="college-students-label">COLLEGE ADMINISTRATION</span><h1>Student Achievements</h1><p>Review student awards, competitions and milestones.</p></div><Link to="/college-dashboard" className="college-back-dashboard"><ArrowLeft size={16} />Dashboard</Link></header>{error && <p role="alert">{error}</p>}<section className="college-students-panel"><div className="college-student-filters"><input placeholder="Search achievements or students..." value={search} onChange={e => setSearch(e.target.value)} /><select value={category} onChange={e => setCategory(e.target.value)}><option value="">All Categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select></div><div className="college-achievements-grid">{filtered.map(item => <article className="college-achievement-card" key={item.id}><Award size={24} /><h3>{item.title}</h3><p>{item.student_name} · {item.student_id}</p><span>{item.category} · {item.date || 'Date not set'}</span><p>{item.description}</p><small>Verification: {item.verification_status}</small></article>)}</div>{filtered.length === 0 && <p>No achievements found.</p>}</section></main>
}
export default CollegeAchievements
