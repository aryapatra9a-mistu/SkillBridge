import { API_BASE_URL } from './client'

export interface RegisterData {
  full_name: string
  email: string
  password: string
  role: 'student' | 'college' | 'recruiter'
  organization_name?: string
  institution_student_id?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  access_token?: string
  token_type?: string
  user: {
    id: number
    full_name: string
    email: string
    role: 'student' | 'college' | 'recruiter'
    organization_name?: string | null
    institution_student_id?: string | null
  }
}

async function handleResponse(response: Response): Promise<AuthResponse> {
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.detail || 'Something went wrong')
  }
  return data as AuthResponse
}

export async function registerUser(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse(response)
}

export async function loginUser(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  return handleResponse(response)
}
