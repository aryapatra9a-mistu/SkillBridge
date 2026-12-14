
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  BrainCircuit,
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  Lock,
  User,
  Building2,
  BriefcaseBusiness,
  ShieldCheck,
  Sparkles,
  CheckCircle2
} from 'lucide-react'

import { registerUser, loginUser } from '../api/auth'
import './Auth.css'

type Role = 'student' | 'college' | 'recruiter'
type Mode = 'login' | 'register'

function Auth() {
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>(
    window.location.pathname === '/register' ? 'register' : 'login'
  )

  const [role, setRole] = useState<Role>('student')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    studentId: '',
    password: '',
    confirmPassword: ''
  })

  const roleOptions = [
    { id: 'student' as Role, label: 'Student', icon: GraduationCap },
    { id: 'college' as Role, label: 'College', icon: Building2 },
    { id: 'recruiter' as Role, label: 'Recruiter', icon: BriefcaseBusiness }
  ]

  const roleLabel = {
    student: 'Student',
    college: 'College',
    recruiter: 'Recruiter'
  }

  const updateForm = (field: string, value: string) => {
    setForm(previous => ({ ...previous, [field]: value }))
    setError('')
    setSuccess('')
  }

  const changeMode = (newMode: Mode) => {
    setMode(newMode)
    setError('')
    setSuccess('')
    setShowPassword(false)
    navigate(newMode === 'login' ? '/login' : '/register')
  }

  const selectRole = (newRole: Role) => {
    setRole(newRole)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (isSubmitting) return

    setError('')
    setSuccess('')

    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setIsSubmitting(true)

      // REGISTRATION
      if (mode === 'register') {
        if (!form.name.trim()) {
          setError('Please enter your full name.')
          return
        }

        if (
          role === 'student' &&
          (!form.college.trim() || !form.studentId.trim())
        ) {
          setError('Please enter your college name and student ID.')
          return
        }

        if (
          (role === 'college' || role === 'recruiter') &&
          !form.college.trim()
        ) {
          setError(
            role === 'college'
              ? 'Please enter your institution name.'
              : 'Please enter your company name.'
          )
          return
        }

        if (form.password.length < 8) {
          setError('Password must contain at least 8 characters.')
          return
        }

        if (form.password !== form.confirmPassword) {
          setError('Your passwords do not match.')
          return
        }

        await registerUser({
          full_name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role,
          organization_name: form.college.trim(),
          institution_student_id: role === 'student' ? form.studentId.trim() : undefined
        })

        setSuccess(
          `${roleLabel[role]} registration successful! Please sign in.`
        )

        setForm(previous => ({
          ...previous,
          name: '',
          college: '',
          studentId: '',
          password: '',
          confirmPassword: ''
        }))

        window.setTimeout(() => {
          setMode('login')
          setSuccess('')
          setShowPassword(false)
          navigate('/login')
        }, 1800)

        return
      }

      // LOGIN
      const response = await loginUser({
        email: form.email.trim(),
        password: form.password
      })

      // Verify selected role
      if (response.user.role !== role) {
        setError(
          `This account is registered as ${response.user.role}. Please select the correct role.`
        )
        return
      }

      if (!response.access_token) {
        throw new Error('Login succeeded but no access token was received.')
      }

      // Save login session
      sessionStorage.setItem(
        'skillbridge-token',
        response.access_token
      )

      sessionStorage.setItem(
        'skillbridge-user',
        JSON.stringify(response.user)
      )

      setSuccess('Login successful! Redirecting...')

      // Navigate according to user role
      if (response.user.role === 'student') {
        navigate('/dashboard')
      } else if (response.user.role === 'college') {
        navigate('/college-dashboard')
      } else {
        navigate('/recruiter-dashboard')
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">

      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />

      <header className="auth-header">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon">
            <BrainCircuit size={27} />
          </span>
          <span>Skill<span>Bridge</span></span>
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </header>

      <section className="auth-layout">

        <div className="auth-info">

          <div className="auth-eyebrow">
            <Sparkles size={15} />
            YOUR FUTURE STARTS HERE
          </div>

          <h1>
            Turn Your
            <br />
            <span>Potential</span>
            <br />
            Into Possibilities.
          </h1>

          <p>
            Build your skills, discover your strengths and connect
            with opportunities that move your career forward.
          </p>

          <div className="auth-benefits">

            <div>
              <span><CheckCircle2 size={18} /></span>
              <div>
                <strong>Discover your potential</strong>
                <small>Find career paths matching your skills.</small>
              </div>
            </div>

            <div>
              <span><CheckCircle2 size={18} /></span>
              <div>
                <strong>Build your portfolio</strong>
                <small>Showcase projects and achievements.</small>
              </div>
            </div>

            <div>
              <span><CheckCircle2 size={18} /></span>
              <div>
                <strong>Connect with opportunities</strong>
                <small>Get discovered by companies.</small>
              </div>
            </div>

          </div>

          <div className="auth-trust">
            <ShieldCheck size={19} />
            Your career journey, your control.
          </div>

        </div>

        <div className="auth-form-wrapper">
          <div className="auth-form-card">

            <div className="auth-card-top">
              <span className="auth-form-icon">
                {mode === 'login'
                  ? <Lock size={23} />
                  : <User size={23} />}
              </span>

              <span className="auth-mini-label">
                SKILLBRIDGE ACCOUNT
              </span>
            </div>

            <h2>
              {mode === 'login'
                ? 'Welcome Back!'
                : `Create ${roleLabel[role]} Account`}
            </h2>

            <p className="auth-subtitle">
              {mode === 'login'
                ? 'Sign in to continue your career journey.'
                : `Join SkillBridge as a ${roleLabel[role].toLowerCase()} and start your journey.`}
            </p>

            <label className="auth-label">
              {mode === 'login' ? 'Sign in as' : 'Create account as'}
            </label>

            <div className="role-selector">
              {roleOptions.map(option => {
                const Icon = option.icon

                return (
                  <button
                    type="button"
                    key={option.id}
                    className={`role-option ${
                      role === option.id ? 'selected' : ''
                    }`}
                    onClick={() => selectRole(option.id)}
                  >
                    <Icon size={19} />
                    <span>{option.label}</span>
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit}>

              {/* FULL NAME */}
              {mode === 'register' && (
                <>
                  <label className="auth-label">Full Name</label>

                  <div className="auth-input">
                    <User size={18} />

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={e => updateForm('name', e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </>
              )}

              {/* STUDENT FIELDS */}
              {mode === 'register' && role === 'student' && (
                <>
                  <label className="auth-label">
                    College / University
                  </label>

                  <div className="auth-input">
                    <GraduationCap size={18} />

                    <input
                      type="text"
                      placeholder="Enter your college name"
                      value={form.college}
                      onChange={e => updateForm('college', e.target.value)}
                      required
                    />
                  </div>

                  <label className="auth-label">Student ID</label>

                  <div className="auth-input">
                    <Building2 size={18} />

                    <input
                      type="text"
                      placeholder="Enter your student ID"
                      value={form.studentId}
                      onChange={e => updateForm('studentId', e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              {/* COLLEGE FIELDS */}
              {mode === 'register' && role === 'college' && (
                <>
                  <label className="auth-label">
                    College / Institution Name
                  </label>

                  <div className="auth-input">
                    <Building2 size={18} />

                    <input
                      type="text"
                      placeholder="Enter institution name"
                      value={form.college}
                      onChange={e => updateForm('college', e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              {/* RECRUITER FIELDS */}
              {mode === 'register' && role === 'recruiter' && (
                <>
                  <label className="auth-label">Company Name</label>

                  <div className="auth-input">
                    <BriefcaseBusiness size={18} />

                    <input
                      type="text"
                      placeholder="Enter company name"
                      value={form.college}
                      onChange={e => updateForm('college', e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              {/* EMAIL */}
              <label className="auth-label">Email Address</label>

              <div className="auth-input">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => updateForm('email', e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              {/* PASSWORD */}
              <label className="auth-label">Password</label>

              <div className="auth-input">
                <Lock size={18} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => updateForm('password', e.target.value)}
                  autoComplete={
                    mode === 'login'
                      ? 'current-password'
                      : 'new-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>

              {/* CONFIRM PASSWORD */}
              {mode === 'register' && (
                <>
                  <label className="auth-label">
                    Confirm Password
                  </label>

                  <div className="auth-input">
                    <Lock size={18} />

                    <input
                      type="password"
                      placeholder="Re-enter your password"
                      value={form.confirmPassword}
                      onChange={e =>
                        updateForm('confirmPassword', e.target.value)
                      }
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </>
              )}

              {/* REMEMBER ME */}
              {mode === 'login' && (
                <div className="auth-extra">
                  <label className="remember-option">
                    <input type="checkbox" />
                    Remember me
                  </label>

                  <span className="forgot-placeholder">
                    Forgot password?
                  </span>
                </div>
              )}

              {/* ERROR MESSAGE */}
              {error && (
                <div className="auth-message auth-error" role="alert">
                  {error}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <div className="auth-message auth-success" role="status">
                  {success}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create My Account'}

                {!isSubmitting && <ArrowRight size={18} />}
              </button>

            </form>

            <div className="auth-switch">
              {mode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() =>
                  changeMode(mode === 'login' ? 'register' : 'login')
                }
              >
                {mode === 'login' ? 'Create Account' : 'Sign In'}
              </button>
            </div>

            <div className="auth-security">
              <ShieldCheck size={15} />
              Secure account access
            </div>

          </div>
        </div>

      </section>

      <footer className="auth-footer">
        © 2026 SkillBridge. From Skills to Opportunities.
      </footer>

    </main>
  )
}

export default Auth
