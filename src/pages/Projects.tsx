import './Projects.css'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, Plus, ExternalLink, ArrowLeft, Code2, Trash2 } from 'lucide-react'
import { createProject, deleteProject, getProjects, type Project } from '../api/skillbridge'

function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', description: '', technologies: '', github: '', demo: '' })

  const loadProjects = async () => {
    try {
      setProjects(await getProjects())
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadProjects() }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    try {
      await createProject({
        title: form.title.trim(),
        description: form.description.trim(),
        technologies: form.technologies.split(',').map(item => item.trim()).filter(Boolean),
        github_url: form.github.trim() || null,
        demo_url: form.demo.trim() || null,
      })
      setForm({ title: '', description: '', technologies: '', github: '', demo: '' })
      setShowForm(false)
      window.dispatchEvent(new Event('skillbridge-projects-updated'))
      await loadProjects()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this project?')) return
    try {
      await deleteProject(id)
      window.dispatchEvent(new Event('skillbridge-projects-updated'))
      await loadProjects()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete project.')
    }
  }

  return (
    <div className="projects-page">
      <Link to="/dashboard" className="back-dashboard"><ArrowLeft size={18} />Back to Dashboard</Link>
      <header className="projects-header">
        <div><p>STUDENT WORKSPACE</p><h1>My Projects</h1><span>Showcase the work you've created and the skills you've developed.</span></div>
        <button onClick={() => setShowForm(!showForm)}><Plus size={18} /> Add Project</button>
      </header>
      {error && <p role="alert" className="api-error">{error}</p>}
      {showForm && <form className="project-form" onSubmit={handleSubmit}>
        <h2>Add a New Project</h2>
        <input placeholder="Project title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Describe your project" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
        <input placeholder="Technologies used (comma separated)" value={form.technologies} onChange={e => setForm({ ...form, technologies: e.target.value })} />
        <input type="url" placeholder="GitHub repository link" value={form.github} onChange={e => setForm({ ...form, github: e.target.value })} />
        <input type="url" placeholder="Live demo link" value={form.demo} onChange={e => setForm({ ...form, demo: e.target.value })} />
        <div className="project-form-actions"><button type="submit">Save Project</button><button type="button" onClick={() => setShowForm(false)}>Cancel</button></div>
      </form>}
      <section className="projects-content">
        <div className="projects-count"><h2>Your Portfolio</h2><span>{projects.length} Projects</span></div>
        {loading ? <p>Loading projects...</p> : projects.length === 0 ? <div className="projects-empty"><FolderKanban size={48} /><h3>No projects added yet</h3><p>Your projects will appear here when you add them.</p><button onClick={() => setShowForm(true)}><Plus size={17} /> Add Your First Project</button></div> :
          <div className="projects-grid">{projects.map(project => <article className="project-card" key={project.id}>
            <div className="project-card-actions"><FolderKanban size={25} /><button type="button" onClick={() => void handleDelete(project.id)} aria-label="Delete project"><Trash2 size={17} /></button></div>
            <h3>{project.title}</h3><p>{project.description}</p><span className="project-tech">{project.technologies.join(', ')}</span>
            <div className="project-links">{project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer"><Code2 size={16} /> GitHub</a>}{project.demo_url && <a href={project.demo_url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Live Demo</a>}</div>
          </article>)}</div>}
      </section>
    </div>
  )
}
export default Projects
