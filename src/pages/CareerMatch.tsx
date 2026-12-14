import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BrainCircuit, CheckCircle2, ChevronRight, Clock3, GraduationCap, Sparkles, Target } from 'lucide-react'
import './CareerMatch.css'
import { getCareerMatches, getRoadmap, type Roadmap } from '../api/skillbridge'

type Match = {
  role_id: string
  role_name: string
  category: string
  match_score: number
  matched_skill_ids: string[]
  missing_essential_skill_ids: string[]
  matched_skills: Array<{ skill_id: string; skill_name: string }>
  missing_essential_skills: Array<{ skill_id: string; skill_name: string }>
  required_skill_count: number
  entry_level_eligible: boolean
}

function CareerMatch() {
  const [matches, setMatches] = useState<Match[]>([])
  const [selectedRole, setSelectedRole] = useState('')
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [loading, setLoading] = useState(true)
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getCareerMatches().then(result => {
      if (!active) return
      setMatches(result.matches)
      setSelectedRole(result.matches[0]?.role_id || '')
    }).catch(err => setError(err instanceof Error ? err.message : 'Career matching is unavailable.'))
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!selectedRole) { setRoadmap(null); return }
    let active = true
    setRoadmapLoading(true)
    getRoadmap(selectedRole).then(result => { if (active) setRoadmap(result) })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : 'Could not load roadmap.') })
      .finally(() => { if (active) setRoadmapLoading(false) })
    return () => { active = false }
  }, [selectedRole])

  const selected = matches.find(item => item.role_id === selectedRole)

  return <div className="career-page">
    <header className="career-topbar"><Link to="/dashboard" className="career-brand"><BrainCircuit size={24} />SkillBridge</Link><Link to="/dashboard" className="career-back"><ArrowLeft size={16} />Back to Dashboard</Link></header>
    <main className="career-container">
      <section className="career-hero"><div className="career-hero-content"><span className="career-eyebrow"><Sparkles size={15} />CAREER GUIDANCE</span><h1>Discover careers that match your skills.</h1><p>SkillBridge compares your profile skills with the verified career-role mappings and highlights what to learn next.</p><div className="career-hero-tags"><span><Target size={15} />Weighted skill matching</span><span><GraduationCap size={15} />30 career paths</span></div></div></section>
      {error && <p role="alert" className="api-error">{error}</p>}
      {loading ? <p>Calculating career matches...</p> : matches.length === 0 ? <section className="career-welcome"><h2>Add skills to your profile to see matches.</h2><p>Save your skills in your student profile, then return here.</p><Link to="/profile">Update My Skills <ChevronRight size={16} /></Link></section> : <>
        <section className="career-welcome"><div><h2>Your strongest career matches</h2><p>Matches are ranked using the weights in the 450 role-skill mappings.</p></div></section>
        <section className="career-roles">{matches.map(item => <button type="button" key={item.role_id} className={`career-role-card ${selectedRole === item.role_id ? 'selected' : ''}`} onClick={() => setSelectedRole(item.role_id)}><span>{item.role_id}</span><h3>{item.role_name}</h3><p>{item.category}</p><strong>{item.match_score.toFixed(1)}% match</strong><small>{item.matched_skill_ids.length} of {item.required_skill_count} mapped skills matched</small></button>)}</section>
        {selected && <section className="career-analysis"><div className="career-section-heading"><div><h2>{selected.role_name}</h2><p>{selected.entry_level_eligible ? 'Entry-level eligible role' : 'Typically requires additional experience'}</p></div><strong>{selected.match_score.toFixed(1)}%</strong></div><div className="skill-analysis-grid"><div className="skill-panel"><h3><CheckCircle2 size={18} />Matched skills</h3><p className="skill-subtitle">Skills from your profile that map to this role.</p><div className="skill-tags">{(selected.matched_skills?.length ? selected.matched_skills : selected.matched_skill_ids.map(id => ({ skill_id: id, skill_name: id }))).map(skill => <span className="skill-tag" key={skill.skill_id}>{skill.skill_name || skill.skill_id}</span>)}</div></div><div className="skill-panel missing-panel"><h3><Target size={18} />Missing essential skills</h3><p className="skill-subtitle">Prioritize these essential role requirements.</p><div className="skill-tags">{selected.missing_essential_skill_ids.length ? (selected.missing_essential_skills?.length ? selected.missing_essential_skills : selected.missing_essential_skill_ids.map(id => ({ skill_id: id, skill_name: id }))).map(skill => <span className="skill-tag missing-tag" key={skill.skill_id}>{skill.skill_name || skill.skill_id}</span>) : <span>All essential skills matched.</span>}</div></div></div></section>}
        {roadmap && <section className="career-roadmap"><div className="career-section-heading"><div><h2>Learning roadmap</h2><p>{roadmap.estimated_duration_weeks} estimated weeks at {roadmap.recommended_hours_per_week} study hours per week.</p></div><Clock3 size={22} /></div>{roadmap.stages.map(stage => <article className="career-roadmap-step" key={stage.stage_number}><div><span>STAGE {stage.stage_number}</span><h3>{stage.stage_name}</h3><p>{stage.objective}</p><small>{stage.duration_weeks} weeks · {stage.skills.length} skills</small></div><ul>{stage.skills.map(skill => <li key={skill.skill_id}><strong>{skill.skill_name}</strong><span>{skill.target_proficiency} · {skill.estimated_hours} hours</span></li>)}</ul>{stage.projects.map(project => <p key={project.project_name}><strong>Project:</strong> {project.project_name} — {project.description}</p>)}</article>)}</section>}
        {roadmapLoading && <p>Loading selected roadmap...</p>}
      </>}
      <footer className="career-footer"><span>Your journey from skills to opportunities starts here.</span></footer>
    </main>
  </div>
}
export default CareerMatch
