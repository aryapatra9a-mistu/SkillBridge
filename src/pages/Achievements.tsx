import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CalendarDays, Trash2, Trophy } from 'lucide-react'
import './Achievements.css'
import { deleteAchievement, getAchievements, type Achievement } from '../api/skillbridge'

function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    try { setAchievements(await getAchievements()); setError('') }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load achievements.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  const removeAchievement = async (id: number) => {
    if (!window.confirm('Delete this achievement?')) return
    try { await deleteAchievement(id); window.dispatchEvent(new Event('skillbridge-achievements-updated')); await load() }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not delete achievement.') }
  }

  return <div className="achievements-page">
    <aside className="achievements-sidebar"><div className="achievements-logo"><Award size={25} /><span>SkillBridge</span></div><nav><Link to="/dashboard">Dashboard</Link><Link to="/profile">My Profile</Link><Link to="/projects">My Projects</Link><Link to="/achievements" className="achievements-active">Achievements</Link></nav></aside>
    <main className="achievements-main">
      <header className="achievements-header"><div><p className="achievements-eyebrow">YOUR MILESTONES</p><h1>My Achievements</h1><p>Every accomplishment deserves to be recognised.</p></div><Link to="/profile" className="add-achievement-link">+ Add Achievement</Link></header>
      {error && <p role="alert" className="api-error">{error}</p>}
      <section className="achievement-summary"><div className="achievement-summary-icon"><Trophy size={28} /></div><div><h2>{achievements.length}</h2><p>Achievements Added</p></div></section>
      <section className="achievement-display"><div className="achievement-display-heading"><h2>All Achievements</h2><span>{achievements.length} total</span></div>
        {loading ? <p>Loading achievements...</p> : achievements.length === 0 ? <div className="no-achievements"><Trophy size={48} /><h3>No achievements added yet</h3><p>Add certificates, awards, competitions and other milestones from your profile.</p><Link to="/profile">Go to My Profile</Link></div> :
          <div className="achievements-grid">{achievements.map(item => <article className="achievement-item" key={item.id}><div className="achievement-item-top"><div className="achievement-item-icon"><Award size={24} /></div><button className="delete-achievement" onClick={() => void removeAchievement(item.id)} title="Delete achievement"><Trash2 size={17} /></button></div><span className="achievement-category">{item.category}</span><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}{item.date && <div className="achievement-date"><CalendarDays size={15} />{item.date}</div>}<small>Verification: {item.verification_status || 'pending'}</small></article>)}</div>}
      </section>
    </main>
  </div>
}
export default Achievements
