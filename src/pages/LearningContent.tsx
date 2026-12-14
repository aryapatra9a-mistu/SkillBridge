import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, Clock3, GraduationCap, Search } from 'lucide-react'
import { getLearningSkills, type LearningSkill } from '../api/skillbridge'
import './LearningContent.css'

function LearningContent() {
  const [skills, setSkills] = useState<LearningSkill[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLearningSkills({ limit: 200 }).then(result => {
      setSkills(result.items)
      setSelectedId(result.items[0]?.skill_id || '')
    }).catch(err => setError(err instanceof Error ? err.message : 'Could not load learning content.'))
      .finally(() => setLoading(false))
  }, [])

  const categories = useMemo(() => [...new Set(skills.map(skill => skill.category))].sort(), [skills])
  const filtered = skills.filter(skill => `${skill.skill_id} ${skill.skill_name}`.toLowerCase().includes(search.toLowerCase()) && (!category || skill.category === category))
  const selected = skills.find(skill => skill.skill_id === selectedId)
  const profile = selected?.learning_levels[level]

  return <main className="learning-page"><header className="learning-header"><Link to="/dashboard"><ArrowLeft size={17} />Dashboard</Link><span><BookOpen size={22} />SkillBridge Learning Library</span></header>
    <section className="learning-intro"><span><GraduationCap size={16} />CONSOLIDATED CURRICULUM</span><h1>Explore your learning path.</h1><p>Browse all 200 skill curricula, with three proficiency profiles, topics, practical exercises and learning outcomes.</p></section>
    {error && <p role="alert" className="api-error">{error}</p>}
    <div className="learning-layout"><aside className="learning-browser"><div className="learning-search"><Search size={17} /><input placeholder="Search skills..." value={search} onChange={e => setSearch(e.target.value)} /></div><select value={category} onChange={e => setCategory(e.target.value)}><option value="">All 16 categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select><div className="learning-skill-list">{loading ? <p>Loading skills...</p> : filtered.map(skill => <button type="button" key={skill.skill_id} className={selectedId === skill.skill_id ? 'selected' : ''} onClick={() => setSelectedId(skill.skill_id)}><span>{skill.skill_id}</span><strong>{skill.skill_name}</strong><small>{skill.category}</small></button>)}{!loading && filtered.length === 0 && <p>No matching skills.</p>}</div></aside>
      <section className="learning-detail">{selected && profile ? <><div className="learning-detail-heading"><div><span>{selected.skill_id} · {selected.category}</span><h2>{selected.skill_name}</h2><p>Prerequisites: {selected.prerequisite_skill_ids.length ? selected.prerequisite_skill_ids.join(', ') : 'None listed'}</p></div><div className="learning-hours"><Clock3 size={18} /><strong>{profile.estimated_hours}h</strong><small>this level</small></div></div><div className="learning-level-tabs">{(['Beginner', 'Intermediate', 'Advanced'] as const).map(item => <button type="button" key={item} className={level === item ? 'active' : ''} onClick={() => setLevel(item)}>{item}</button>)}</div><div className="learning-cumulative">Cumulative learning time: {profile.cumulative_hours} hours</div><section><h3>Learning Topics</h3><ol>{profile.topics.map(topic => <li key={topic}>{topic}</li>)}</ol></section><section><h3>Practical Exercise</h3><ul>{profile.practical_exercises.map(item => <li key={item}>{item}</li>)}</ul></section><section><h3>Learning Outcomes</h3><ul>{profile.learning_outcomes.map(item => <li key={item}>{item}</li>)}</ul></section></> : <p>Select a skill to view its curriculum.</p>}</section>
    </div>
  </main>
}
export default LearningContent
