import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useStore from '../store/useStore'
import './SectionPanel.css'

const SECTION_CONTENT = {
  projects: {
    title: 'Featured Projects',
    items: [
      {
        name: 'ASTA.IS',
        description: 'AI-powered SaaS platform for intelligent workflow automation and natural language processing, enabling teams to build and deploy AI agents without code.',
        tech: ['React', 'Python', 'FastAPI', 'LLM', 'PostgreSQL'],
        status: 'Live',
        icon: '◆'
      },
      {
        name: 'COSMORA',
        description: 'The Living Portfolio Universe — an immersive 3D portfolio experience built with Three.js and React, featuring interactive planetary navigation.',
        tech: ['React', 'Three.js', 'GSAP', 'R3F', 'WebGL'],
        status: 'Live',
        icon: '◈'
      },
      {
        name: 'NeuroSync AI',
        description: 'Real-time neural network visualization platform with WebGL rendering pipeline',
        tech: ['React', 'Three.js', 'Python', 'TensorFlow'],
        status: 'Live',
        icon: '⚡'
      },
      {
        name: 'Quantum Wallet',
        description: 'Next-gen cryptocurrency wallet with biometric authentication and AI trading',
        tech: ['Next.js', 'Solidity', 'Rust', 'WebAssembly'],
        status: 'Beta',
        icon: '◉'
      },
      {
        name: 'HoloMeet',
        description: 'Spatial video conferencing with 3D avatar system and real-time translation',
        tech: ['WebRTC', 'Three.js', 'Node.js', 'GPT-4'],
        status: 'Live',
        icon: '◇'
      },
      {
        name: 'EcoTrack',
        description: 'Carbon footprint monitoring platform with satellite data integration',
        tech: ['Vue.js', 'D3.js', 'Python', 'AWS'],
        status: 'Live',
        icon: '⬡'
      }
    ]
  },
  skills: {
    title: 'Skills & Expertise',
    categories: [
      {
        name: 'Frontend',
        skills: [
          { name: 'React / Next.js', level: 97 },
          { name: 'Three.js / WebGL', level: 94 },
          { name: 'TypeScript', level: 96 },
          { name: 'CSS / Animations', level: 92 }
        ]
      },
      {
        name: 'Backend',
        skills: [
          { name: 'Node.js', level: 93 },
          { name: 'Python', level: 90 },
          { name: 'Rust', level: 78 },
          { name: 'GraphQL', level: 88 }
        ]
      },
      {
        name: 'AI / ML',
        skills: [
          { name: 'TensorFlow', level: 85 },
          { name: 'LLM Integration', level: 91 },
          { name: 'Computer Vision', level: 82 },
          { name: 'NLP', level: 86 }
        ]
      }
    ]
  },
  about: {
    title: 'About Me',
    intro: "Student & Passionate Tech Enthusiast",
    bio: "I'm Dhruv Shukla — a student and a passionate tech enthusiast. I'm currently focused on learning and practicing Ethical Hacking, while also building strong skills in Frontend Development and Video Editing.",
    role: "Lately, I've been exploring 3D web experiences and diving into the world of digital business and creative technology. I enjoy creating things that are not just functional, but immersive and visually engaging — blending code, design, and innovation.",
    skills: [
      { label: 'Hacking', items: 'Ethical Hacking, Penetration Testing, OSINT, Network Security' },
      { label: 'Frontend', items: 'React, Three.js, HTML, CSS, JavaScript, Vite' },
      { label: 'Creative', items: 'Video Editing, Motion Design, 3D Web, UI/UX' },
      { label: 'Exploring', items: 'Digital Business, Creative Technology, AI Tools' }
    ],
    stats: [
      { label: 'Current Focus', value: '🔐' },
      { label: 'Web Projects', value: '3D' },
      { label: 'Learning Mode', value: 'ON' },
      { label: 'Coffee Cups', value: '∞' }
    ],
    philosophy: 'This universe you\'re exploring is a reflection of my journey, curiosity, and the systems I\'m building along the way.'
  },
  contact: {
    title: 'Get In Touch',
    email: 'dhruvshukla6118@gmail.com',
    links: [
      { label: 'GitHub', url: 'https://github.com/Programmer-Dhruv', icon: '⟐' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dhruv-shukla-038920369', icon: '◉' },
      { label: 'Twitter', url: '#', icon: '◈' },
      { label: 'Dribbble', url: '#', icon: '◆' }
    ],
    availability: 'Currently open to freelance projects and collaborations.'
  }
}

function ProjectsContent({ data }) {
  return (
    <div className="panel-content">
      {data.items.map((project, i) => (
        <div key={i} className="project-card" style={{ animationDelay: `${i * 0.08}s` }}>
          <div className="project-header">
            <div className="project-title-row">
              {project.icon && <span className="project-icon">{project.icon}</span>}
              <h3 className="project-name">{project.name}</h3>
            </div>
            <span className={`project-status ${project.status.toLowerCase()}`}>{project.status}</span>
          </div>
          <p className="project-desc">{project.description}</p>
          <div className="project-tech">
            {project.tech.map((t) => (
              <span key={t} className="tech-tag">{t}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function SkillsContent({ data }) {
  return (
    <div className="panel-content">
      {data.categories.map((cat, ci) => (
        <div key={ci} className="skill-category" style={{ animationDelay: `${ci * 0.1}s` }}>
          <h3 className="skill-cat-name">{cat.name}</h3>
          <div className="skill-list">
            {cat.skills.map((skill, si) => (
              <div key={si} className="skill-item">
                <div className="skill-info">
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-level">{skill.level}%</span>
                </div>
                <div className="skill-bar">
                  <div
                    className="skill-fill"
                    style={{
                      width: `${skill.level}%`,
                      animationDelay: `${(ci * 4 + si) * 0.08}s`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function AboutContent({ data }) {
  return (
    <div className="panel-content">
      <div className="about-intro">
        <span className="about-role">{data.intro}</span>
      </div>
      <p className="about-bio">{data.bio}</p>
      <p className="about-role-text">{data.role}</p>
      <div className="about-skills">
        {data.skills.map((skill, i) => (
          <div key={i} className="about-skill-row" style={{ animationDelay: `${i * 0.06}s` }}>
            <span className="about-skill-label">{skill.label}</span>
            <span className="about-skill-items">{skill.items}</span>
          </div>
        ))}
      </div>
      <div className="about-stats">
        {data.stats.map((stat, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>
      <blockquote className="about-philosophy">{data.philosophy}</blockquote>
    </div>
  )
}

function ContactContent({ data }) {
  return (
    <div className="panel-content">
      <p className="contact-availability">{data.availability}</p>
      <a href={`mailto:${data.email}`} className="contact-email" id="contact-email">{data.email}</a>
      <div className="contact-links">
        {data.links.map((link, i) => (
          <a
            key={i}
            href={link.url}
            className="contact-link"
            id={`contact-${link.label.toLowerCase()}`}
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <span className="contact-link-icon">{link.icon}</span>
            <span>{link.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function SectionPanel() {
  const panelRef = useRef()
  const { activeSection, isPanelOpen, closePanel } = useStore()
  const section = useStore((s) => s.getActiveSection())
  const content = SECTION_CONTENT[activeSection]

  useEffect(() => {
    if (!panelRef.current) return

    if (isPanelOpen && content) {
      gsap.fromTo(panelRef.current,
        { x: 60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 1.2 }
      )
    } else {
      gsap.to(panelRef.current, { x: 60, opacity: 0, duration: 0.3, ease: 'power2.in' })
    }
  }, [isPanelOpen, activeSection, content])

  if (!content || !section) return null

  const renderContent = () => {
    switch (activeSection) {
      case 'projects': return <ProjectsContent data={content} />
      case 'skills': return <SkillsContent data={content} />
      case 'about': return <AboutContent data={content} />
      case 'contact': return <ContactContent data={content} />
      default: return null
    }
  }

  return (
    <div
      ref={panelRef}
      className={`section-panel ${isPanelOpen ? 'open' : ''}`}
      id="section-panel"
      style={{ '--section-color': section.color, opacity: 0 }}
    >
      <div className="panel-header">
        <div className="panel-title-group">
          <div className="panel-accent-line" />
          <h2 className="panel-title">{content.title}</h2>
        </div>
        <button className="panel-close" id="panel-close" onClick={closePanel}>✕</button>
      </div>
      <div className="panel-body">
        {renderContent()}
      </div>
    </div>
  )
}
