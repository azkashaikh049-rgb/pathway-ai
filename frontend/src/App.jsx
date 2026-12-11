import { useState, useEffect, useRef } from 'react'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
import './App.css'

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

const Icon = ({ name }) => {
  const p = {
    cap: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5" /></>,
    bag: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 13h18" /></>,
    sprout: <><path d="M12 21v-9" /><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5z" /></>,
  }
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]}</svg>
}

const FormatMessage = ({ text }) => {
  const cleaned = text.replace(/^###\s*/gm, '').replace(/^##\s*/gm, '')
  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={idx}>{part.slice(2, -2)}</strong>
          : <span key={idx}>{part}</span>
      )}
    </>
  )
}

const MOODS = [
  { emoji: '😌', label: 'Calm & Focused' },
  { emoji: '🤔', label: 'Confused / Need Clarity' },
  { emoji: '😰', label: 'Stressed / Overwhelmed' },
  { emoji: '🚀', label: 'Motivated & Ready' },
]

const AVATAR_SUGGESTIONS = {
  student: [
    'Help me build a daily study timetable',
    'I feel stressed before exams, guide me',
    'How should I choose my career path?',
  ],
  founder: [
    'How do I start my business on a small budget?',
    'Help me price my products for good profit',
    'How can I attract more local customers?',
  ],
  growth: [
    'I want better daily study & morning habits',
    'I overthink a lot, help me stay calm',
    'How can I build more self-confidence?',
  ],
}

const STAGES = [
  { x: 7.5, y: 86, t: 'Where you are now', d: 'Share your goals, worries and strengths in a short, private intake.' },
  { x: 47.5, y: 53, t: 'The plan', d: 'Build a clear step-by-step plan with a counsellor and AI support.' },
  { x: 92.5, y: 13, t: 'Where you are headed', d: 'Track your progress and celebrate every milestone you reach.' },
]

const SERVICES = [
  {
    id: 'student',
    shortLabel: 'Student Counselling',
    icon: 'cap',
    title: 'Student Counselling & Academic Support',
    text: 'Calm, practical help for exam stress, study habits and choosing a course or career.',
    items: ['Exam & Pomodoro Study Planner', 'Career & Skill-Gap Analyzer', '1-on-1 Follow-up Chat & Live Study Roadmap'],
  },
  {
    id: 'founder',
    shortLabel: 'Business Counselling',
    icon: 'bag',
    title: 'Business Counselling & Growth Guidance',
    text: '1-on-1 step-by-step guidance from shop setup to launch, with a live action roadmap.',
    items: ['1-on-1 Follow-up Counselling & Live Roadmap', 'Strategy, Market Analyzer & Stock Manager', 'Customer/Investor Roleplay & Break-Even Calculator'],
  },
  {
    id: 'growth',
    shortLabel: 'Personal Counselling',
    icon: 'sprout',
    title: 'Self-Development & Life Guidance',
    text: 'Build habits, resilience and direction, one small step at a time.',
    items: ['21-Day Habit & Streak Tracker', 'Thought Challenger (Cognitive Reframing)', '1-on-1 Empathetic Mindset & Habit Chat'],
  },
]

const PATHS = [
  { id: 'student', icon: 'cap', label: 'Student', tag: 'Study smarter, stress less, and choose your direction with confidence.', feats: ['Exam & Pomodoro Study Planner', 'Career & Skill-Gap Analyzer', '1-on-1 Live Academic Roadmap'], week: ['Mon: Map your subjects & weak topics', 'Wed: Complete two 25-min Pomodoro blocks', 'Fri: Review career skill-gap steps'] },
  { id: 'founder', icon: 'bag', label: 'Entrepreneur', tag: 'Turn big ideas into clear decisions and steady momentum.', feats: ['1-on-1 Live Business Roadmap & Stock Manager', 'Customer & Investor Roleplay Simulator', 'Break-Even & Profit Margin Calculator'], week: ['Mon: Finalize shop setup & materials', 'Wed: Practice customer negotiation roleplay', 'Fri: Check break-even & stock alerts'] },
  { id: 'growth', icon: 'sprout', label: 'Personal Growth', tag: 'Build habits, resilience and a life that feels like yours.', feats: ['21-Day Habit & Streak Tracker', 'Thought Challenger (Reframing)', 'Empathetic 1-on-1 Life Guidance'], week: ['Mon: Pick one 21-day daily habit', 'Wed: Reframe one stressful thought', 'Fri: Check in on your streak'] },
]

const JOURNEY = [
  { t: 'Discover', d: 'Explore your strengths, values and what is weighing on you, with no pressure.' },
  { t: 'Plan', d: 'Turn what you learned into two or three clear goals you actually care about.' },
  { t: 'Practise', d: 'Take small weekly actions, supported by tools, reminders and guidance.' },
  { t: 'Reflect', d: 'Look back on your progress, notice patterns and adjust your plan.' },
  { t: 'Thrive', d: 'Build lasting habits and confidence, and set your next big goal.' },
]

const GOALS = [{ t: 'Finish career quiz', p: 80 }, { t: '7-day journal streak', p: 60 }, { t: 'Weekly study plan', p: 40 }]
const RINGS = [[72, 'Wellbeing', '#E9A69A'], [58, 'Goals', '#D6B779'], [85, 'Consistency', '#DCD5F4']]
const BADGES = [['First check-in', true], ['3-day streak', true], ['Goal setter', false]]

const STEPS = [
  { t: 'Create your account', d: 'Sign up free in under a minute. Your details stay private.' },
  { t: 'Tell us what you need', d: 'Pick a focus area and answer a few gentle questions.' },
  { t: 'Get your guidance', d: 'Chat with our AI guide, or book time with a human counsellor.' },
  { t: 'Grow and track', d: 'Set goals, log your mood and watch your progress build.' },
]

const WHY = [
  ['Private by design', 'Your conversations and journals belong to you, and only you can see them.'],
  ['Human and AI together', 'Instant AI support any hour, with real counsellors for the moments that matter.'],
  ['One place for everything', 'Study, career, wellbeing and goals, together instead of scattered across apps.'],
  ['Made for beginners', 'Plain language, no pressure and no jargon. Start wherever you are.'],
]

const QUOTES = [
  ['A.S.', 'Student', 'The study planner and calm check-ins made exam season feel manageable for the first time.'],
  ['R.M.', 'Founder', 'Writing down decisions helped me stop second-guessing and start moving again.'],
  ['K.P.', 'Working professional', 'Small daily reflections added up. I feel clearer about what I want next.'],
]

const SOCIAL = [['in', 'LinkedIn'], ['ig', 'Instagram'], ['x', 'X'], ['yt', 'YouTube']]

function Tilt({ className, children }) {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg')
    ref.current.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 9 + 'deg')
  }
  const leave = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg') }
  return <article ref={ref} className={className} onMouseMove={move} onMouseLeave={leave}>{children}</article>
}

const Ring = ({ v, label, color }) => (
  <div className="ring rv" style={{ '--off': 100 - v }}>
    <div className="ring-box">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle className="bg" cx="22" cy="22" r="18" pathLength="100" />
        <circle className="fg" cx="22" cy="22" r="18" pathLength="100" style={{ stroke: color }} />
      </svg>
      <b>{v}%</b>
    </div>
    <span>{label}</span>
  </div>
)

function AuthModal({ mode, setMode, onClose, onSuccess, recoveryTokens, clearRecovery }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const signup = mode === 'signup'
  const forgot = mode === 'forgot'
  const reset = mode === 'reset'

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  useEffect(() => {
    setError('')
    setInfo('')
  }, [mode])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setInfo('')

    if (reset) {
      try {
        const res = await fetch(`${API_URL}/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_token: recoveryTokens?.access_token || '',
            refresh_token: recoveryTokens?.refresh_token || '',
            new_password: password,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.detail || 'Could not update password')
        clearRecovery()
        setPassword('')
        setInfo(data.message)
        setMode('login')
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
      return
    }

    if (forgot) {
      try {
        const res = await fetch(`${API_URL}/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.detail || 'Could not send reset email')
        setInfo(data.message)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
      return
    }

    const url = signup ? `${API_URL}/auth/signup` : `${API_URL}/auth/login`
    const payload = signup ? { email, password, full_name: fullName } : { email, password }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Authentication failed')

      if (signup) {
        onSuccess({ email: data.email, id: data.user_id, full_name: fullName }, 'Account created! Welcome to Pathway.')
      } else {
        localStorage.setItem('pathway_token', data.access_token)
        onSuccess(data.user, 'Logged in successfully!')
      }
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={reset ? 'Set new password' : forgot ? 'Reset password' : signup ? 'Sign up' : 'Log in'} onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <form onSubmit={handleSubmit}>
          <h3>{reset ? 'Set a new password' : forgot ? 'Reset your password' : signup ? 'Create your account' : 'Log in to your space'}</h3>
          {!reset && (
            <div className="tabs">
              <button type="button" className={signup ? 'on' : ''} onClick={() => setMode('signup')}>Sign up</button>
              <button type="button" className={!signup ? 'on' : ''} onClick={() => setMode('login')}>Log in</button>
            </div>
          )}
          {error && <p style={{ color: '#c0392b', fontSize: '14px', marginBottom: '10px' }}>{error}</p>}
          {info && <p style={{ color: '#174A48', fontSize: '14px', marginBottom: '10px', fontWeight: 500 }}>{info}</p>}
          {signup && (
            <label>
              Full name
              <input required autoFocus value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
            </label>
          )}
          {!reset && (
            <label>
              Email
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
          )}
          {!forgot && (
            <label>
              {reset ? 'New password' : 'Password'}
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
            </label>
          )}
          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                style={{ background: 'none', border: 'none', color: '#174A48', textDecoration: 'underline', cursor: 'pointer', fontSize: '13px', padding: 0 }}
              >
                Forgot password?
              </button>
            </div>
          )}
          <button className="btn teal full" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : reset ? 'Save new password' : forgot ? 'Send reset link' : signup ? 'Create account' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function App() {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [auth, setAuth] = useState(null)
  const [recoveryTokens, setRecoveryTokens] = useState(null)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pathway_user')
    return saved ? JSON.parse(saved) : null
  })
  const [stage, setStage] = useState(0)
  const [open, setOpen] = useState(null)
  const [path, setPath] = useState(0)
  const [savedPathId, setSavedPathId] = useState('student')
  const [jy, setJy] = useState(0)
  const [done, setDone] = useState([false, false, false])
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [subbed, setSubbed] = useState(false)
  const [toast, setToast] = useState('')
  const [backendStatus, setBackendStatus] = useState('Checking...')

  // Collapsible Sidebar, Live Avatar Mentor, File Upload & Profile View States
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true))
  const [counsellingMode, setCounsellingMode] = useState('text') // 'text' | 'avatar'
  const [avatarGender, setAvatarGender] = useState('ananya') // 'ananya' | 'aarav'
  const [avatarVoiceOn, setAvatarVoiceOn] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [attachedFile, setAttachedFile] = useState(null)
  const [showProfileView, setShowProfileView] = useState(false)
  const [allUserSessions, setAllUserSessions] = useState([])
  const fileInputRef = useRef(null)

  // Core Counsellor States
  const [activeCounsellingField, setActiveCounsellingField] = useState(null)
  const [activeTool, setActiveTool] = useState('chat')
  const [sessions, setSessions] = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [roadmap, setRoadmap] = useState(null)
  const chatEndRef = useRef(null)

  // Guided Intake, Persona, Cross-Session Memory & Voice
  const [persona, setPersona] = useState('empathetic')
  const [selectedMood, setSelectedMood] = useState('🤔 Confused / Need Clarity')
  const [intakeGoal, setIntakeGoal] = useState('')
  const [memoryBanner, setMemoryBanner] = useState(null)
  const [isListening, setIsListening] = useState(false)

  // Business Tools States
  const [bizType, setBizType] = useState('')
  const [bizBudget, setBizBudget] = useState('')
  const [bizObjective, setBizObjective] = useState('')
  const [bizIdea, setBizIdea] = useState('')
  const [bizMarket, setBizMarket] = useState('')

  // Business Stock Manager States
  const [stockItems, setStockItems] = useState([])
  const [stockLoading, setStockLoading] = useState(false)
  const [itemName, setItemName] = useState('')
  const [itemCategory, setItemCategory] = useState('')
  const [itemQty, setItemQty] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemLowLimit, setItemLowLimit] = useState('5')
  const [stockSearch, setStockSearch] = useState('')
  const [stockAiAdvice, setStockAiAdvice] = useState('')
  const [stockAiLoading, setStockAiLoading] = useState(false)

  // Business Tool 4: Scenario Roleplay Simulator States
  const [roleplayScenario, setRoleplayScenario] = useState('customer')
  const [roleplayContext, setRoleplayContext] = useState('')
  const [roleplayStarted, setRoleplayStarted] = useState(false)
  const [roleplayMessages, setRoleplayMessages] = useState([])
  const [roleplayInput, setRoleplayInput] = useState('')
  const [roleplayLoading, setRoleplayLoading] = useState(false)
  const [roleplayScorecard, setRoleplayScorecard] = useState('')

  // Business Tool 5: Break-Even & Profit Margin Calculator States
  const [calcCostPrice, setCalcCostPrice] = useState('250')
  const [calcSellPrice, setCalcSellPrice] = useState('600')
  const [calcFixedCosts, setCalcFixedCosts] = useState('14000')

  // Student Tools States
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60)
  const [pomodoroRunning, setPomodoroRunning] = useState(false)
  const [pomodoroMode, setPomodoroMode] = useState('focus')
  const [studySubjects, setStudySubjects] = useState('')
  const [studyWeak, setStudyWeak] = useState('')
  const [studyExamDate, setStudyExamDate] = useState('')
  const [studyHours, setStudyHours] = useState('3 hours')
  const [careerEdu, setCareerEdu] = useState('')
  const [careerInterests, setCareerInterests] = useState('')
  const [careerTarget, setCareerTarget] = useState('')

  // Self-Development Tools States
  const [habits, setHabits] = useState([])
  const [habitsLoading, setHabitsLoading] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')
  const [reframeThought, setReframeThought] = useState('')
  const [reframeSituation, setReframeSituation] = useState('')

  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 3000) }
  const nav = (id) => {
    setMenu(false)
    setShowProfileView(false)
    if (activeCounsellingField) {
      setActiveCounsellingField(null)
      window.history.pushState(null, '', '/')
      setTimeout(() => go(id), 60)
    } else {
      go(id)
    }
  }
  const openAuth = (m) => { setMenu(false); setAuth(m) }

  // Fetch all sessions across all 3 fields for Profile Dashboard
  const openProfileDashboard = async () => {
    if (!user) {
      openAuth('login')
      return
    }
    setShowProfileView(true)
    try {
      const [sRes, fRes, gRes] = await Promise.all([
        fetch(`${API_URL}/guidance/sessions/${user.id}/student`).then((r) => r.json()).catch(() => ({ sessions: [] })),
        fetch(`${API_URL}/guidance/sessions/${user.id}/founder`).then((r) => r.json()).catch(() => ({ sessions: [] })),
        fetch(`${API_URL}/guidance/sessions/${user.id}/growth`).then((r) => r.json()).catch(() => ({ sessions: [] })),
      ])
      const combined = [
        ...(sRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Career & Student Guidance', fieldId: 'student' })),
        ...(fRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Business Guidance', fieldId: 'founder' })),
        ...(gRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Self-Development', fieldId: 'growth' })),
      ]
      setAllUserSessions(combined)
    } catch {
      setAllUserSessions([])
    }
  }

  // Avatar Speech Output Helper
  const speakAvatarText = (text) => {
    if (!avatarVoiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const cleanText = text.replace(/[*#_`]/g, '')
    const utter = new SpeechSynthesisUtterance(cleanText)
    utter.lang = 'en-IN'
    utter.rate = 1.0
    utter.pitch = avatarGender === 'ananya' ? 1.15 : 0.92
    utter.onstart = () => setIsSpeaking(true)
    utter.onend = () => setIsSpeaking(false)
    utter.onerror = () => setIsSpeaking(false)
    window.speechSynthesis.speak(utter)
  }

  // File Upload Handler
  const handleFileAttach = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result.slice(0, 3500) : ''
      setAttachedFile({ name: file.name, type: file.type, textSnippet: content })
      say(`Attached: ${file.name}`)
    }
    if (file.type.startsWith('text/') || /\.(txt|md|csv|json|py|js|html)$/i.test(file.name)) {
      reader.readAsText(file)
    } else {
      setAttachedFile({ name: file.name, type: file.type, textSnippet: '' })
      say(`Attached: ${file.name}`)
    }
    e.target.value = ''
  }

  // Pomodoro Timer Countdown
  useEffect(() => {
    if (!pomodoroRunning) return
    const timer = setInterval(() => {
      setPomodoroSeconds((prev) => {
        if (prev <= 1) {
          setPomodoroRunning(false)
          if (pomodoroMode === 'focus') {
            say('25-minute focus session complete! Take a 5-minute break.')
            setPomodoroMode('break')
            return 5 * 60
          } else {
            say('Break finished! Ready for your next focus session.')
            setPomodoroMode('focus')
            return 25 * 60
          }
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [pomodoroRunning, pomodoroMode])

  const formatTimer = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0')
    const s = String(secs % 60).padStart(2, '0')
    return `${m}:${s}`
  }

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      say('Voice input is supported in Chrome or Edge browser.')
      return
    }
    if (isListening) return

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    setIsListening(true)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
    }
    recognition.onerror = () => {
      setIsListening(false)
      say('Could not capture voice. Please try again.')
    }
    recognition.onend = () => {
      setIsListening(false)
    }
    recognition.start()
  }

  // Roleplay Simulator Handlers
  const handleStartRoleplay = async (e) => {
    e.preventDefault()
    if (!roleplayContext.trim() || roleplayLoading) return
    setRoleplayStarted(true)
    setRoleplayScorecard('')
    setRoleplayMessages([])
    setRoleplayLoading(true)

    try {
      const res = await fetch(`${API_URL}/guidance/business/roleplay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: roleplayScenario,
          business_context: roleplayContext,
          user_message: 'Hello, I am ready to start the roleplay. You can ask your first tough question.',
          history: [],
          finish_and_score: false,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Roleplay failed')
      setRoleplayMessages([{ role: 'ai', text: data.reply }])
    } catch (err) {
      say(err.message)
      setRoleplayStarted(false)
    } finally {
      setRoleplayLoading(false)
    }
  }

  const handleSendRoleplayTurn = async (e) => {
    e.preventDefault()
    const msg = roleplayInput.trim()
    if (!msg || roleplayLoading) return
    const updatedHistory = [...roleplayMessages, { role: 'user', text: msg }]
    setRoleplayMessages(updatedHistory)
    setRoleplayInput('')
    setRoleplayLoading(true)

    try {
      const res = await fetch(`${API_URL}/guidance/business/roleplay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: roleplayScenario,
          business_context: roleplayContext,
          user_message: msg,
          history: roleplayMessages,
          finish_and_score: false,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Roleplay error')
      setRoleplayMessages([...updatedHistory, { role: 'ai', text: data.reply }])
    } catch (err) {
      say(err.message)
    } finally {
      setRoleplayLoading(false)
    }
  }

  const handleFinishRoleplayScore = async () => {
    if (roleplayMessages.length === 0 || roleplayLoading) return
    setRoleplayLoading(true)
    try {
      const res = await fetch(`${API_URL}/guidance/business/roleplay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: roleplayScenario,
          business_context: roleplayContext,
          user_message: 'Please evaluate my performance.',
          history: roleplayMessages,
          finish_and_score: true,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not generate scorecard')
      setRoleplayScorecard(data.reply)
    } catch (err) {
      say(err.message)
    } finally {
      setRoleplayLoading(false)
    }
  }

  const fetchSessionsList = async (userId, fieldId) => {
    if (!userId) return []
    try {
      const res = await fetch(`${API_URL}/guidance/sessions/${userId}/${fieldId}`)
      const data = await res.json()
      setSessions(data?.sessions || [])
      return data?.sessions || []
    } catch {
      return []
    }
  }

  const fetchCrossSessionMemory = async (userId, fieldId) => {
    if (!userId) {
      setMemoryBanner(null)
      return
    }
    try {
      const res = await fetch(`${API_URL}/guidance/memory/${userId}/${fieldId}`)
      const data = await res.json()
      setMemoryBanner(data?.has_memory ? data : null)
    } catch {
      setMemoryBanner(null)
    }
  }

  const fetchUserHabits = async (userId = user?.id) => {
    if (!userId) {
      setHabits([])
      return
    }
    setHabitsLoading(true)
    try {
      const res = await fetch(`${API_URL}/guidance/growth/habits/${userId}`)
      const data = await res.json()
      setHabits(data?.habits || [])
    } catch {
      // Ignore
    } finally {
      setHabitsLoading(false)
    }
  }

  const openHabitsTracker = async () => {
    setActiveTool('habits')
    if (user?.id) await fetchUserHabits(user.id)
  }

  const handleAddHabit = async (e) => {
    e.preventDefault()
    if (!user?.id) {
      openAuth('login')
      return
    }
    if (!newHabitName.trim()) return
    try {
      const res = await fetch(`${API_URL}/guidance/growth/habits/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, habit_name: newHabitName, target_days: 21 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not add habit')
      setHabits((prev) => [data.habit, ...prev])
      setNewHabitName('')
      say('21-Day Habit added!')
    } catch (err) {
      say(err.message)
    }
  }

  const handleCheckinHabit = async (habitId) => {
    try {
      const res = await fetch(`${API_URL}/guidance/growth/habits/checkin/${habitId}`, {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok) throw new Error('Check-in failed')
      if (data.already_checked) {
        say('Already checked in for today! Keep going.')
      } else {
        setHabits((prev) => prev.map((h) => (h.id === habitId ? data.habit : h)))
        say(`Streak updated: ${data.habit.streak_days} / ${data.habit.target_days} days!`)
      }
    } catch (err) {
      say(err.message)
    }
  }

  const handleDeleteHabit = async (habitId) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId))
    try {
      await fetch(`${API_URL}/guidance/growth/habits/${habitId}`, { method: 'DELETE' })
      say('Habit removed')
    } catch {
      // Ignore
    }
  }

  const fetchInventory = async (userId = user?.id) => {
    if (!userId) {
      setStockItems([])
      return
    }
    setStockLoading(true)
    try {
      const res = await fetch(`${API_URL}/inventory/${userId}`)
      const data = await res.json()
      setStockItems(data?.items || [])
    } catch {
      // Ignore
    } finally {
      setStockLoading(false)
    }
  }

  const openStockManager = async () => {
    setActiveTool('stock')
    setStockAiAdvice('')
    if (user?.id) await fetchInventory(user.id)
  }

  const handleAddStockItem = async (e) => {
    e.preventDefault()
    if (!user?.id) {
      openAuth('login')
      return
    }
    if (!itemName.trim()) return

    try {
      const res = await fetch(`${API_URL}/inventory/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          item_name: itemName,
          category: itemCategory || 'General',
          quantity: parseInt(itemQty || '0', 10),
          unit_price: parseFloat(itemPrice || '0'),
          low_stock_limit: parseInt(itemLowLimit || '5', 10),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not add product')
      setStockItems((prev) => [data.item, ...prev])
      setItemName('')
      setItemCategory('')
      setItemQty('')
      setItemPrice('')
      setItemLowLimit('5')
      say('Product added to stock!')
    } catch (err) {
      say(err.message)
    }
  }

  const handleAdjustStock = async (itemId, newQty) => {
    const safeQty = Math.max(0, newQty)
    setStockItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, quantity: safeQty } : it))
    )
    try {
      await fetch(`${API_URL}/inventory/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: safeQty }),
      })
    } catch {
      say('Could not update stock')
    }
  }

  const handleDeleteStockItem = async (itemId) => {
    setStockItems((prev) => prev.filter((it) => it.id !== itemId))
    try {
      await fetch(`${API_URL}/inventory/${itemId}`, { method: 'DELETE' })
      say('Product removed')
    } catch {
      say('Could not delete product')
    }
  }

  const handleGetStockAiAdvice = async () => {
    if (!user?.id) {
      openAuth('login')
      return
    }
    setStockAiLoading(true)
    try {
      const res = await fetch(`${API_URL}/inventory/ai-insights/${user.id}`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not analyze stock')
      setStockAiAdvice(data.advice)
    } catch (err) {
      say(err.message)
    } finally {
      setStockAiLoading(false)
    }
  }

  const loadSessionMessages = async (sessionId) => {
    setActiveTool('chat')
    setShowProfileView(false)
    setActiveSessionId(sessionId)
    setHistoryLoading(true)
    if (window.innerWidth <= 768) setIsSidebarOpen(false)
    try {
      const res = await fetch(`${API_URL}/guidance/session/${sessionId}`)
      const data = await res.json()
      const formatted = (data?.messages || []).map((m) => ({
        role: m.role,
        text: m.content,
      }))
      setMessages(formatted)
      setRoadmap(data?.roadmap || null)
    } catch {
      setMessages([])
      setRoadmap(null)
    } finally {
      setHistoryLoading(false)
    }
  }

  const startNewChat = () => {
    setActiveTool('chat')
    setShowProfileView(false)
    setActiveSessionId(null)
    setMessages([])
    setRoadmap(null)
    setChatInput('')
    setIntakeGoal('')
    setAttachedFile(null)
    if (window.innerWidth <= 768) setIsSidebarOpen(false)
    if (user?.id && activeCounsellingField) {
      fetchCrossSessionMemory(user.id, activeCounsellingField)
    }
  }

  const openCounsellingPage = async (fieldId) => {
    const svc = SERVICES.find((s) => s.id === fieldId) || SERVICES[0]
    setMenu(false)
    setShowProfileView(false)
    setActiveCounsellingField(svc.id)
    setActiveTool('chat')
    setIsSidebarOpen(window.innerWidth > 768)
    window.history.pushState(null, '', `#counselling/${svc.id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setChatInput('')
    setActiveSessionId(null)
    setMessages([])
    setRoadmap(null)
    setIntakeGoal('')
    setAttachedFile(null)

    if (user?.id) {
      await fetchSessionsList(user.id, svc.id)
      await fetchCrossSessionMemory(user.id, svc.id)
      if (svc.id === 'founder') await fetchInventory(user.id)
      if (svc.id === 'growth') await fetchUserHabits(user.id)
    } else {
      setSessions([])
      setMemoryBanner(null)
    }
  }

  const goBackHome = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
    setShowProfileView(false)
    setActiveCounsellingField(null)
    window.history.pushState(null, '', '/')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation()
    try {
      await fetch(`${API_URL}/guidance/session/${sessionId}`, { method: 'DELETE' })
      const updated = sessions.filter((s) => s.session_id !== sessionId)
      setSessions(updated)
      if (activeSessionId === sessionId) startNewChat()
      say('Chat deleted')
    } catch {
      say('Could not delete chat')
    }
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatLoading])

  useEffect(() => {
    const syncRouteFromHash = () => {
      const hash = window.location.hash
      if (hash && hash.includes('type=recovery')) {
        const params = new URLSearchParams(hash.substring(1))
        const access_token = params.get('access_token')
        const refresh_token = params.get('refresh_token')
        if (access_token) {
          setRecoveryTokens({ access_token, refresh_token: refresh_token || '' })
          setAuth('reset')
          window.history.replaceState(null, '', window.location.pathname)
        }
        return
      }
      if (hash && hash.startsWith('#counselling/')) {
        const field = hash.replace('#counselling/', '')
        if (SERVICES.some((s) => s.id === field)) {
          openCounsellingPage(field)
        }
      } else {
        setActiveCounsellingField(null)
      }
    }

    syncRouteFromHash()
    window.addEventListener('popstate', syncRouteFromHash)
    return () => window.removeEventListener('popstate', syncRouteFromHash)
  }, [user])

  const handleAuthSuccess = (userData, message) => {
    setUser(userData)
    localStorage.setItem('pathway_user', JSON.stringify(userData))
    say(message)
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('pathway_user')
    localStorage.removeItem('pathway_token')
    setShowProfileView(false)
    setActiveCounsellingField(null)
    window.history.pushState(null, '', '/')
    say('Logged out')
  }

  const handleSavePath = async (selectedPathObj) => {
    if (!user) {
      openAuth('signup')
      return
    }
    try {
      const res = await fetch(`${API_URL}/profile/path`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          email: user.email,
          selected_path: selectedPathObj.id,
        }),
      })
      if (!res.ok) throw new Error('Could not save path')
      setSavedPathId(selectedPathObj.id)
      say(`Saved "${selectedPathObj.label}" path to your profile!`)
      openCounsellingPage(selectedPathObj.id)
    } catch (err) {
      say(err.message)
    }
  }

  const runAiToolEndpoint = async (endpoint, payload, previewSummary, fieldId) => {
    setChatLoading(true)
    setActiveTool('chat')
    setRoadmap(null)
    setMessages([{ role: 'user', text: previewSummary }])

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, user_id: user?.id || null }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Could not generate response')
      const aiBubbles = (data.bubbles || [data.reply]).map((b) => ({ role: 'ai', text: b }))
      setMessages([
        { role: 'user', text: data.user_summary || previewSummary },
        ...aiBubbles,
      ])
      if (data.roadmap && Array.isArray(data.roadmap.steps) && data.roadmap.steps.length > 0) {
        setRoadmap(data.roadmap)
      }
      if (data.session_id) {
        setActiveSessionId(data.session_id)
        if (user?.id) fetchSessionsList(user.id, fieldId)
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', text: err.message }])
    } finally {
      setChatLoading(false)
    }
  }

  const handleRunStrategyBuilder = async (e) => {
    e.preventDefault()
   if (!bizType.trim() || !bizBudget.trim() || !bizObjective.trim() || chatLoading) return
    const summary = `Business Strategy Builder\n• Business Type: ${bizType}\n• Budget: ${bizBudget}\n• Objective: ${bizObjective}`
    await runAiToolEndpoint(
      '/guidance/business/strategy',
      { business_type: bizType, budget: bizBudget, objective: bizObjective },
      summary,
      'founder'
    )
    setBizType(''); setBizBudget(''); setBizObjective('')
  

  const handleRunMarketAnalyzer = async (e) => {
    e.preventDefault()
    if (!bizIdea.trim() || chatLoading) return
    const summary = `Market & Competitor Analyzer\n• Business: ${bizIdea}` + (bizMarket.trim() ? `\n• Target Market: ${bizMarket}` : '')
    await runAiToolEndpoint(
      '/guidance/business/analyzer',
      { business_idea: bizIdea, target_market: bizMarket },
      summary,
      'founder'
    )
    setBizIdea(''); setBizMarket('')
  }

  const handleRunStudyPlanner = async (e) => {
    e.preventDefault()
    if (!studySubjects.trim() || !studyWeak.trim() || !studyExamDate.trim() || chatLoading) return
    const summary = `Exam Study Planner\n• Subjects: ${studySubjects}\n• Weak Areas: ${studyWeak}\n• Exam Date: ${studyExamDate}\n• Daily Time: ${studyHours}`
    await runAiToolEndpoint(
      '/guidance/student/study-planner',
      { subjects: studySubjects, weak_areas: studyWeak, exam_date: studyExamDate, daily_hours: studyHours },
      summary,
      'student'
    )
    setStudySubjects(''); setStudyWeak(''); setStudyExamDate('')
  }

  const handleRunCareerGap = async (e) => {
    e.preventDefault()
    if (!careerEdu.trim() || !careerInterests.trim() || chatLoading) return
    const summary = `Career & Skill-Gap Analyzer\n• Education: ${careerEdu}\n• Interests: ${careerInterests}` + (careerTarget.trim() ? `\n• Target Role: ${careerTarget}` : '')
    await runAiToolEndpoint(
      '/guidance/student/career-gap',
      { education: careerEdu, interests: careerInterests, target_role: careerTarget },
      summary,
      'student'
    )
    setCareerEdu(''); setCareerInterests(''); setCareerTarget('')
  }

  const handleRunReframe = async (e) => {
    e.preventDefault()
    if (!reframeThought.trim() || chatLoading) return
    const summary = `Thought Challenger\n• Thought: "${reframeThought}"` + (reframeSituation.trim() ? `\n• Situation: ${reframeSituation}` : '')
    await runAiToolEndpoint(
      '/guidance/growth/reframe',
      { negative_thought: reframeThought, situation: reframeSituation },
      summary,
      'growth'
    )
    setReframeThought(''); setReframeSituation('')
  }

  const submitMessageToCounsellor = async (textToSend) => {
    const rawText = textToSend.trim()
    if ((!rawText && !attachedFile) || chatLoading || !activeCounsellingField) return

    const fileNote = attachedFile
      ? `\n📎 Attached File: ${attachedFile.name}${attachedFile.textSnippet ? `\nFile Content:\n${attachedFile.textSnippet}` : ''}`
      : ''
    const displayMsg = rawText || `Uploaded file: ${attachedFile.name}`
    const fullPromptToBackend = `${rawText || 'Please review my attached file and guide me.'}${fileNote}`

    setActiveTool('chat')
    setMessages((prev) => [...prev, { role: 'user', text: attachedFile ? `${displayMsg} (📎 ${attachedFile.name})` : displayMsg }])
    setChatInput('')
    setAttachedFile(null)
    setChatLoading(true)

    try {
      const res = await fetch(`${API_URL}/guidance/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: fullPromptToBackend,
          path: activeCounsellingField,
          user_id: user?.id || null,
          session_id: activeSessionId,
          persona,
          mood: selectedMood,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'AI guide unavailable')

      const aiBubbles = (data.bubbles && data.bubbles.length > 0 ? data.bubbles : [data.reply]).map((b) => ({
        role: 'ai',
        text: b,
      }))
      setMessages((prev) => [...prev, ...aiBubbles])

      if (counsellingMode === 'avatar') {
        speakAvatarText(aiBubbles.map((b) => b.text).join(' '))
      }

      if (data.roadmap && Array.isArray(data.roadmap.steps) && data.roadmap.steps.length > 0) {
        setRoadmap(data.roadmap)
      }

      if (data.session_id) {
        setActiveSessionId(data.session_id)
        if (user?.id) fetchSessionsList(user.id, activeCounsellingField)
      }
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Sorry, I could not connect right now. Please check if the backend server is running.' }])
    } finally {
      setChatLoading(false)
    }
  }

  const handleSendChat = async (e) => {
    e.preventDefault()
    await submitMessageToCounsellor(chatInput)
  }

  const handleStartGuidedSession = async (e) => {
    e.preventDefault()
    if (!intakeGoal.trim()) return
    const formattedStart = `Mood Check-in: ${selectedMood}\nGoal: ${intakeGoal.trim()}`
    setIntakeGoal('')
    await submitMessageToCounsellor(formattedStart)
  }

  const toggleRoadmapStepStatus = (idx) => {
    if (!roadmap?.steps) return
    const updatedSteps = roadmap.steps.map((st, i) => {
      if (i !== idx) return st
      const nextStatus = st.status === 'completed' ? 'in_progress' : 'completed'
      return { ...st, status: nextStatus }
    })
    setRoadmap({ ...roadmap, steps: updatedSteps })
  }

  useEffect(() => {
    if (!user?.id) return
    fetch(`${API_URL}/profile/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.selected_path) {
          setSavedPathId(data.selected_path)
          const idx = PATHS.findIndex((p) => p.id === data.selected_path)
          if (idx !== -1) setPath(idx)
        }
      })
      .catch(() => {})
  }, [user])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (activeCounsellingField) return
    const els = document.querySelectorAll('.rv')
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }), { threshold: 0.15 })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [activeCounsellingField])

  useEffect(() => {
    fetch(`${API_URL}/health`)
      .then((response) => {
        if (!response.ok) throw new Error('Backend request failed')
        return response.json()
      })
      .then((data) => {
        setBackendStatus(data.status)
      })
      .catch(() => {
        setBackendStatus('Disconnected')
      })
  }, [])

  const P = PATHS[path]
  const doneCount = done.filter(Boolean).length
  const activeService = SERVICES.find((s) => s.id === activeCounsellingField) || SERVICES[0]
  const isBusiness = activeCounsellingField === 'founder'
  const isStudent = activeCounsellingField === 'student'
  const isGrowth = activeCounsellingField === 'growth'

  const filteredStock = stockItems.filter(
    (it) =>
      it.item_name.toLowerCase().includes(stockSearch.toLowerCase()) ||
      (it.category || '').toLowerCase().includes(stockSearch.toLowerCase())
  )
  const totalUnits = stockItems.reduce((sum, it) => sum + Number(it.quantity || 0), 0)
  const totalStockValue = stockItems.reduce(
    (sum, it) => sum + Number(it.quantity || 0) * Number(it.unit_price || 0),
    0
  )
  const lowStockCount = stockItems.filter(
    (it) => Number(it.quantity || 0) <= Number(it.low_stock_limit || 5)
  ).length

  const numCost = parseFloat(calcCostPrice) || 0
  const numSell = parseFloat(calcSellPrice) || 0
  const numFixed = parseFloat(calcFixedCosts) || 0
  const profitPerUnit = numSell - numCost
  const marginPercent = numSell > 0 ? ((profitPerUnit / numSell) * 100).toFixed(1) : '0.0'
  const breakEvenUnits = profitPerUnit > 0 ? Math.ceil(numFixed / profitPerUnit) : null
  const breakEvenRevenue = breakEvenUnits ? breakEvenUnits * numSell : null

  const hideBottomChatBar = ['stock', 'habits', 'roleplay', 'calculator'].includes(activeTool)
  const mentorDisplayName = avatarGender === 'ananya' ? 'Ananya' : 'Aarav'
  const latestAiMessage = [...messages].reverse().find((m) => m.role === 'ai')?.text
  const avatarCaptionText =
    latestAiMessage ||
    (isStudent
      ? `Hello! I am ${mentorDisplayName}, your Pathway Academic Mentor. What study goal or exam plan would you like help with today?`
      : isBusiness
      ? `Hello! I am ${mentorDisplayName}, your Pathway Business Mentor. Tell me about your business idea or next milestone.`
      : `Hello! I am ${mentorDisplayName}, your Pathway Self-Development Coach. What is one habit or area of life you want to improve right now?`)

  // User Display Name & Initials for Sidebar Card & Profile Dashboard
  const displayUserName =
    user?.user_metadata?.full_name ||
    user?.full_name ||
    (user?.email ? user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Guest User')
  const userInitial = (displayUserName || 'P').charAt(0).toUpperCase()

  // Profile Dashboard Metrics
  const totalRoadmapSteps = roadmap?.steps?.length || 0
  const completedRoadmapSteps = roadmap?.steps?.filter((st) => st.status === 'completed').length || 0
  const completionPct = totalRoadmapSteps > 0 ? Math.round((completedRoadmapSteps / totalRoadmapSteps) * 100) : 0
  const studentCount = allUserSessions.filter((s) => s.fieldId === 'student').length
  const founderCount = allUserSessions.filter((s) => s.fieldId === 'founder').length
  const growthCount = allUserSessions.filter((s) => s.fieldId === 'growth').length

  // PROFILE & PROGRESS FULL-SCREEN VIEW
  if (showProfileView && user) {
    return (
      <div style={{ minHeight: '100vh', background: '#F3EFE6', padding: '24px 16px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', color: '#1E2422' }}>
        <div style={{ maxWidth: '820px', width: '100%', background: '#FFFFFF', borderRadius: '24px', padding: '28px', boxShadow: '0 10px 34px rgba(17, 45, 43, 0.08)', border: '1px solid rgba(23, 74, 72, 0.12)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Top Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setShowProfileView(false)}
              style={{ background: 'none', border: 'none', color: '#174A48', fontSize: '14px', fontWeight: 600, cursor: 'pointer', padding: 0 }}
            >
              ← Back to Chat
            </button>
            <button
              type="button"
              onClick={() => nav('services')}
              style={{ background: '#FAF8F3', border: '1px solid #174A48', color: '#174A48', borderRadius: '999px', padding: '7px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Explore Services
            </button>
          </div>

          {/* User Identity Card */}
          <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#174A48', color: '#D6B779', fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {userInitial}
              </div>
              <div>
                <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', margin: 0, color: '#142624' }}>{displayUserName}</h2>
                <div style={{ fontSize: '13px', color: '#5F6966', margin: '3px 0 6px' }}>{user.email}</div>
                <span style={{ display: 'inline-block', background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '999px' }}>
                  Active Counseling Profile
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              style={{ background: '#FFFFFF', border: '1px solid rgba(176, 58, 46, 0.35)', color: '#B03A2E', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Logout Account
            </button>
          </div>

          {/* 3 Summary Stat Boxes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            <div style={{ background: '#FAF8F3', borderRadius: '16px', padding: '18px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <div style={{ fontSize: '12px', color: '#5F6966', fontWeight: 600 }}>Total Counseling Chats</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#174A48', marginTop: '6px' }}>{allUserSessions.length}</div>
            </div>
            <div style={{ background: '#FAF8F3', borderRadius: '16px', padding: '18px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <div style={{ fontSize: '12px', color: '#5F6966', fontWeight: 600 }}>Roadmap Tasks Done</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#174A48', marginTop: '6px' }}>{completedRoadmapSteps}/{totalRoadmapSteps}</div>
            </div>
            <div style={{ background: '#FAF8F3', borderRadius: '16px', padding: '18px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <div style={{ fontSize: '12px', color: '#5F6966', fontWeight: 600 }}>Overall Completion</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: '#174A48', marginTop: '6px' }}>{completionPct}%</div>
            </div>
          </div>

          {/* Bottom 2 Columns: Sessions by Counselor & Recent Activity */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#174A48', margin: '0 0 14px' }}>
                Sessions by Counselor
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Student & Career Guidance</span>
                  <strong>{studentCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Business Guidance</span>
                  <strong>{founderCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Self-Development</span>
                  <strong>{growthCount}</strong>
                </div>
              </div>
            </div>

            <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#174A48', margin: '0 0 14px' }}>
                Recent Activity
              </h3>
              {allUserSessions.length === 0 ? (
                <p style={{ fontSize: '13px', color: '#5F6966', margin: 0 }}>No counseling chats yet. Start a conversation to track your progress!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {allUserSessions.slice(0, 5).map((act) => (
                    <div
                      key={act.session_id}
                      onClick={async () => {
                        setActiveCounsellingField(act.fieldId)
                        await fetchSessionsList(user.id, act.fieldId)
                        await loadSessionMessages(act.session_id)
                      }}
                      style={{ background: '#FFFFFF', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(23, 74, 72, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px' }}
                    >
                      <span style={{ fontWeight: 600, color: '#142624', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.title}
                      </span>
                      <span style={{ fontSize: '11px', color: '#6E7572', flexShrink: 0 }}>{act.fieldLabel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        {toast && <div className="toast" role="status">{toast}</div>}
      </div>
    )
  }

  if (activeCounsellingField) {
    return (
      <div style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        background: '#F3EFE6',
        color: '#1E2422',
        fontFamily: 'inherit'
      }}>
        {/* 1. LEFT DARK SIDEBAR (COLLAPSIBLE) */}
        <aside style={{
          width: isSidebarOpen ? '260px' : '0px',
          minWidth: isSidebarOpen ? '245px' : '0px',
          background: '#111918',
          color: '#EAE6DD',
          display: 'flex',
          flexDirection: 'column',
          padding: isSidebarOpen ? '20px 14px' : '0px',
          borderRight: isSidebarOpen ? '1px solid rgba(255,255,255,0.08)' : 'none',
          overflow: 'hidden',
          opacity: isSidebarOpen ? 1 : 0,
          transition: 'all 0.25s ease',
          flexShrink: 0,
        }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 700, color: '#D6B779', marginBottom: '16px', paddingLeft: '4px', whiteSpace: 'nowrap' }}>
            Pathway AI
          </div>

          <button
            type="button"
            onClick={startNewChat}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.22)', color: '#F5F2EB', fontSize: '13px', fontWeight: 500, textAlign: 'left', cursor: 'pointer', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          >
            <span>+</span>
            <span>New Chat</span>
          </button>

          {isBusiness && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                BUSINESS TOOLS
              </div>
              <button type="button" onClick={() => { setActiveTool('strategy'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'strategy' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'strategy' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                1. Business Strategy Builder
              </button>
              <button type="button" onClick={() => { setActiveTool('analyzer'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'analyzer' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'analyzer' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                2. Market & Competitor Analyzer
              </button>
              <button type="button" onClick={() => { openStockManager(); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'stock' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'stock' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                3. Stock & Inventory Manager
              </button>
              <button type="button" onClick={() => { setActiveTool('roleplay'); setRoleplayStarted(false); setRoleplayScorecard(''); setRoleplayMessages([]); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'roleplay' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'roleplay' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                4. Scenario Simulator (Roleplay)
              </button>
              <button type="button" onClick={() => { setActiveTool('calculator'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'calculator' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'calculator' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                5. Break-Even & Margin Calc
              </button>
            </div>
          )}

          {isStudent && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                STUDENT TOOLS
              </div>
              <button type="button" onClick={() => { setActiveTool('study-planner'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'study-planner' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'study-planner' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                1. Exam & Pomodoro Planner
              </button>
              <button type="button" onClick={() => { setActiveTool('career-gap'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'career-gap' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'career-gap' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                2. Career & Skill-Gap Analyzer
              </button>
            </div>
          )}

          {isGrowth && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                SELF-DEVELOPMENT TOOLS
              </div>
              <button type="button" onClick={() => { openHabitsTracker(); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'habits' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'habits' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                1. 21-Day Habit Tracker
              </button>
              <button type="button" onClick={() => { setActiveTool('reframe'); if (window.innerWidth <= 768) setIsSidebarOpen(false) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'reframe' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'reframe' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                2. Thought Challenger (Reframe)
              </button>
            </div>
          )}

          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
            YOUR SPACE
          </div>

          <div style={{ padding: '6px 10px', borderRadius: '8px', color: '#FFFFFF', fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
            {activeService.shortLabel}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', paddingRight: '2px' }}>
            {!user ? (
              <button
                type="button"
                onClick={() => openAuth('login')}
                style={{ background: 'rgba(214, 183, 121, 0.12)', border: '1px solid rgba(214, 183, 121, 0.35)', color: '#D6B779', padding: '8px 10px', borderRadius: '8px', fontSize: '12px', textAlign: 'left', cursor: 'pointer' }}
              >
                Log in to save history & roadmap
              </button>
            ) : sessions.length === 0 ? (
              <div style={{ fontSize: '12px', color: '#6E7C79', padding: '4px 10px' }}>
                No saved chats yet
              </div>
            ) : (
              sessions.map((s) => {
                const isCurrent = s.session_id === activeSessionId && activeTool === 'chat'
                return (
                  <div
                    key={s.session_id}
                    onClick={() => loadSessionMessages(s.session_id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: isCurrent ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                      color: isCurrent ? '#FFFFFF' : '#B7C2BF',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.title}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(e, s.session_id)}
                      title="Delete chat"
                      style={{ background: 'none', border: 'none', color: '#7E8C89', cursor: 'pointer', fontSize: '14px', padding: '0 2px' }}
                    >
                      ×
                    </button>
                  </div>
                )
              })
            )}
          </div>

          <button
            type="button"
            onClick={goBackHome}
            style={{ marginTop: '12px', width: '100%', padding: '10px 12px', borderRadius: '10px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#EAE6DD', fontSize: '13px', fontWeight: 500, cursor: 'pointer', textAlign: 'center', whiteSpace: 'nowrap' }}
          >
            ← Back to Pathway
          </button>

          {/* BOTTOM PROFILE CARD (OPENS PROFILE & PROGRESS DASHBOARD) */}
          {user && (
            <button
              type="button"
              onClick={openProfileDashboard}
              style={{
                marginTop: '10px',
                width: '100%',
                padding: '10px',
                borderRadius: '12px',
                background: 'rgba(214, 183, 121, 0.12)',
                border: '1px solid rgba(214, 183, 121, 0.28)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#D6B779', color: '#111918', fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {userInitial}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayUserName}
                </div>
                <div style={{ fontSize: '11px', color: '#D6B779', whiteSpace: 'nowrap' }}>
                  View Profile & Progress
                </div>
              </div>
            </button>
          )}
        </aside>

        {/* 2. CENTER WORKSPACE */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', background: '#F3EFE6', minWidth: 0 }}>
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid rgba(30, 36, 34, 0.08)', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                title={isSidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
                aria-label="Toggle sidebar"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9px',
                  border: '1px solid rgba(23, 74, 72, 0.22)',
                  background: '#FFFFFF',
                  color: '#174A48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9 3v18" />
                </svg>
              </button>

              <div>
                <div style={{ fontFamily: 'Georgia, serif', fontSize: '18px', fontWeight: 700, color: '#174A48' }}>
                  {activeService.shortLabel}
                </div>
                <div style={{ fontSize: '11px', color: '#6E7572' }}>
                  1-on-1 Interactive Counselling · Powered by Pathway AI
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div style={{ display: 'inline-flex', background: '#E8E2D5', padding: '3px', borderRadius: '999px', fontSize: '12px' }}>
                <button
                  type="button"
                  onClick={() => { setCounsellingMode('text'); setActiveTool('chat') }}
                  style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: counsellingMode === 'text' ? '#174A48' : 'transparent', color: counsellingMode === 'text' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}
                >
                  Text Counselling
                </button>
                <button
                  type="button"
                  onClick={() => { setCounsellingMode('avatar'); setActiveTool('chat') }}
                  style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: counsellingMode === 'avatar' ? '#174A48' : 'transparent', color: counsellingMode === 'avatar' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <span style={{ color: '#D6B779' }}>●</span> Live Avatar Mentor
                </button>
              </div>

              {counsellingMode === 'text' && (
                <div style={{ display: 'inline-flex', background: '#E8E2D5', padding: '3px', borderRadius: '999px', fontSize: '12px' }}>
                  <button type="button" onClick={() => setPersona('empathetic')} style={{ border: 'none', borderRadius: '999px', padding: '5px 10px', background: persona === 'empathetic' ? '#174A48' : 'transparent', color: persona === 'empathetic' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}>
                    Empathetic
                  </button>
                  <button type="button" onClick={() => setPersona('practical')} style={{ border: 'none', borderRadius: '999px', padding: '5px 10px', background: persona === 'practical' ? '#174A48' : 'transparent', color: persona === 'practical' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}>
                    Practical
                  </button>
                </div>
              )}

              <button type="button" onClick={goBackHome} style={{ background: 'none', border: 'none', color: '#1E2422', fontSize: '13px', fontWeight: 500, cursor: 'pointer', paddingLeft: '6px' }}>
                Back
              </button>
            </div>
          </header>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '16px 20px' }}>
            {counsellingMode === 'avatar' && activeTool === 'chat' ? (
              <div style={{
                maxWidth: '640px',
                width: '100%',
                margin: 'auto',
                background: 'linear-gradient(160deg, #174A48 0%, #112D2B 100%)',
                borderRadius: '22px',
                padding: '20px',
                color: '#F7F5F0',
                boxShadow: '0 14px 36px rgba(17, 45, 43, 0.22)',
                border: '1px solid rgba(214, 183, 121, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '14px',
              }}>
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(255,255,255,0.12)', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', color: '#D6B779' }}>
                    ● {isSpeaking ? 'SPEAKING...' : chatLoading ? 'THINKING...' : 'LIVE READY'}
                  </span>

                  <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.28)', padding: '3px', borderRadius: '999px', fontSize: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setAvatarGender('ananya')}
                      style={{ border: 'none', borderRadius: '999px', padding: '4px 12px', background: avatarGender === 'ananya' ? '#D6B779' : 'transparent', color: avatarGender === 'ananya' ? '#112D2B' : '#EAE6DD', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Ananya (She)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatarGender('aarav')}
                      style={{ border: 'none', borderRadius: '999px', padding: '4px 12px', background: avatarGender === 'aarav' ? '#D6B779' : 'transparent', color: avatarGender === 'aarav' ? '#112D2B' : '#EAE6DD', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Aarav (He)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAvatarVoiceOn((v) => !v)}
                    style={{ border: '1px solid rgba(214,183,121,0.4)', borderRadius: '999px', padding: '4px 10px', background: 'rgba(255,255,255,0.1)', color: '#F7F5F0', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    {avatarVoiceOn ? '🔊 On' : '🔇 Off'}
                  </button>
                </div>

                {/* Circular Avatar Portrait — ANANYA HIJABI + AARAV */}
                <div style={{
                  width: '124px',
                  height: '124px',
                  borderRadius: '50%',
                  border: isSpeaking ? '3px solid #D6B779' : '2px solid rgba(214, 183, 121, 0.55)',
                  boxShadow: isSpeaking ? '0 0 24px rgba(214, 183, 121, 0.5)' : '0 6px 18px rgba(0,0,0,0.25)',
                  background: '#225855',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  transition: 'all 0.25s ease',
                }}>
                  {avatarGender === 'ananya' ? (
                    /* ANANYA IN ELEGANT CREAM & GOLD-TRIMMED HIJAB */
                    <svg viewBox="0 0 120 120" width="116" height="116">
                      <circle cx="60" cy="60" r="58" fill="#1E4E4B" />
                      {/* Hijab outer drape */}
                      <path d="M27 56 C27 24, 93 24, 93 56 L96 112 L24 112 Z" fill="#F7F5F0" stroke="#D6B779" strokeWidth="1.8" />
                      {/* Inner hijab shadow fold */}
                      <path d="M35 54 C35 30, 85 30, 85 54 C85 74, 74 84, 60 84 C46 84, 35 74, 35 54 Z" fill="#E8E1D3" />
                      {/* Hijab shoulder drape */}
                      <path d="M26 112 C34 86, 86 86, 94 112 Z" fill="#D6B779" />
                      <path d="M36 86 Q60 98 84 86 L88 112 L32 112 Z" fill="#F7F5F0" />
                      {/* Face */}
                      <ellipse cx="60" cy="54" rx="18" ry="21" fill="#F6CFAF" />
                      {/* Eyebrows */}
                      <path d="M47 47 Q52 45 56 47" stroke="#2C221E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                      <path d="M64 47 Q68 45 73 47" stroke="#2C221E" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                      {/* Eyes */}
                      <circle cx="52" cy="53" r="2.3" fill="#1E2422" />
                      <circle cx="68" cy="53" r="2.3" fill="#1E2422" />
                      {/* Warm smile / speaking mouth */}
                      <path d={isSpeaking ? 'M54 64 Q60 70 66 64 Q60 60 54 64 Z' : 'M53 64 Q60 69 67 64'} stroke="#8C3B3B" strokeWidth="2.2" fill={isSpeaking ? '#8C3B3B' : 'none'} strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 120 120" width="116" height="116">
                      <circle cx="60" cy="60" r="58" fill="#1E4E4B" />
                      <path d="M24 112 C30 86, 90 86, 96 112 Z" fill="#D6B779" />
                      <path d="M46 89 L60 104 L74 89 Z" fill="#112D2B" />
                      <rect x="52" y="72" width="16" height="18" rx="6" fill="#E8B992" />
                      <ellipse cx="60" cy="54" rx="20" ry="23" fill="#EFC29C" />
                      <path d="M39 49 C39 30, 81 30, 81 49 C78 39, 42 39, 39 49 Z" fill="#1B1B1E" />
                      <circle cx="52" cy="53" r="2.3" fill="#1E2422" />
                      <circle cx="68" cy="53" r="2.3" fill="#1E2422" />
                      <path d={isSpeaking ? 'M54 64 Q60 70 66 64 Q60 60 54 64 Z' : 'M53 64 Q60 69 67 64'} stroke="#7A3535" strokeWidth="2.2" fill={isSpeaking ? '#7A3535' : 'none'} strokeLinecap="round" />
                    </svg>
                  )}
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#FFFFFF' }}>
                    {mentorDisplayName} · Your Pathway Mentor
                  </h2>
                  <p style={{ fontSize: '12px', color: '#D6B779', margin: '4px 0 0' }}>
                    Tap the mic below to speak directly or type your question
                  </p>
                </div>

                <div style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(214, 183, 121, 0.25)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  maxHeight: '160px',
                  overflowY: 'auto',
                }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', color: '#D6B779', marginBottom: '5px' }}>
                    LIVE CAPTIONS
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: '1.55', color: '#F7F5F0', whiteSpace: 'pre-wrap' }}>
                    <FormatMessage text={avatarCaptionText} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  {(AVATAR_SUGGESTIONS[activeCounsellingField] || AVATAR_SUGGESTIONS.student).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => submitMessageToCounsellor(q)}
                      style={{
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(214, 183, 121, 0.3)',
                        color: '#F7F5F0',
                        borderRadius: '999px',
                        padding: '6px 12px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : isBusiness && activeTool === 'roleplay' ? (
              <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '23px', color: '#174A48', margin: 0 }}>
                      Scenario Simulator (Live Roleplay)
                    </h2>
                    <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>
                      Practice handling tough customers, investors, or suppliers before facing them in real life.
                    </p>
                  </div>
                  <button type="button" onClick={() => setActiveTool('chat')} className="btn teal sm">Back to Chat</button>
                </div>

                {!roleplayStarted ? (
                  <form onSubmit={handleStartRoleplay} style={{ background: '#FAF8F3', borderRadius: '18px', padding: '22px', border: '1px solid rgba(23,74,72,0.14)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>Choose Roleplay Partner:</div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {[
                        ['customer', '🛍️ Skeptical Customer'],
                        ['investor', '💼 Angel Investor Pitch'],
                        ['supplier', '📦 Wholesale Supplier'],
                      ].map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setRoleplayScenario(id)}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '999px',
                            border: roleplayScenario === id ? '1.5px solid #174A48' : '1px solid rgba(30,36,34,0.2)',
                            background: roleplayScenario === id ? '#174A48' : '#FFFFFF',
                            color: roleplayScenario === id ? '#FFFFFF' : '#1E2422',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                      Describe Your Business & Offer *
                      <textarea
                        required
                        rows={3}
                        value={roleplayContext}
                        onChange={(e) => setRoleplayContext(e.target.value)}
                        placeholder="e.g., Main local market mein fresh rose bouquets ₹350 mein sell kar rahi hoon, aur customer discount maang raha hai."
                        style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontFamily: 'inherit' }}
                      />
                    </label>

                    <button className="btn teal full" type="submit" disabled={roleplayLoading}>
                      {roleplayLoading ? 'Starting Simulation...' : 'Start Live Roleplay →'}
                    </button>
                  </form>
                ) : (
                  <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23,74,72,0.14)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(30,36,34,0.08)', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#174A48', textTransform: 'uppercase' }}>
                        Roleplay Active: {roleplayScenario === 'customer' ? 'Skeptical Customer' : roleplayScenario === 'investor' ? 'Angel Investor' : 'Wholesale Supplier'}
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button type="button" onClick={handleFinishRoleplayScore} disabled={roleplayLoading} className="btn gold sm">
                          End & Get Scorecard
                        </button>
                        <button type="button" onClick={() => setRoleplayStarted(false)} style={{ background: 'none', border: 'none', color: '#5F6966', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}>
                          Reset
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
                      {roleplayMessages.map((m, idx) => (
                        <div
                          key={idx}
                          style={{
                            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                            background: m.role === 'user' ? '#174A48' : '#FFFFFF',
                            color: m.role === 'user' ? '#FFFFFF' : '#1E2422',
                            padding: '11px 15px',
                            borderRadius: '16px',
                            maxWidth: '82%',
                            fontSize: '14px',
                            lineHeight: '1.5',
                            whiteSpace: 'pre-wrap'
                          }}
                        >
                          <FormatMessage text={m.text} />
                        </div>
                      ))}
                      {roleplayLoading && (
                        <div style={{ fontSize: '13px', color: '#5F6966', fontStyle: 'italic' }}>Responding in character...</div>
                      )}
                    </div>

                    {roleplayScorecard && (
                      <div style={{ background: '#E8F4F2', border: '1px solid #174A48', borderRadius: '14px', padding: '16px', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                        <strong style={{ color: '#174A48', display: 'block', marginBottom: '4px' }}>Coach Scorecard & Feedback:</strong>
                        <FormatMessage text={roleplayScorecard} />
                      </div>
                    )}

                    <form onSubmit={handleSendRoleplayTurn} style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        value={roleplayInput}
                        onChange={(e) => setRoleplayInput(e.target.value)}
                        placeholder="Type your response to negotiate / pitch..."
                        style={{ flex: 1, padding: '11px 14px', borderRadius: '12px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontSize: '14px' }}
                      />
                      <button className="btn teal" type="submit" disabled={roleplayLoading || !roleplayInput.trim()}>
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : isBusiness && activeTool === 'calculator' ? (
              <div style={{ maxWidth: '640px', width: '100%', margin: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '23px', color: '#174A48', margin: 0 }}>
                      Break-Even & Profit Margin Calculator
                    </h2>
                    <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>
                      Check your profit per item and how many units you need to sell to cover monthly expenses.
                    </p>
                  </div>
                  <button type="button" onClick={() => setActiveTool('chat')} className="btn teal sm">Back to Chat</button>
                </div>

                <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '22px', border: '1px solid rgba(23,74,72,0.14)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                    Cost Price per Unit (₹)
                    <input
                      type="number"
                      min="0"
                      value={calcCostPrice}
                      onChange={(e) => setCalcCostPrice(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontSize: '15px' }}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                    Selling Price per Unit (₹)
                    <input
                      type="number"
                      min="0"
                      value={calcSellPrice}
                      onChange={(e) => setCalcSellPrice(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontSize: '15px' }}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
                    Monthly Fixed Costs (₹)
                    <input
                      type="number"
                      min="0"
                      value={calcFixedCosts}
                      onChange={(e) => setCalcFixedCosts(e.target.value)}
                      placeholder="Rent, Bills, Ads"
                      style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontSize: '15px' }}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                  <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>PROFIT / UNIT</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: profitPerUnit >= 0 ? '#1E8449' : '#B03A2E', marginTop: '4px' }}>
                      ₹{profitPerUnit.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>PROFIT MARGIN</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#174A48', marginTop: '4px' }}>{marginPercent}%</div>
                  </div>
                  <div style={{ background: '#174A48', color: '#FFFFFF', padding: '16px', borderRadius: '14px' }}>
                    <div style={{ fontSize: '11px', color: '#D6B779', fontWeight: 600 }}>BREAK-EVEN UNITS</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, marginTop: '4px' }}>
                      {breakEvenUnits !== null ? `${breakEvenUnits} units/mo` : 'N/A'}
                    </div>
                  </div>
                  <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>BREAK-EVEN SALES</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#174A48', marginTop: '4px' }}>
                      {breakEvenRevenue !== null ? `₹${breakEvenRevenue.toLocaleString('en-IN')}` : 'N/A'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    submitMessageToCounsellor(
                      `My product cost is ₹${numCost}, selling price is ₹${numSell} (${marginPercent}% margin), and monthly fixed costs are ₹${numFixed} (break-even: ${breakEvenUnits || 0} units). How can I improve my profit margin and reach break-even faster?`
                    )
                  }
                  className="btn gold full"
                >
                  Ask Pathway AI How to Improve This Margin →
                </button>
              </div>
            ) : isStudent && activeTool === 'study-planner' ? (
              <div style={{ maxWidth: '640px', width: '100%', margin: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ background: '#174A48', color: '#FFFFFF', borderRadius: '18px', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D6B779', fontWeight: 700 }}>
                      {pomodoroMode === 'focus' ? 'FOCUS SESSION (25 MIN)' : 'RELAX BREAK (5 MIN)'}
                    </div>
                    <div style={{ fontFamily: 'Georgia, serif', fontSize: '36px', fontWeight: 700, marginTop: '2px' }}>
                      {formatTimer(pomodoroSeconds)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" onClick={() => setPomodoroRunning(!pomodoroRunning)} className="btn gold sm">
                      {pomodoroRunning ? 'Pause' : 'Start Timer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPomodoroRunning(false); setPomodoroMode('focus'); setPomodoroSeconds(25 * 60) }}
                      className="btn ghost-light sm"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div style={{ background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', color: '#174A48', margin: 0 }}>Exam & Study Timetable Generator</h2>
                    <button type="button" onClick={() => setActiveTool('chat')} style={{ background: 'none', border: 'none', color: '#5F6966', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>Back to Chat</button>
                  </div>
                  <form onSubmit={handleRunStudyPlanner} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                      Subjects / Course
                      <input required value={studySubjects} onChange={(e) => setStudySubjects(e.target.value)} placeholder="e.g., B.Sc. IT Sem 3: Python, MySQL, Linear Algebra" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                      Weak Areas / Difficult Topics
                      <input required value={studyWeak} onChange={(e) => setStudyWeak(e.target.value)} placeholder="e.g., Probability numericals & SQL Joins" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                        Exam Date / Days Left
                        <input required value={studyExamDate} onChange={(e) => setStudyExamDate(e.target.value)} placeholder="e.g., 15 days left" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                      </label>
                      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                        Daily Study Time
                        <input value={studyHours} onChange={(e) => setStudyHours(e.target.value)} placeholder="e.g., 3 hours" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                      </label>
                    </div>
                    <button className="btn teal full" type="submit" disabled={chatLoading}>
                      {chatLoading ? 'Building Study Roadmap...' : 'Generate Study Plan & Roadmap'}
                    </button>
                  </form>
                </div>
              </div>
            ) : isStudent && activeTool === 'career-gap' ? (
              <div style={{ maxWidth: '580px', width: '100%', margin: 'auto', background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', color: '#174A48', margin: 0 }}>Career & Skill-Gap Analyzer</h2>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: 'none', border: 'none', color: '#5F6966', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>Back to Chat</button>
                </div>
                <p style={{ fontSize: '13px', color: '#5F6966', marginBottom: '16px' }}>
                  Apni degree aur interests batayein—AI best career track, missing skills, aur step-by-step flowchart roadmap banayega.
                </p>
                <form onSubmit={handleRunCareerGap} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Current Education / Degree
                    <input required value={careerEdu} onChange={(e) => setCareerEdu(e.target.value)} placeholder="e.g., B.Sc. IT Second Year" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Subjects / Activities You Enjoy
                    <input required value={careerInterests} onChange={(e) => setCareerInterests(e.target.value)} placeholder="e.g., Python backend, problem solving, cybersecurity" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Target Role / Field (Optional)
                    <input value={careerTarget} onChange={(e) => setCareerTarget(e.target.value)} placeholder="e.g., Cybersecurity Analyst or Full-Stack Developer" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <button className="btn teal full" type="submit" disabled={chatLoading}>
                    {chatLoading ? 'Analyzing Career Path...' : 'Generate Career & Skill Roadmap'}
                  </button>
                </form>
              </div>
            ) : isGrowth && activeTool === 'habits' ? (
              <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '24px', color: '#174A48', margin: 0 }}>21-Day Habit & Streak Tracker</h2>
                    <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>Build consistency one day at a time. Check in daily to grow your streak.</p>
                  </div>
                  <button type="button" onClick={() => setActiveTool('chat')} className="btn teal sm">Back to Chat</button>
                </div>

                <form onSubmit={handleAddHabit} style={{ display: 'flex', gap: '10px', background: '#FAF8F3', padding: '14px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.14)' }}>
                  <input
                    required
                    value={newHabitName}
                    onChange={(e) => setNewHabitName(e.target.value)}
                    placeholder="e.g., Wake up at 6:30 AM, 15-min morning walk, No phone before bed"
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontSize: '14px' }}
                  />
                  <button className="btn teal" type="submit">+ Add 21-Day Habit</button>
                </form>

                {!user ? (
                  <p style={{ fontSize: '14px', color: '#5F6966' }}>
                    Please <button type="button" onClick={() => openAuth('login')} style={{ background: 'none', border: 'none', color: '#174A48', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>log in</button> to save your 21-day habit streaks.
                  </p>
                ) : habitsLoading ? (
                  <p style={{ fontSize: '14px', color: '#5F6966' }}>Loading habits...</p>
                ) : habits.length === 0 ? (
                  <p style={{ fontSize: '14px', color: '#5F6966' }}>No habits yet. Add your first 21-day habit above!</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {habits.map((h) => {
                      const pct = Math.min(100, Math.round((Number(h.streak_days || 0) / Number(h.target_days || 21)) * 100))
                      return (
                        <div key={h.id} style={{ background: '#FFFFFF', borderRadius: '16px', padding: '16px 18px', border: '1px solid rgba(23,74,72,0.12)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                            <div>
                              <strong style={{ fontSize: '15px', color: '#142624' }}>{h.habit_name}</strong>
                              <div style={{ fontSize: '12px', color: '#5F6966', marginTop: '2px' }}>
                                Streak: <strong>{h.streak_days} / {h.target_days} days</strong> ({pct}%)
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <button type="button" onClick={() => handleCheckinHabit(h.id)} className="btn gold sm">
                                ✓ Daily Check-in
                              </button>
                              <button type="button" onClick={() => handleDeleteHabit(h.id)} style={{ background: 'none', border: 'none', color: '#B03A2E', cursor: 'pointer', fontSize: '13px' }}>
                                ×
                              </button>
                            </div>
                          </div>
                          <div style={{ height: '8px', background: '#EDE8DC', borderRadius: '999px', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#174A48', transition: 'width 0.3s ease' }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : isGrowth && activeTool === 'reframe' ? (
              <div style={{ maxWidth: '580px', width: '100%', margin: 'auto', background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', color: '#174A48', margin: 0 }}>Thought Challenger (Reframing)</h2>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: 'none', border: 'none', color: '#5F6966', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>Back to Chat</button>
                </div>
                <p style={{ fontSize: '13px', color: '#5F6966', marginBottom: '16px' }}>
                  Jab overthinking ya self-doubt ho, apna thought yahan likhein—AI use calm aur logical tareeke se reframe karne mein madad karega.
                </p>
                <form onSubmit={handleRunReframe} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    What negative thought is bothering you? *
                    <textarea required rows={3} value={reframeThought} onChange={(e) => setReframeThought(e.target.value)} placeholder="e.g., Mujhe lagta hai main sab kuch ek saath handle nahi kar paungi..." style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontFamily: 'inherit' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    What triggered this? (Optional)
                    <input value={reframeSituation} onChange={(e) => setReframeSituation(e.target.value)} placeholder="e.g., Upcoming exams aur business ka kaam ek saath aa gaya hai" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <button className="btn teal full" type="submit" disabled={chatLoading}>
                    {chatLoading ? 'Reframing Gently...' : 'Reframe This Thought →'}
                  </button>
                </form>
              </div>
            ) : isBusiness && activeTool === 'stock' ? (
              <div style={{ maxWidth: '920px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '24px', color: '#174A48', margin: 0 }}>Stock & Inventory Manager</h2>
                    <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>Add products, track live quantities, monitor low-stock alerts, and view your total inventory value.</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={handleGetStockAiAdvice} disabled={stockAiLoading} className="btn gold sm">
                      {stockAiLoading ? 'Analyzing Stock...' : 'AI Stock Insights'}
                    </button>
                    <button type="button" onClick={() => setActiveTool('chat')} className="btn teal sm">Back to Chat</button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                  <div style={{ background: '#FAF8F3', padding: '14px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>TOTAL PRODUCTS</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#174A48', marginTop: '4px' }}>{stockItems.length}</div>
                  </div>
                  <div style={{ background: '#FAF8F3', padding: '14px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>TOTAL UNITS</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#174A48', marginTop: '4px' }}>{totalUnits}</div>
                  </div>
                  <div style={{ background: '#FAF8F3', padding: '14px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: '#5F6966', fontWeight: 600 }}>STOCK VALUE</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#174A48', marginTop: '4px' }}>₹{totalStockValue.toLocaleString('en-IN')}</div>
                  </div>
                  <div style={{ background: lowStockCount > 0 ? '#FDF2F0' : '#FAF8F3', padding: '14px', borderRadius: '14px', border: '1px solid rgba(23,74,72,0.12)' }}>
                    <div style={{ fontSize: '11px', color: lowStockCount > 0 ? '#B03A2E' : '#5F6966', fontWeight: 600 }}>LOW STOCK</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: lowStockCount > 0 ? '#B03A2E' : '#174A48', marginTop: '4px' }}>{lowStockCount}</div>
                  </div>
                </div>

                {stockAiAdvice && (
                  <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '16px 18px', border: '1px solid #D6B779', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                    <div style={{ fontWeight: 700, color: '#174A48', marginBottom: '6px' }}>Pathway AI Stock Recommendations:</div>
                    <FormatMessage text={stockAiAdvice} />
                  </div>
                )}

                <form
                  onSubmit={handleAddStockItem}
                  style={{ background: '#FAF8F3', padding: '16px', borderRadius: '16px', border: '1px solid rgba(23,74,72,0.14)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', alignItems: 'end' }}
                >
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                    Product Name *
                    <input required value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g., Red Roses Bunch" style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                    Category
                    <input value={itemCategory} onChange={(e) => setItemCategory(e.target.value)} placeholder="e.g., Fresh Flowers" style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                    Quantity *
                    <input type="number" min="0" required value={itemQty} onChange={(e) => setItemQty(e.target.value)} placeholder="25" style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                    Unit Price (₹) *
                    <input type="number" min="0" step="0.01" required value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} placeholder="300" style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', fontWeight: 600 }}>
                    Low Alert
                    <input type="number" min="0" value={itemLowLimit} onChange={(e) => setItemLowLimit(e.target.value)} style={{ padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <button className="btn teal" type="submit" style={{ padding: '10px 14px' }}>+ Add Stock</button>
                </form>

                <div style={{ background: '#FFFFFF', borderRadius: '16px', padding: '16px', border: '1px solid rgba(23,74,72,0.12)', overflowX: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '10px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '15px', color: '#174A48' }}>All Available Stock ({filteredStock.length})</strong>
                    <input type="text" value={stockSearch} onChange={(e) => setStockSearch(e.target.value)} placeholder="Search product..." style={{ padding: '7px 12px', borderRadius: '999px', border: '1px solid rgba(30,36,34,0.2)', fontSize: '13px' }} />
                  </div>

                  {!user ? (
                    <p style={{ fontSize: '14px', color: '#5F6966' }}>
                      Please <button type="button" onClick={() => openAuth('login')} style={{ background: 'none', border: 'none', color: '#174A48', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}>log in</button> to manage your stock.
                    </p>
                  ) : stockLoading ? (
                    <p style={{ fontSize: '14px', color: '#5F6966' }}>Loading stock...</p>
                  ) : filteredStock.length === 0 ? (
                    <p style={{ fontSize: '14px', color: '#5F6966' }}>No products found in stock. Add your first item above!</p>
                  ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(30,36,34,0.12)', color: '#5F6966', fontSize: '11px' }}>
                          <th style={{ padding: '8px' }}>PRODUCT</th>
                          <th style={{ padding: '8px' }}>CATEGORY</th>
                          <th style={{ padding: '8px' }}>PRICE</th>
                          <th style={{ padding: '8px' }}>QTY</th>
                          <th style={{ padding: '8px' }}>TOTAL</th>
                          <th style={{ padding: '8px' }}>STATUS</th>
                          <th style={{ padding: '8px' }}>ACTION</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStock.map((it) => {
                          const qty = Number(it.quantity || 0)
                          const price = Number(it.unit_price || 0)
                          const limit = Number(it.low_stock_limit || 5)
                          const isOut = qty === 0
                          const isLow = qty > 0 && qty <= limit
                          return (
                            <tr key={it.id} style={{ borderBottom: '1px solid rgba(30,36,34,0.06)' }}>
                              <td style={{ padding: '10px 8px', fontWeight: 600 }}>{it.item_name}</td>
                              <td style={{ padding: '10px 8px', color: '#5F6966' }}>{it.category}</td>
                              <td style={{ padding: '10px 8px' }}>₹{price.toLocaleString('en-IN')}</td>
                              <td style={{ padding: '10px 8px' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#F4F1EA', padding: '3px 6px', borderRadius: '6px' }}>
                                  <button type="button" onClick={() => handleAdjustStock(it.id, qty - 1)} style={{ border: 'none', background: '#FFFFFF', width: '22px', height: '22px', borderRadius: '4px', cursor: 'pointer', fontWeight: 700 }}>-</button>
                                  <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 600 }}>{qty}</span>
                                  <button type="button" onClick={() => handleAdjustStock(it.id, qty + 1)} style={{ border: 'none', background: '#FFFFFF', width: '22px', height: '22px', borderRadius: '4px', cursor: 'pointer', fontWeight: 700 }}>+</button>
                                </div>
                              </td>
                              <td style={{ padding: '10px 8px', fontWeight: 600 }}>₹{(qty * price).toLocaleString('en-IN')}</td>
                              <td style={{ padding: '10px 8px' }}>
                                <span style={{
                                  padding: '3px 8px',
                                  borderRadius: '999px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  background: isOut ? '#FADBD8' : isLow ? '#FCF3CF' : '#D4EFDF',
                                  color: isOut ? '#922B21' : isLow ? '#9A7D0A' : '#1E8449'
                                }}>
                                  {isOut ? 'Out' : isLow ? 'Low' : 'In Stock'}
                                </span>
                              </td>
                              <td style={{ padding: '10px 8px' }}>
                                <button type="button" onClick={() => handleDeleteStockItem(it.id)} style={{ background: 'none', border: 'none', color: '#B03A2E', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}>Delete</button>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            ) : isBusiness && activeTool === 'strategy' ? (
              <div style={{ maxWidth: '580px', width: '100%', margin: 'auto', background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', color: '#174A48', margin: 0 }}>Business Strategy Builder</h2>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: 'none', border: 'none', color: '#5F6966', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>Back to Chat</button>
                </div>
                <form onSubmit={handleRunStrategyBuilder} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Business Type / Niche
                    <input required value={bizType} onChange={(e) => setBizType(e.target.value)} placeholder="e.g., Local Flower Shop" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Available Budget
                    <input required value={bizBudget} onChange={(e) => setBizBudget(e.target.value)} placeholder="e.g., ₹50,000" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Main Objective
                    <textarea required rows={3} value={bizObjective} onChange={(e) => setBizObjective(e.target.value)} placeholder="e.g., Sell flowers in local market and set up retail shop" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontFamily: 'inherit' }} />
                  </label>
                  <button className="btn teal full" type="submit" disabled={chatLoading}>
                    {chatLoading ? 'Generating Strategy...' : 'Generate Complete Business Strategy'}
                  </button>
                </form>
              </div>
            ) : isBusiness && activeTool === 'analyzer' ? (
              <div style={{ maxWidth: '580px', width: '100%', margin: 'auto', background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', color: '#174A48', margin: 0 }}>Market & Competitor Analyzer</h2>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: 'none', border: 'none', color: '#5F6966', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>Back to Chat</button>
                </div>
                <form onSubmit={handleRunMarketAnalyzer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Business Idea or Existing Business
                    <textarea required rows={3} value={bizIdea} onChange={(e) => setBizIdea(e.target.value)} placeholder="e.g., Local retail flower shop selling bouquets and event decor" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF', fontFamily: 'inherit' }} />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', fontWeight: 600 }}>
                    Target Market / Region (Optional)
                    <input value={bizMarket} onChange={(e) => setBizMarket(e.target.value)} placeholder="e.g., Local neighborhood & wedding planners" style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(30,36,34,0.2)', background: '#FFFFFF' }} />
                  </label>
                  <button className="btn teal full" type="submit" disabled={chatLoading}>
                    {chatLoading ? 'Analyzing Market...' : 'Analyze Market & Competitors'}
                  </button>
                </form>
              </div>
            ) : historyLoading ? (
              <div style={{ margin: 'auto', color: '#6E7572', fontSize: '15px' }}>
                Loading conversation...
              </div>
            ) : messages.length === 0 ? (
              <div style={{ margin: 'auto', maxWidth: '610px', width: '100%', padding: '10px' }}>
                {memoryBanner?.has_memory && (
                  <div style={{ background: '#E8F4F2', border: '1px solid rgba(23, 74, 72, 0.25)', borderRadius: '14px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '13px', color: '#142624' }}>
                      <strong>Welcome back!</strong> Pichhli baar aapne <em>"{memoryBanner.last_topic}"</em> par baat ki thi. Kya aap us par update dena chahengi?
                    </div>
                    <button type="button" onClick={() => submitMessageToCounsellor(`Follow up on my last session (${memoryBanner.last_topic}): Here is my update...`)} className="btn teal sm">
                      Continue Last Topic
                    </button>
                  </div>
                )}

                <div style={{ background: '#FAF8F3', borderRadius: '20px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)', boxShadow: '0 8px 26px rgba(0,0,0,0.04)' }}>
                  <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '26px', fontWeight: 700, color: '#142624', margin: '0 0 6px' }}>
                    Quick Check-in Before We Begin
                  </h1>
                  <p style={{ fontSize: '14px', color: '#5F6966', margin: '0 0 18px' }}>
                    Aap aaj kaisa mehsoos kar rahi hain, aur aapka main goal kya hai?
                  </p>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {MOODS.map((m) => {
                      const fullMood = `${m.emoji} ${m.label}`
                      const active = selectedMood === fullMood
                      return (
                        <button
                          key={m.label}
                          type="button"
                          onClick={() => setSelectedMood(fullMood)}
                          style={{
                            padding: '7px 12px',
                            borderRadius: '999px',
                            border: active ? '1.5px solid #174A48' : '1px solid rgba(30,36,34,0.18)',
                            background: active ? '#174A48' : '#FFFFFF',
                            color: active ? '#FFFFFF' : '#1E2422',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {fullMood}
                        </button>
                      )
                    })}
                  </div>

                  <form onSubmit={handleStartGuidedSession} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input
                      type="text"
                      required
                      value={intakeGoal}
                      onChange={(e) => setIntakeGoal(e.target.value)}
                      placeholder={
                        activeCounsellingField === 'founder'
                          ? 'e.g., Mujhe local market mein apna flower shop setup karna hai...'
                          : activeCounsellingField === 'growth'
                          ? 'e.g., Mujhe roz subah jaldi uthne aur overthinking kam karne ki habit banani hai...'
                          : 'e.g., Mujhe B.Sc. IT ke baad sahi career path aur study plan banana hai...'
                      }
                      style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid rgba(30,36,34,0.22)', background: '#FFFFFF', fontSize: '14px', outline: 'none' }}
                    />
                    <button className="btn teal full" type="submit" disabled={chatLoading}>
                      Start 1-on-1 Session →
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingBottom: '12px' }}>
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      background: m.role === 'user' ? '#174A48' : '#FFFFFF',
                      color: m.role === 'user' ? '#FFFFFF' : '#1E2422',
                      padding: '12px 16px',
                      borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      maxWidth: '82%',
                      fontSize: '15px',
                      lineHeight: '1.55',
                      boxShadow: m.role === 'ai' ? '0 2px 8px rgba(0,0,0,0.04)' : 'none',
                      whiteSpace: 'pre-wrap'
                    }}
                  >
                    <FormatMessage text={m.text} />
                  </div>
                ))}
                {chatLoading && (
                  <div style={{ alignSelf: 'flex-start', color: '#6E7572', fontSize: '14px', fontStyle: 'italic' }}>
                    Counsellor is typing & updating your roadmap...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {!hideBottomChatBar && (
            <div style={{ padding: '10px 18px 18px' }}>
              {attachedFile && (
                <div style={{ maxWidth: '680px', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#E8F4F2', border: '1px solid rgba(23,74,72,0.25)', borderRadius: '10px', padding: '6px 12px', fontSize: '12px', color: '#174A48' }}>
                  <span>📎 {attachedFile.name}</span>
                  <button type="button" onClick={() => setAttachedFile(null)} style={{ background: 'none', border: 'none', color: '#922B21', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>×</button>
                </div>
              )}

              <form
                onSubmit={handleSendChat}
                style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '8px', background: '#FAF8F3', border: '1px solid rgba(30, 36, 34, 0.14)', borderRadius: '16px', padding: '8px 10px 8px 12px', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)' }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,.csv,.json,.doc,.docx,image/*"
                  onChange={handleFileAttach}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload notes, PDF, or image"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', border: '1px solid rgba(23, 74, 72, 0.2)', background: '#FFFFFF', color: '#174A48', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  📎
                </button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    isListening
                      ? 'Listening... speak now'
                      : counsellingMode === 'avatar'
                      ? `Ask ${mentorDisplayName} or tap mic to speak...`
                      : 'Share your thought or answer the follow-up...'
                  }
                  style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '15px', color: '#1E2422', outline: 'none', minWidth: 0 }}
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Speak your message"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', border: '1px solid rgba(23, 74, 72, 0.2)', background: isListening ? '#FADBD8' : '#FFFFFF', color: isListening ? '#922B21' : '#174A48', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  {isListening ? '●' : '🎤'}
                </button>
                <button
                  type="submit"
                  disabled={chatLoading || (!chatInput.trim() && !attachedFile)}
                  aria-label="Send message"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: (chatInput.trim() || attachedFile) ? '#174A48' : '#B7C2BF', color: '#FFFFFF', fontSize: '16px', fontWeight: 700, cursor: (chatInput.trim() || attachedFile) ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  ↑
                </button>
              </form>
            </div>
          )}
        </div>

        {/* 3. RIGHT LIVE STEP-BY-STEP ROADMAP PANEL */}
        {activeTool === 'chat' && (typeof window === 'undefined' || window.innerWidth > 960) && (
          <aside style={{ width: '310px', minWidth: '280px', background: '#FAF8F3', borderLeft: '1px solid rgba(30, 36, 34, 0.1)', display: 'flex', flexDirection: 'column', padding: '20px 18px', overflowY: 'auto' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#174A48', marginBottom: '4px' }}>
              LIVE SESSION NOTES & ROADMAP
            </div>
            <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '18px', color: '#142624', margin: '0 0 14px' }}>
              {roadmap?.roadmap_title || 'Start-to-End Action Plan'}
            </h3>

            {!roadmap?.steps || roadmap.steps.length === 0 ? (
              <div style={{ background: '#FFFFFF', borderRadius: '14px', padding: '16px', border: '1px dashed rgba(23, 74, 72, 0.25)', fontSize: '13px', color: '#5F6966', lineHeight: '1.55' }}>
                Check-in complete karte hi yahan aapka poora <strong>Step-by-Step Roadmap</strong> live banta aur har follow-up ke saath update hota dikhega!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {roadmap.steps.map((st, idx) => {
                  const isDone = st.status === 'completed'
                  const isCurrent = st.status === 'in_progress'
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleRoadmapStepStatus(idx)}
                      title="Click to mark complete/incomplete"
                      style={{
                        background: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '14px',
                        border: isCurrent ? '1.5px solid #174A48' : isDone ? '1px solid #82E0AA' : '1px solid rgba(30, 36, 34, 0.1)',
                        boxShadow: '0 3px 10px rgba(0,0,0,0.03)',
                        cursor: 'pointer',
                        opacity: isDone ? 0.8 : 1
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: isDone ? '#1E8449' : isCurrent ? '#174A48' : '#7E8C89', textTransform: 'uppercase' }}>
                          {isDone ? '✓ Completed' : isCurrent ? '● Current Step' : `Step ${st.step_number || idx + 1}`}
                        </span>
                        <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '999px', background: isDone ? '#D4EFDF' : isCurrent ? '#E8F4F2' : '#F4F1EA', color: isDone ? '#1E8449' : '#174A48', fontWeight: 600 }}>
                          {isDone ? 'Done' : isCurrent ? 'Active' : 'Next'}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: '#142624', textDecoration: isDone ? 'line-through' : 'none', marginBottom: '4px' }}>
                        {st.step_number || idx + 1}. {st.title}
                      </div>
                      <div style={{ fontSize: '13px', color: '#5F6966', lineHeight: '1.45' }}>
                        {st.detail}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </aside>
        )}

        {toast && <div className="toast" role="status">{toast}</div>}
        {auth && (
          <AuthModal
            mode={auth}
            setMode={setAuth}
            onClose={() => setAuth(null)}
            onSuccess={handleAuthSuccess}
            recoveryTokens={recoveryTokens}
            clearRecovery={() => setRecoveryTokens(null)}
          />
        )}
      </div>
    )
  }

  return (
    <div className="app" id="home">
      <header className={'nav' + (scrolled ? ' sc' : '')}>
        <button className="logo" onClick={() => nav('home')} aria-label="Pathway home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#174A48" stroke="#D6B779" /><path d="M8 23c6 0 4-8 9-8s3-6 7-8" stroke="#D6B779" strokeWidth="2.4" fill="none" strokeLinecap="round" /></svg>
          <span>Pathway</span>
        </button>
        <button className={'burger' + (menu ? ' open' : '')} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Toggle menu"><span /><span /><span /></button>
        <nav className={menu ? 'links open' : 'links'}>
          <button onClick={() => nav('home')}>Home</button>
          <button onClick={() => nav('about')}>About</button>
          <button onClick={() => nav('services')}>Services</button>
          <button onClick={() => openCounsellingPage(savedPathId)}>AI Guide</button>
          {user ? (
            <>
              <button onClick={openProfileDashboard} style={{ color: '#D6B779', fontSize: '14px', fontWeight: 600 }}>{displayUserName}</button>
              <button className="btn gold sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => openAuth('login')}>Login</button>
              <button className="btn gold sm" onClick={() => openAuth('signup')}>Sign Up</button>
            </>
          )}
        </nav>
      </header>

      <div style={{ position: 'fixed', bottom: '15px', right: '15px', zIndex: 9999, background: '#174A48', color: 'white', padding: '10px 16px', borderRadius: '20px', fontSize: '13px' }}>
        Backend: {backendStatus}
      </div>

      <main>
        <section className="hero">
          <i className="orb o1" /><i className="orb o2" /><i className="orb o3" />
          <i className="shape s1" /><i className="shape s2" />
          <div className="hero-in">
            <div>
              <h1>
                <span className="ln"><span style={{ '--d': '0.1s' }}>Your Journey.</span></span>
                <span className="ln"><span style={{ '--d': '0.3s' }}>Your Growth.</span></span>
                <span className="ln"><span style={{ '--d': '0.5s' }}>Your Future.</span></span>
              </h1>
              <p className="fade">Pathway brings counselling, career guidance and personal growth tools into one calm, private place, for students, professionals and anyone ready for a next step.</p>
              <div className="cta fade">
                <button className="btn gold" onClick={() => user ? openCounsellingPage(savedPathId) : openAuth('signup')}>
                  {user ? 'Open Counselling Room' : 'Start your journey'}
                </button>
                <button className="btn ghost-light" onClick={() => nav('services')}>Explore services</button>
              </div>
            </div>
            <div className="stage fade" aria-label="Your growth path">
              <div className="stage-art">
                <svg viewBox="0 0 400 300" aria-hidden="true">
                  <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stopColor="#D6B779" /><stop offset="1" stopColor="#E9A69A" /></linearGradient></defs>
                  <path className="trail" pathLength="100" d="M30 258 C120 258 90 160 190 160 S300 70 370 39" />
                </svg>
                {STAGES.map((s, i) => (
                  <button key={s.t} className={'dot' + (i === stage ? ' on' : '')} style={{ left: s.x + '%', top: s.y + '%' }} onClick={() => setStage(i)} aria-label={s.t} aria-pressed={i === stage} />
                ))}
              </div>
              <div className="stage-note" aria-live="polite" key={stage}>
                <strong>{STAGES[stage].t}</strong>
                <span>{STAGES[stage].d}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="sec about" id="about">
          <div className="wrap narrow rv">
            <h2>Guidance that meets you where you are</h2>
            <p>Big decisions feel lighter with the right support. Pathway combines trained counsellors with an AI guide that is available whenever you need to talk something through. It is not a replacement for professional care, and it will point you to real help whenever you need it.</p>
          </div>
        </section>

        <section className="sec" id="services">
          <div className="wrap">
            <h2 className="rv">Three ways we can help</h2>
            <div className="cards">
              {SERVICES.map((s, i) => (
                <div className="rv" style={{ '--d': i * 0.12 + 's' }} key={s.title}>
                  <Tilt className={'card' + (open === i ? ' open' : '')}>
                    <div className="chip"><Icon name={s.icon} /></div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                    {open === i && <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>}
                    <button className="more" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? 'Hide details' : "See what's included"}</button>
                    <button className="btn teal sm" onClick={() => openCounsellingPage(s.id)}>Get started</button>
                  </Tilt>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec lav" id="path">
          <div className="wrap">
            <h2 className="rv">Choose your path</h2>
            <p className="sub rv">
              {user
                ? `Logged in as ${user.email} · Active saved path: ${PATHS.find((x) => x.id === savedPathId)?.label || 'Student'}`
                : 'Pick the one that sounds most like you and see what your space could look like.'}
            </p>
            <div className="picks rv" role="tablist">
              {PATHS.map((p, i) => (
                <button key={p.id} role="tab" aria-selected={i === path} className={i === path ? 'on' : ''} onClick={() => setPath(i)}>
                  <Icon name={p.icon} />{p.label}
                </button>
              ))}
            </div>
            <div className="panel" key={P.id} role="tabpanel">
              <div>
                <h3>{P.tag}</h3>
                <ul className="ticks">{P.feats.map((f) => <li key={f}>{f}</li>)}</ul>
                <button className="btn teal" onClick={() => handleSavePath(P)}>
                  {user
                    ? (savedPathId === P.id ? `✓ Active path: ${P.label}` : `Save ${P.label} & Open Chat`)
                    : `Start as ${P.label === 'Personal Growth' ? 'a growth seeker' : P.label.toLowerCase() === 'student' ? 'a student' : 'an entrepreneur'}`}
                </button>
              </div>
              <div className="mock">
                <small>Weekly plan preview</small>
                {P.week.map((w) => <div className="task" key={w}>{w}</div>)}
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="journey">
          <div className="wrap">
            <h2 className="rv">Your growth journey</h2>
            <p className="sub rv">Tap a milestone to see what happens at each stage.</p>
            <div className="jr rv">
              <div className="jr-line"><i style={{ width: (jy / (JOURNEY.length - 1)) * 100 + '%' }} /></div>
              <ol>
                {JOURNEY.map((j, i) => (
                  <li key={j.t}>
                    <button className={i < jy ? 'past' : i === jy ? 'now' : ''} onClick={() => setJy(i)} aria-current={i === jy ? 'step' : undefined}>
                      <b>{i < jy ? '✓' : i + 1}</b><span>{j.t}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="jr-body" key={jy} aria-live="polite">
              <h3>{JOURNEY[jy].t}</h3>
              <p>{JOURNEY[jy].d}</p>
            </div>
          </div>
        </section>

        <section className="sec soft" id="progress">
          <div className="wrap">
            <h2 className="rv">A peek at your progress</h2>
            <div className="prog">
              <div className="rings">{RINGS.map(([v, l, c]) => <Ring key={l} v={v} label={l} color={c} />)}</div>
              <div className="goals rv">
                <h3>Goals · {doneCount} of {GOALS.length} done</h3>
                {GOALS.map((g, i) => (
                  <button key={g.t} className={'goal' + (done[i] ? ' ok' : '')} aria-pressed={done[i]} onClick={() => setDone(done.map((d, j) => (j === i ? !d : d)))}>
                    <span>{g.t}<em>{done[i] ? 'Done' : g.p + '%'}</em></span>
                    <i><u style={{ width: done[i] ? '100%' : g.p + '%' }} /></i>
                  </button>
                ))}
                <div className="badges">
                  {BADGES.map(([b, on]) => <button key={b} className={on ? 'on' : ''} onClick={() => say(on ? 'Badge earned: ' + b : 'Badge not earned yet')}>{on ? '★' : '☆'} {b}</button>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec dark" id="how">
          <div className="wrap">
            <h2 className="rv">How it works</h2>
            <div className="how rv">
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s.t}><button className={i === step ? 'on' : ''} onClick={() => setStep(i)}><b>{i + 1}</b>{s.t}</button></li>
                ))}
              </ol>
              <div className="step-body" key={step} aria-live="polite">
                <h3>{STEPS[step].t}</h3>
                <p>{STEPS[step].d}</p>
                <div className="step-nav">
                  <button className="btn ghost-light sm" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
                  {step < STEPS.length - 1
                    ? <button className="btn gold sm" onClick={() => setStep(step + 1)}>Next step</button>
                    : <button className="btn gold sm" onClick={() => openAuth('signup')}>Create account</button>}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="why">
          <div className="wrap">
            <h2 className="rv">Why choose us</h2>
            <div className="why">
              {WHY.map(([t, d], i) => <div className="rv" style={{ '--d': i * 0.1 + 's' }} key={t}><h3>{t}</h3><p>{d}</p></div>)}
            </div>
          </div>
        </section>

        <section className="sec lav" id="stories">
          <div className="wrap">
            <h2 className="rv">Stories from our community</h2>
            <div className="quotes">
              {QUOTES.map(([n, r, q], i) => (
                <figure className="quote rv" style={{ '--d': i * 0.12 + 's' }} key={n}>
                  <blockquote>{q}</blockquote>
                  <figcaption><b>{n}</b><span>{r}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer" id="contact">
        <div className="foot-grid">
          <div>
            <div className="logo static">Pathway</div>
            <p>Counselling, guidance and personal growth in one place.</p>
            <div className="social">
              {SOCIAL.map(([s, n]) => <button key={s} aria-label={n} onClick={() => say(n + ' link coming soon')}>{s}</button>)}
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            <button onClick={() => nav('about')}>About</button>
            <button onClick={() => nav('services')}>Services</button>
            <button onClick={() => openCounsellingPage(savedPathId)}>AI Guide</button>
            <button onClick={() => nav('how')}>How it works</button>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="mailto:hello@pathway.example">hello@pathway.example</a>
            <a href="tel:+910000000000">+91 00000 00000</a>
            <span>Mumbai, India</span>
          </div>
          <div>
            <h4>Get gentle tips</h4>
            {subbed ? <p className="ok">Thank you for subscribing!</p> : (
              <form className="news" onSubmit={(e) => { e.preventDefault(); setSubbed(true) }}>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" aria-label="Email address" />
                <button className="btn gold sm" type="submit">Join</button>
              </form>
            )}
          </div>
        </div>
        <p className="legal">Pathway offers guidance and support, not emergency or clinical care. If you are in crisis, please contact local emergency services or a helpline right away.</p>
      </footer>

      {toast && <div className="toast" role="status">{toast}</div>}
      {auth && (
        <AuthModal
          mode={auth}
          setMode={setAuth}
          onClose={() => setAuth(null)}
          onSuccess={handleAuthSuccess}
          recoveryTokens={recoveryTokens}
          clearRecovery={() => setRecoveryTokens(null)}
        />
      )}
    </div>
  )
}
}