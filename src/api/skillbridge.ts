import { apiRequest, apiBlob } from './client'

export type StudentProfile = {
  phone: string | null
  location: string | null
  bio: string | null
  college: string | null
  department: string | null
  course: string | null
  year: string | null
  skills: string[]
  linkedin: string | null
  github: string | null
}

export type Project = {
  id: number
  title: string
  description: string
  technologies: string[]
  github_url: string | null
  demo_url: string | null
}

export type Achievement = {
  id: number
  title: string
  category: string
  date: string
  description: string
  verification_status?: 'pending' | 'approved' | 'rejected'
  verification_note?: string | null
}

export type Certificate = {
  id: number
  title: string
  issuer: string
  issue_date: string | null
  original_filename: string
  content_type: string
  file_size: number
  verification_status: 'pending' | 'approved' | 'rejected'
  verification_note: string | null
  file_url: string
}

export type StudentSummary = {
  student_id: string
  user_id: number
  institution_student_id?: string | null
  full_name: string
  email: string
  college: string | null
  department: string | null
  course: string | null
  year: string | null
  skills: string[]
  project_count: number
  achievement_count: number
  certificate_count: number
  verified_certificate_count: number
  average_rating: number
  rating_count: number
}

export type RoadmapSkill = {
  skill_id: string
  skill_name: string
  importance: 'Essential' | 'Important' | 'Optional'
  target_proficiency: 'Beginner' | 'Intermediate' | 'Advanced'
  topics: string[]
  estimated_hours: number
}

export type Roadmap = {
  roadmap_id: string
  role_id: string
  role_name: string
  overview: string
  estimated_duration_weeks: number
  recommended_hours_per_week: number
  stages: Array<{
    stage_number: number
    stage_name: string
    objective: string
    duration_weeks: number
    skills: RoadmapSkill[]
    learning_resources: Array<{ resource_name: string; resource_type: string; provider: string; url: string | null }>
    projects: Array<{ project_name: string; description: string; difficulty: string; skill_ids: string[]; deliverables: string[] }>
    milestones: string[]
  }>
}

export type InterviewQuestion = {
  question_id: string
  role_id: string
  role_name: string
  skill_id: string
  skill_name: string
  skill_category: string
  topic: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  question_type: string
  question: string
  expected_answer_points: string[]
  tags: string[]
}

export const getStudentProfile = () => apiRequest<{ message: string; profile: StudentProfile | null }>('/student/profile')
export const saveStudentProfile = (data: Partial<StudentProfile>) => apiRequest<{ message: string; profile: StudentProfile }>('/student/profile', { method: 'PUT', body: JSON.stringify(data) })

export const getProjects = () => apiRequest<Project[]>('/student/projects')
export const createProject = (data: Omit<Project, 'id'>) => apiRequest<Project>('/student/projects', { method: 'POST', body: JSON.stringify(data) })
export const deleteProject = (id: number) => apiRequest<void>(`/student/projects/${id}`, { method: 'DELETE' })

export const getAchievements = () => apiRequest<Achievement[]>('/student/achievements')
export const createAchievement = (data: { title: string; category: string; date?: string; description?: string }) => apiRequest<Achievement>('/student/achievements', { method: 'POST', body: JSON.stringify({ title: data.title, category: data.category || 'Other', achieved_on: data.date || null, description: data.description || null }) })
export const deleteAchievement = (id: number) => apiRequest<void>(`/student/achievements/${id}`, { method: 'DELETE' })

export const getCertificates = () => apiRequest<Certificate[]>('/student/certificates')
export const uploadCertificate = (form: FormData) => apiRequest<Certificate>('/student/certificates', { method: 'POST', body: form })
export const deleteCertificate = (id: number) => apiRequest<void>(`/student/certificates/${id}`, { method: 'DELETE' })
export const getCertificateBlob = (id: number) => apiBlob(`/student/certificates/${id}/file`)

export const getCareerMatches = (skill_ids: string[] = []) => apiRequest<{ provided_skill_ids: string[]; matches: Array<{ role_id: string; role_name: string; category: string; match_score: number; matched_skill_ids: string[]; missing_essential_skill_ids: string[]; matched_skills: Array<{ skill_id: string; skill_name: string }>; missing_essential_skills: Array<{ skill_id: string; skill_name: string }>; required_skill_count: number; entry_level_eligible: boolean }> }>('/career/match', { method: 'POST', body: JSON.stringify({ skill_ids }) })
export const getRoadmap = (roleId: string) => apiRequest<Roadmap>(`/career/roadmaps/${roleId}`)
export const getInterviewRoles = () => apiRequest<Array<{ role_id: string; role_name: string; question_count: number }>>('/interview/roles')
export const getInterviewQuestions = (params: { role_id?: string; difficulty?: string; skill_id?: string; limit?: number; offset?: number }) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== '') query.set(key, String(value)) })
  return apiRequest<{ total: number; limit: number; offset: number; items: InterviewQuestion[] }>(`/interview/questions?${query.toString()}`)
}

export const getCollegeDashboard = () => apiRequest<Record<string, number>>('/college/dashboard')
export const getCollegeStudents = (params: { q?: string; department?: string; year?: string } = {}) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => { if (value) query.set(key, value) })
  return apiRequest<StudentSummary[]>(`/college/students?${query.toString()}`)
}
export const getCollegePortfolio = (studentId: string) => apiRequest<any>(`/college/students/${encodeURIComponent(studentId)}/portfolio`)
export const getCollegeProjects = () => apiRequest<any[]>('/college/projects')
export const getCollegeCertificates = () => apiRequest<any[]>('/college/certificates')
export const getCollegeCertificateBlob = (id: number) => apiBlob(`/college/certificates/${id}/file`)
export const getCollegeAchievements = () => apiRequest<any[]>('/college/achievements')
export const getCollegeVerifications = (status?: string) => apiRequest<any[]>(`/college/verifications${status ? `?verification_status=${encodeURIComponent(status)}` : ''}`)
export const reviewCollegeCertificate = (id: number, status: 'approved' | 'rejected', note?: string) => apiRequest<any>(`/college/certificates/${id}/verify`, { method: 'POST', body: JSON.stringify({ status, note }) })
export const reviewCollegeAchievement = (id: number, status: 'approved' | 'rejected', note?: string) => apiRequest<any>(`/college/achievements/${id}/verify`, { method: 'POST', body: JSON.stringify({ status, note }) })
export const rateCollegeStudent = (id: string, rating: number, review?: string) => apiRequest<any>(`/college/students/${encodeURIComponent(id)}/rating`, { method: 'PUT', body: JSON.stringify({ rating, review }) })
export const getCollegeStudentRating = (id: string) => apiRequest<any>(`/college/students/${encodeURIComponent(id)}/rating`)

export const searchRecruiterStudents = (params: { q?: string; skill?: string; college?: string; department?: string; year?: string; sort_by?: string } = {}) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => { if (value) query.set(key, value) })
  return apiRequest<StudentSummary[]>(`/recruiter/students?${query.toString()}`)
}
export const getSavedStudents = () => apiRequest<StudentSummary[]>('/recruiter/saved-students')
export const saveRecruiterStudent = (id: string) => apiRequest<any>(`/recruiter/saved-students/${encodeURIComponent(id)}`, { method: 'POST' })
export const removeRecruiterStudent = (id: string) => apiRequest<void>(`/recruiter/saved-students/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const getRecruiterPortfolio = (id: string) => apiRequest<any>(`/recruiter/students/${encodeURIComponent(id)}/portfolio`)

export type LearningSkill = {
  skill_id: string
  skill_name: string
  category: string
  prerequisite_skill_ids: string[]
  learning_levels: Record<'Beginner' | 'Intermediate' | 'Advanced', {
    topics: string[]
    estimated_hours: number
    cumulative_hours: number
    practical_exercises: string[]
    learning_outcomes: string[]
  }>
}
export const getLearningSkills = (params: { q?: string; category?: string; limit?: number; offset?: number } = {}) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== '') query.set(key, String(value)) })
  return apiRequest<{ total: number; limit: number; offset: number; items: LearningSkill[] }>(`/learning/skills?${query.toString()}`)
}
export const getLearningSkill = (skillId: string) => apiRequest<LearningSkill>(`/learning/skills/${encodeURIComponent(skillId)}`)
