
import { useState } from 'react'
import '../App.css'
import {
  ArrowRight,
  BrainCircuit,
  BriefcaseBusiness,
  GraduationCap,
  Target,
  Users,
  Sparkles,
  Network,
  Play,
  Menu,
  X,
} from 'lucide-react'

const features = [
  {
    icon: BrainCircuit,
    title: 'AI Career Intelligence',
    description: 'Get personalized career suggestions powered by AI.',
  },
  {
    icon: Target,
    title: 'Skill Gap Analyzer',
    description: 'Find what you lack. Focus on what matters.',
  },
  {
    icon: Network,
    title: 'Personalized Roadmaps',
    description: 'Structured learning paths designed for your career goals.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Career Opportunities',
    description: 'Discover internships and jobs from companies.',
  },
]

const ecosystem = [
  {
    icon: GraduationCap,
    title: 'Students',
    description:
      'Showcase your skills, build your profile and get noticed.',
  },
  {
    icon: Users,
    title: 'Colleges',
    description:
      'Recognize talent and empower your students.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Companies',
    description:
      'Discover skilled talent through projects and verified achievements.',
  },
]

const steps = [
  ['01', 'Build Your Profile', 'Showcase your skills and achievements.'],
  ['02', 'Discover Your Gaps', 'Understand what skills you need next.'],
  ['03', 'Learn & Improve', 'Follow your personalized learning roadmap.'],
  ['04', 'Get Discovered', 'Connect with colleges and recruiters.'],
]

function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <main className="sb-page">

      {/* BACKGROUND GLOW */}
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />

      {/* NAVIGATION */}
      <header className="sb-header">

        <a href="#" className="brand">
          <span className="brand-mark">
            <Network size={29} strokeWidth={2.8} />
          </span>

          <span>
            Skill<span>Bridge</span>
          </span>
        </a>

        <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
          <a className="nav-active" href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>

          <a href="#ecosystem" onClick={() => setMenuOpen(false)}>
            Our Ecosystem
          </a>

          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How It Works
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>
        </nav>

        <div className="nav-actions">
          <a href="/login" className="login-btn">
            Login
          </a>

          <a href="/register" className="get-started">
            Get Started <ArrowRight size={16} />
          </a>
        </div>

        <button
          className="mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </header>

      {/* HERO SECTION */}
      <section id="home" className="hero-section">

        <div className="hero-content">

          <div className="hero-label">
            <Sparkles size={15} />
            Your Career. Our Mission.
          </div>

          <h1>
            Build Your Skills.
            <br />
            Bridge Your <span>Future.</span>
          </h1>

          <p className="hero-description">
            Discover opportunities, upskill with purpose,
            and connect with the right people.
          </p>

          <div className="hero-buttons">

            <a href="/register" className="primary-btn">
              Start Your Journey
              <ArrowRight size={18} />
            </a>

            <a href="#how-it-works" className="secondary-btn">
              <Play size={17} />
              How It Works
            </a>

          </div>

          <div className="hero-stats">

            <div className="stat">
              <Users />
              <div>
                <strong>50K+</strong>
                <span>Students</span>
              </div>
            </div>

            <div className="stat-divider" />

            <div className="stat">
              <GraduationCap />
              <div>
                <strong>1K+</strong>
                <span>Colleges</span>
              </div>
            </div>

            <div className="stat-divider" />

            <div className="stat">
              <BriefcaseBusiness />
              <div>
                <strong>5K+</strong>
                <span>Companies</span>
              </div>
            </div>

          </div>

          <p className="sample-note">
            Illustrative platform targets · Not live user counts
          </p>

        </div>

        {/* HERO VISUAL */}
        <div className="hero-visual">

          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          {/* FLOATING AI CARD */}
          <div className="floating-card ai-float">
            <BrainCircuit />

            <div>
              <strong>
                AI Career
                <br />
                Intelligence
              </strong>
              <span>Know your potential</span>
            </div>
          </div>

          {/* FLOATING ROADMAP CARD */}
          <div className="floating-card roadmap-float">
            <Network />

            <div>
              <strong>
                Personalized
                <br />
                Roadmap
              </strong>
              <span>Learn & Grow</span>
            </div>
          </div>

          {/* FLOATING OPPORTUNITY CARD */}
          <div className="floating-card opportunity-float">
            <BriefcaseBusiness />

            <div>
              <strong>
                Dream
                <br />
                Opportunities
              </strong>
              <span>Get Discovered</span>
            </div>
          </div>

          {/* LAPTOP */}
          <div className="laptop">

            <div className="laptop-camera" />

            <div className="laptop-screen">

              <div className="screen-topbar">
                <span>◈ SkillBridge</span>
                <span>Career Dashboard</span>
              </div>

              <div className="screen-content">

                <div className="career-ring">
                  <div>
                    <strong>92%</strong>
                    <span>Career Match</span>
                  </div>
                </div>

                <div className="career-details">

                  <span className="recommendation">
                    Top Recommendation
                  </span>

                  <h3>Frontend Developer</h3>

                  <div className="skill-tags">
                    <span>React</span>
                    <span>TypeScript</span>
                    <span>Next.js</span>
                  </div>

                  <button className="view-details">
                    View Details <ArrowRight size={12} />
                  </button>

                </div>

              </div>

              <div className="chart-area">

                <svg
                  viewBox="0 0 440 100"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Illustrative career growth chart"
                >
                  <defs>
                    <linearGradient id="chartLine" x1="0" x2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#d946ef" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M0 78 L55 60 L100 68 L150 40 L200 54 L250 25 L300 38 L350 16 L400 22 L440 4"
                    fill="none"
                    stroke="url(#chartLine)"
                    strokeWidth="2.5"
                  />

                  {[
                    [0, 78],
                    [55, 60],
                    [100, 68],
                    [150, 40],
                    [200, 54],
                    [250, 25],
                    [300, 38],
                    [350, 16],
                    [400, 22],
                    [440, 4],
                  ].map(([x, y], index) => (
                    <circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="3"
                      fill="#a78bfa"
                    />
                  ))}

                </svg>

              </div>

            </div>

            <div className="laptop-base" />

          </div>

          <div className="hero-glow" />

        </div>

      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="features-section">

        <div className="section-heading">
          <span>POWERED BY INNOVATION</span>

          <h2>
            Smart Features for a Smarter Career
          </h2>

          <p>
            Everything you need to develop your skills
            and move towards your career goals.
          </p>
        </div>

        <div className="feature-grid">

          {features.map(({ icon: Icon, title, description }) => (

            <article className="feature-card" key={title}>

              <Icon className="feature-icon" size={37} />

              <div className="feature-text">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>

              <span className="round-arrow">
                <ArrowRight size={17} />
              </span>

            </article>

          ))}

        </div>

      </section>

      {/* ECOSYSTEM SECTION */}
      <section id="ecosystem" className="ecosystem-section">

        <div className="ecosystem-intro">

          <h2>
            Our <span>Ecosystem</span>
          </h2>

          <p>
            A connected platform for everyone in your career journey.
          </p>

          <a href="#how-it-works" className="explore-btn">
            Explore More <ArrowRight size={15} />
          </a>

        </div>

        <div className="ecosystem-grid">

          {ecosystem.map(({ icon: Icon, title, description }) => (

            <article className="ecosystem-card" key={title}>

              <Icon className="ecosystem-icon" size={34} />

              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>

              <span className="round-arrow">
                <ArrowRight size={16} />
              </span>

            </article>

          ))}

        </div>

        <div className="grow-message">
          <span>Let's</span>
          <strong>Grow Together</strong>
          <Sparkles size={23} />
        </div>

      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="how-section">

        <div className="section-heading">

          <span>YOUR JOURNEY</span>

          <h2>
            From Skills to Opportunities
          </h2>

        </div>

        <div className="steps-grid">

          {steps.map(([number, title, description]) => (

            <article className="step-card" key={number}>

              <span>{number}</span>

              <h3>{title}</h3>

              <p>{description}</p>

            </article>

          ))}

        </div>

      </section>

      {/* ABOUT / CALL TO ACTION */}
      <section id="about" className="about-section">

        <div className="about-glow" />

        <h2>
          Talent Has No Boundaries.
        </h2>

        <p>
          SkillBridge connects students, colleges and companies
          through skills, practical work and opportunities.
        </p>

        <a href="/register" className="primary-btn">
          Join SkillBridge <ArrowRight size={17} />
        </a>

      </section>

      {/* FOOTER */}
      <footer className="sb-footer">

        <a href="#home" className="brand footer-brand">

          <span className="brand-mark">
            <Network size={25} />
          </span>

          <span>
            Skill<span>Bridge</span>
          </span>

        </a>

        <div className="footer-divider" />

        <p>
          © 2026 SkillBridge. From Skills to Opportunities.
        </p>

        <div className="social-links">

          <a href="#ecosystem" aria-label="Community">
            <Users size={19} />
          </a>

          <a href="#ecosystem" aria-label="Career Network">
            <BriefcaseBusiness size={19} />
          </a>

          <a href="#ecosystem" aria-label="Education">
            <GraduationCap size={19} />
          </a>

          <a href="#features" aria-label="Discover">
            <Sparkles size={19} />
          </a>

        </div>

      </footer>

    </main>
  )
}

export default Home
