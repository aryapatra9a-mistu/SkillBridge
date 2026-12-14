
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import StudentProfile from './pages/StudentProfile'
import Projects from './pages/Projects'
import Achievements from './pages/Achievements'
import Certificates from './pages/Certificates'
import CareerMatch from './pages/CareerMatch'
import InterviewPreparation from './pages/InterviewPreparation'
import LearningContent from './pages/LearningContent'

import CollegeDashboard from './pages/CollegeDashboard'
import CollegeStudents from './pages/CollegeStudents'
import CollegeStudentPortfolio from './pages/CollegeStudentPortfolio'
import CollegeProjects from './pages/CollegeProjects'
import CollegeCertificates from './pages/CollegeCertificates'
import CollegeAchievements from './pages/CollegeAchievements'
import CollegeVerification from './pages/CollegeVerification'

import RecruiterDashboard from './pages/RecruiterDashboard'
import RecruiterFindStudents from './pages/RecruiterFindStudents'
import RecruiterSavedStudents from './pages/RecruiterSavedStudents'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth />} />

        {/* Student pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<StudentProfile />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/certificates" element={<Certificates />} />
        <Route path="/career-match" element={<CareerMatch />} />
        <Route path="/interview-prep" element={<InterviewPreparation />} />
        <Route path="/learning-content" element={<LearningContent />} />

        {/* College pages */}
        <Route path="/college-dashboard" element={<CollegeDashboard />} />
        <Route path="/college-students" element={<CollegeStudents />} />
        <Route path="/college-projects" element={<CollegeProjects />} />
        <Route path="/college-certificates" element={<CollegeCertificates />} />
        <Route path="/college-achievements" element={<CollegeAchievements />} />
        <Route path="/college-verification" element={<CollegeVerification />} />

        {/* College student portfolios */}
        <Route
          path="/college-student/:studentId"
          element={<CollegeStudentPortfolio />}
        />
        <Route
          path="/college-students/:studentId/portfolio"
          element={<CollegeStudentPortfolio />}
        />

        {/* Recruiter pages */}
        <Route
          path="/recruiter-dashboard"
          element={<RecruiterDashboard />}
        />
        <Route
          path="/recruiter-find-students"
          element={<RecruiterFindStudents />}
        />
        <Route
          path="/recruiter-saved-students"
          element={<RecruiterSavedStudents />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
