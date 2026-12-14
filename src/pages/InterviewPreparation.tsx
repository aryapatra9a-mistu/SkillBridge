import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpenCheck, ChevronLeft, ChevronRight, Filter, GraduationCap } from 'lucide-react'
import { getInterviewQuestions, getInterviewRoles, type InterviewQuestion } from '../api/skillbridge'
import './InterviewPreparation.css'

function InterviewPreparation() {
  const [roles, setRoles] = useState<Array<{ role_id: string; role_name: string; question_count: number }>>([])
  const [roleId, setRoleId] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [items, setItems] = useState<InterviewQuestion[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [showRubric, setShowRubric] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const pageSize = 20

  useEffect(() => {
    getInterviewRoles().then(setRoles).catch(err => setError(err instanceof Error ? err.message : 'Could not load interview roles.'))
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    getInterviewQuestions({ role_id: roleId || undefined, difficulty: difficulty || undefined, limit: pageSize, offset })
      .then(result => { if (!active) return; setItems(result.items); setTotal(result.total); setError('') })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : 'Could not load interview questions.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [roleId, difficulty, offset])

  const changeFilter = (field: 'role' | 'difficulty', value: string) => {
    setOffset(0)
    if (field === 'role') setRoleId(value)
    else setDifficulty(value)
  }

  return <main className="interview-page">
    <header className="interview-header"><Link to="/dashboard"><ArrowLeft size={17} />Dashboard</Link><span><BookOpenCheck size={22} />SkillBridge Interview Preparation</span></header>
    <section className="interview-intro"><span><GraduationCap size={16} />CAREER READINESS</span><h1>Practice role-specific interview questions.</h1><p>Explore 300 questions linked to the 30 career roles, mapped skills and learning topics.</p></section>
    {error && <p role="alert" className="api-error">{error}</p>}
    <section className="interview-filters"><label><Filter size={17} />Career role<select value={roleId} onChange={e => changeFilter('role', e.target.value)}><option value="">All career roles</option>{roles.map(role => <option key={role.role_id} value={role.role_id}>{role.role_name} ({role.question_count})</option>)}</select></label><label>Difficulty<select value={difficulty} onChange={e => changeFilter('difficulty', e.target.value)}><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><span>{total} questions</span></section>
    <section className="interview-question-list">{loading ? <p>Loading questions...</p> : items.length === 0 ? <p>No questions match these filters.</p> : items.map(item => <article className="interview-question-card" key={item.question_id}><div className="interview-question-meta"><span>{item.question_id}</span><span>{item.difficulty}</span><span>{item.question_type}</span></div><h2>{item.question}</h2><p><strong>Role:</strong> {item.role_name} · <strong>Skill:</strong> {item.skill_name} ({item.skill_id})</p><p><strong>Topic:</strong> {item.topic}</p><button type="button" onClick={() => setShowRubric(showRubric === item.question_id ? null : item.question_id)}>{showRubric === item.question_id ? 'Hide evaluation points' : 'Show evaluation points'}</button>{showRubric === item.question_id && <ul>{item.expected_answer_points.map(point => <li key={point}>{point}</li>)}</ul>}</article>)}</section>
    <footer className="interview-pagination"><button type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - pageSize))}><ChevronLeft size={17} />Previous</button><span>{total ? `${offset + 1}–${Math.min(offset + pageSize, total)} of ${total}` : '0 questions'}</span><button type="button" disabled={offset + pageSize >= total} onClick={() => setOffset(offset + pageSize)}>Next<ChevronRight size={17} /></button></footer>
  </main>
}
export default InterviewPreparation
