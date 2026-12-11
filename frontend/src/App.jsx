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
        onSuccess({ email: data.email, id: data.user_id }, 'Account created! Welcome to Pathway.')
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

  // Collapsible Sidebar, Live Avatar Mentor & File Upload States
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 768 : true))
  const [counsellingMode, setCounsellingMode] = useState('text') // 'text' | 'avatar'
  const [avatarGender, setAvatarGender] = useState('ananya') // 'ananya' | 'aarav'
  const [avatarVoiceOn, setAvatarVoiceOn] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [attachedFile, setAttachedFile] = useState(null)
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
    if (activeCounsellingField) {
      setActiveCounsellingField(null)
      window.history.pushState(null, '', '/')
      setTimeout(() => go(id), 60)
    } else {
      go(id)
    }
  }
  const openAuth = (m) => { setMenu(false); setAuth(m) }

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
    if (!bizType.trim() || !bizBudget.trim