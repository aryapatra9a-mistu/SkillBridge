import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, UserRound, GraduationCap, Code, FolderKanban, Award, Save, CheckCircle2, Plus, Trash2, Trophy, ExternalLink } from 'lucide-react'
import './StudentProfile.css'
import { createAchievement, deleteAchievement, getAchievements, getStudentProfile, saveStudentProfile, type Achievement } from '../api/skillbridge'

type ProfileData = {
  name: string; email: string; phone: string; location: string; bio: string
  college: string; department: string; course: string; year: string
  skills: string; linkedin: string; github: string
}

const emptyProfile: ProfileData = {
  name: '', email: '', phone: '', location: '', bio: '', college: '',
  department: '', course: '', year: '', skills: '', linkedin: '', github: '',
}

function StudentProfile() {
  const [profile, setProfile] = useState<ProfileData>(emptyProfile)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [achievementForm, setAchievementForm] = useState({ title: '', category: '', date: '', description: '' })

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [profileResult, achievementResult] = await Promise.all([getStudentProfile(), getAchievements()])
        const user = JSON.parse(sessionStorage.getItem('skillbridge-user') || '{}') as { full_name?: string; email?: string }
        if (!active) return
        const saved = profileResult.profile
        setProfile({
          ...emptyProfile,
          name: user.full_name || '', email: user.email || '',
          phone: saved?.phone || '', location: saved?.location || '', bio: saved?.bio || '',
          college: saved?.college || '', department: saved?.department || '',
          course: saved?.course || '', year: saved?.year || '',
          skills: (saved?.skills || []).join(', '), linkedin: saved?.linkedin || '', github: saved?.github || '',
        })
        setAchievements(achievementResult)
        setError('')
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not load your profile.')
      } finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [])

  const updateField = (field: keyof ProfileData, value: string) => {
    setProfile(previous => ({ ...previous, [field]: value }))
    setMessage('')
  }

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true); setMessage(''); setError('')
    try {
      await saveStudentProfile({
        phone: profile.phone, location: profile.location, bio: profile.bio,
        college: profile.college, department: profile.department,
        course: profile.course, year: profile.year,
        skills: profile.skills.split(',').map(item => item.trim()).filter(Boolean),
        linkedin: profile.linkedin || null, github: profile.github || null,
      })
      setMessage('Your profile has been saved successfully!')
      window.dispatchEvent(new Event('skillbridge-profile-updated'))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save your profile.') }
    finally { setSaving(false) }
  }

  const addAchievement = async () => {
    if (!achievementForm.title.trim()) return
    try {
      const created = await createAchievement(achievementForm)
      setAchievements(previous => [created, ...previous])
      setAchievementForm({ title: '', category: '', date: '', description: '' })
      window.dispatchEvent(new Event('skillbridge-achievements-updated'))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not add achievement.') }
  }

  const removeAchievement = async (id: number) => {
    try {
      await deleteAchievement(id)
      setAchievements(previous => previous.filter(item => item.id !== id))
      window.dispatchEvent(new Event('skillbridge-achievements-updated'))
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not remove achievement.') }
  }

  const requiredFields = [profile.name, profile.email, profile.phone, profile.location, profile.bio, profile.college, profile.department, profile.course, profile.year, profile.skills]
  const completedFields = requiredFields.filter(value => value.trim() !== '').length
  const completion = Math.round((completedFields / requiredFields.length) * 100)

  if (loading) return <main className="student-profile-page"><p>Loading your profile...</p></main>

  return <main className="student-profile-page">
    <header className="profile-header"><Link to="/dashboard" className="profile-back"><ArrowLeft size={18} />Back to Dashboard</Link><h2>Skill<span>Bridge</span></h2></header>
    <div className="profile-container">
      <div className="profile-heading"><div><span className="profile-eyebrow">STUDENT WORKSPACE</span><h1>My Profile</h1><p>Build your professional identity and showcase your potential.</p></div></div>
      <section className="profile-progress"><div className="progress-top"><div><h3>Profile Completion</h3><p>Complete your information to build a stronger profile.</p></div><strong>{completion}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${completion}%` }} /></div><span>{completedFields} of 10 important fields completed</span></section>
      {error && <p role="alert" className="api-error">{error}</p>}
      <form onSubmit={saveProfile}>
        <section className="profile-section"><div className="profile-section-title"><UserRound /><div><h2>Personal Information</h2><p>Tell us a little about yourself.</p></div></div>
          <div className="profile-form-grid">
            <label>Full Name *<input value={profile.name} readOnly /></label>
            <label>Email Address *<input type="email" value={profile.email} readOnly /></label>
            <label>Phone Number *<input type="tel" value={profile.phone} onChange={e => updateField('phone', e.target.value)} required /></label>
            <label>Location *<input value={profile.location} onChange={e => updateField('location', e.target.value)} placeholder="City, State" required /></label>
            <label className="profile-full-width">About Me *<textarea value={profile.bio} onChange={e => updateField('bio', e.target.value)} rows={4} required /></label>
          </div>
        </section>
        <section className="profile-section"><div className="profile-section-title"><GraduationCap /><div><h2>Academic Information</h2><p>Share your educational background.</p></div></div>
          <div className="profile-form-grid">
            <label className="profile-full-width">College / University *<input value={profile.college} onChange={e => updateField('college', e.target.value)} required /></label>
            <label>Department *<input value={profile.department} onChange={e => updateField('department', e.target.value)} required /></label>
            <label>Course *<input value={profile.course} onChange={e => updateField('course', e.target.value)} required /></label>
            <label>Current Year *<select value={profile.year} onChange={e => updateField('year', e.target.value)} required><option value="">Select year</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Graduate</option></select></label>
          </div>
        </section>
        <section className="profile-section"><div className="profile-section-title"><Code /><div><h2>Skills & Expertise</h2><p>Add the skills you have learned.</p></div></div><label>Your Skills *<textarea value={profile.skills} onChange={e => updateField('skills', e.target.value)} placeholder="e.g. Python, JavaScript, HTML, SQL" rows={3} required /></label><p className="profile-hint">Separate your skills using commas. Use master skill names or IDs to improve career matching.</p></section>
        <section className="profile-section"><div className="profile-section-title"><FolderKanban /><div><h2>Projects & Certificates</h2><p>Manage portfolio items in their dedicated workspaces.</p></div></div><div className="profile-form-grid"><Link to="/projects" className="profile-workspace-link"><FolderKanban size={20} />Manage Projects<ExternalLink size={16} /></Link><Link to="/certificates" className="profile-workspace-link"><Award size={20} />Upload Certificates<ExternalLink size={16} /></Link></div></section>
        <section className="profile-section"><div className="profile-section-title"><Trophy /><div><h2>My Achievements</h2><p>Add competitions, awards and milestones.</p></div></div>
          <div className="achievement-form"><h3>Add a New Achievement</h3><div className="profile-form-grid">
            <label className="profile-full-width">Achievement Title *<input value={achievementForm.title} onChange={e => setAchievementForm({ ...achievementForm, title: e.target.value })} /></label>
            <label>Category<select value={achievementForm.category} onChange={e => setAchievementForm({ ...achievementForm, category: e.target.value })}><option value="">Select category</option><option>Competition</option><option>Hackathon</option><option>Certification</option><option>Academic</option><option>Award</option><option>Sports</option><option>Other</option></select></label>
            <label>Achievement Date<input type="date" value={achievementForm.date} onChange={e => setAchievementForm({ ...achievementForm, date: e.target.value })} /></label>
            <label className="profile-full-width">Description<textarea value={achievementForm.description} onChange={e => setAchievementForm({ ...achievementForm, description: e.target.value })} rows={3} /></label>
          </div><button type="button" className="add-achievement-button" onClick={() => void addAchievement()} disabled={!achievementForm.title.trim()}><Plus size={17} />Add Achievement</button></div>
          <div className="achievement-list"><div className="achievement-list-heading"><h3>Your Achievements</h3><span>{achievements.length} Added</span></div>{achievements.length === 0 ? <div className="achievement-empty"><Trophy size={35} /><p>No achievements added yet.</p><span>Your achievements will appear here.</span></div> : achievements.map(item => <article className="achievement-card" key={item.id}><div className="achievement-card-icon"><Award size={23} /></div><div className="achievement-card-content"><h4>{item.title}</h4><span>{item.category}</span>{item.date && <p>Date: {item.date}</p>}{item.description && <p>{item.description}</p>}<small>Verification: {item.verification_status || 'pending'}</small></div><button type="button" className="remove-achievement-button" onClick={() => void removeAchievement(item.id)} title="Remove achievement"><Trash2 size={18} /></button></article>)}</div>
        </section>
        <section className="profile-section"><div className="profile-section-title"><FolderKanban /><div><h2>Professional Links</h2><p>Connect your professional profiles.</p></div></div><div className="profile-form-grid"><label>LinkedIn Profile<input type="url" value={profile.linkedin} onChange={e => updateField('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." /></label><label>GitHub Profile<input type="url" value={profile.github} onChange={e => updateField('github', e.target.value)} placeholder="https://github.com/..." /></label></div></section>
        {message && <div className="profile-success"><CheckCircle2 size={19} />{message}</div>}
        <div className="profile-save-area"><button type="submit" className="profile-save-button" disabled={saving}><Save size={18} />{saving ? 'Saving...' : 'Save My Profile'}</button></div>
      </form>
    </div>
  </main>
}
export default StudentProfile
