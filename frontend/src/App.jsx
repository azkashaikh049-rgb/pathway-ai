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

    const url = signup
      ? `${API_URL}/auth/signup`
      : `${API_URL}/auth/login`

    const payload = signup
      ? { email, password, full_name: fullName }
      : { email, password }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Authentication failed')
      }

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

  const [counsellingMode, setCounsellingMode] = useState('text')
  const [avatarGender, setAvatarGender] = useState('ananya')
  const [avatarVoiceOn, setAvatarVoiceOn] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [mouthOpen, setMouthOpen] = useState(false)
  const mouthTimerRef = useRef(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 : true))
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
  const [aptitudeAnswers, setAptitudeAnswers] = useState({})
  const [aptitudeStep, setAptitudeStep] = useState(0)
  const [aptitudeResult, setAptitudeResult] = useState(null)

  // Self-Development Tools States
  const [habits, setHabits] = useState([])
  const [habitsLoading, setHabitsLoading] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')
  const [reframeThought, setReframeThought] = useState('')
  const [reframeSituation, setReframeSituation] = useState('')
  const [habitWakeTime, setHabitWakeTime] = useState('07:00 AM')
  const [habitSleepTime, setHabitSleepTime] = useState('11:00 PM')
  const [selectedHabits, setSelectedHabits] = useState(['Study Consistency', 'Mindful Breaks'])
  const [focusHours, setFocusHours] = useState(3)
  const [habitChallenge, setHabitChallenge] = useState('')
  const [stressLevel, setStressLevel] = useState(7)
  const [thoughtType, setThoughtType] = useState('Assumption / What-if worry')
  const [confidenceGoal, setConfidenceGoal] = useState('')
  const [confidenceTimeline, setConfidenceTimeline] = useState('14 Days')
  const [confidenceRating, setConfidenceRating] = useState(2)

  const stopAvatarSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    if (mouthTimerRef.current) {
      clearInterval(mouthTimerRef.current)
      mouthTimerRef.current = null
    }
    setIsSpeaking(false)
    setMouthOpen(false)
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices()
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
    }
    return () => stopAvatarSpeech()
  }, [])

  const speakAvatarText = (text) => {
    if (!avatarVoiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    stopAvatarSpeech()
    const cleanText = String(text || '').replace(/[*#`]/g, '').trim()
    if (!cleanText) return

    const runSpeak = () => {
      const utter = new SpeechSynthesisUtterance(cleanText)
      const voices = window.speechSynthesis.getVoices()

      if (avatarGender === 'ananya') {
        const femaleVoice =
          voices.find((v) => /neerja|heera|zira|aria|jenny|natasha|samantha|victoria|female|woman|girl/i.test(v.name) && /en/i.test(v.lang)) ||
          voices.find((v) => /neerja|heera|zira|aria|jenny|natasha|samantha|victoria|female|woman|girl/i.test(v.name))
        if (femaleVoice) {
          utter.voice = femaleVoice
          utter.lang = femaleVoice.lang
        } else {
          utter.lang = 'en-IN'
        }
        utter.pitch = femaleVoice ? 1.08 : 1.38
        utter.rate = 1.02
      } else {
        const maleVoice =
          voices.find((v) => /prabhat|ravi|david|mark|guy|male/i.test(v.name) && /en/i.test(v.lang)) ||
          voices.find((v) => /prabhat|ravi|david|mark|guy|male/i.test(v.name))
        if (maleVoice) {
          utter.voice = maleVoice
          utter.lang = maleVoice.lang
        } else {
          utter.lang = 'en-IN'
        }
        utter.pitch = 0.92
        utter.rate = 1.0
      }

      const startMouth = () => {
        setIsSpeaking(true)
        if (mouthTimerRef.current) clearInterval(mouthTimerRef.current)
        mouthTimerRef.current = setInterval(() => {
          setMouthOpen((prev) => !prev)
        }, 140)
      }

      utter.onstart = startMouth
      utter.onend = stopAvatarSpeech
      utter.onerror = stopAvatarSpeech

      startMouth()
      window.speechSynthesis.speak(utter)
    }

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null
        runSpeak()
      }
    } else {
      runSpeak()
    }
  }

  const openProfileDashboard = async () => {
    if (!user) { openAuth('login'); return }
    setShowProfileView(true)
    try {
      const [sRes, fRes, gRes] = await Promise.all([
        fetch(`${API_URL}/guidance/sessions/${user.id}/student`).then((r) => r.json()).catch(() => ({ sessions: [] })),
        fetch(`${API_URL}/guidance/sessions/${user.id}/founder`).then((r) => r.json()).catch(() => ({ sessions: [] })),
        fetch(`${API_URL}/guidance/sessions/${user.id}/growth`).then((r) => r.json()).catch(() => ({ sessions: [] })),
      ])
      setAllUserSessions([
        ...(sRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Career & Student Guidance', fieldId: 'student' })),
        ...(fRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Business Guidance', fieldId: 'founder' })),
        ...(gRes.sessions || []).map((x) => ({ ...x, fieldLabel: 'Self-Development', fieldId: 'growth' })),
      ])
    } catch { setAllUserSessions([]) }
  }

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

  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 3000) }
  const nav = (id) => {
    setMenu(false)
    stopAvatarSpeech()
    if (activeCounsellingField) {
      setActiveCounsellingField(null)
      window.history.pushState(null, '', '/')
      setTimeout(() => go(id), 60)
    } else {
      go(id)
    }
  }
  const openAuth = (m) => { setMenu(false); setAuth(m) }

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
    stopAvatarSpeech()
    setActiveTool('chat')
    setActiveSessionId(sessionId)
    setHistoryLoading(true)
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
    stopAvatarSpeech()
    setActiveTool('chat')
    setActiveSessionId(null)
    setMessages([])
    setRoadmap(null)
    setChatInput('')
    setIntakeGoal('')
    if (user?.id && activeCounsellingField) {
      fetchCrossSessionMemory(user.id, activeCounsellingField)
    }
  }

  const openCounsellingPage = async (fieldId) => {
    stopAvatarSpeech()
    const svc = SERVICES.find((s) => s.id === fieldId) || SERVICES[0]
    setMenu(false)
    setActiveCounsellingField(svc.id)
    setActiveTool('chat')
    window.history.pushState(null, '', `#counselling/${svc.id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setChatInput('')
    setActiveSessionId(null)
    setMessages([])
    setRoadmap(null)
    setIntakeGoal('')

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
    stopAvatarSpeech()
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
    if (userData?.id && activeCounsellingField) {
      fetchSessionsList(userData.id, activeCounsellingField)
      fetchCrossSessionMemory(userData.id, activeCounsellingField)
    }
  }

  const handleLogout = () => {
    stopAvatarSpeech()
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
      if (counsellingMode === 'avatar') speakAvatarText(aiBubbles.map((b) => b.text).join(' '))
      if (data.roadmap && Array.isArray(data.roadmap.steps) && data.roadmap.steps.length > 0) {
        setRoadmap(data.roadmap)
      }
      if (data.session_id) {
        setActiveSessionId(data.session_id)
        if (user?.id) await fetchSessionsList(user.id, fieldId)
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
  }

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

  const APTITUDE_QUESTIONS = [
    {
      id: 'q1',
      domain: 'Logical Reasoning',
      question: 'If all Software Engineers solve problems, and some problem-solvers build startups, which statement is definitely true?',
      options: [
        'All Software Engineers build startups',
        'Some problem-solvers are Software Engineers',
        'No Software Engineer builds startups',
        'All startup founders are Software Engineers'
      ],
      correctIndex: 1
    },
    {
      id: 'q2',
      domain: 'Numerical Aptitude',
      question: 'A study plan increases your weekly output by 25%, and next month you optimize it by another 20%. What is the total percentage increase?',
      options: ['45%', '50%', '40%', '55%'],
      correctIndex: 1
    },
    {
      id: 'q3',
      domain: 'Pattern Recognition',
      question: 'Find the next number in the sequence: 2, 6, 14, 30, 62, ?',
      options: ['94', '124', '126', '128'],
      correctIndex: 2
    },
    {
      id: 'q4',
      domain: 'Logical Reasoning',
      question: 'A is taller than B. C is shorter than A. D is taller than C but shorter than B. Who is the second tallest?',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 1
    },
    {
      id: 'q5',
      domain: 'Numerical Aptitude',
      question: 'If 5 team members take 12 days to finish a prototype, how many days will 6 team members take at the same pace?',
      options: ['8 days', '9 days', '10 days', '11 days'],
      correctIndex: 2
    },
    {
      id: 'q6',
      domain: 'Pattern Recognition',
      question: 'Which letter-number pair completes the series: B2, E5, H8, K11, ?',
      options: ['M13', 'N14', 'O15', 'N13'],
      correctIndex: 1
    },
    {
      id: 'q7',
      domain: 'Verbal & Abstract',
      question: 'ALGORITHM is to CODE as BLUEPRINT is to ______.',
      options: ['Paint', 'Architecture', 'Hammer', 'Brick'],
      correctIndex: 1
    },
    {
      id: 'q8',
      domain: 'Verbal & Abstract',
      question: 'Spot the odd one out based on core analytical structure:',
      options: ['Hypothesis', 'Correlation', 'Deduction', 'Guesswork'],
      correctIndex: 3
    }
  ]

  const calculateAptitudeReport = () => {
    const domains = {
      'Logical Reasoning': { correct: 0, total: 0 },
      'Numerical Aptitude': { correct: 0, total: 0 },
      'Pattern Recognition': { correct: 0, total: 0 },
      'Verbal & Abstract': { correct: 0, total: 0 }
    }
    let totalCorrect = 0
    APTITUDE_QUESTIONS.forEach((q) => {
      domains[q.domain].total += 1
      if (aptitudeAnswers[q.id] === q.correctIndex) {
        domains[q.domain].correct += 1
        totalCorrect += 1
      }
    })

    const estimatedIQ = Math.round(92 + (totalCorrect / APTITUDE_QUESTIONS.length) * 43)
    const iqBand =
      estimatedIQ >= 125
        ? 'High Analytical & Strategic Aptitude'
        : estimatedIQ >= 112
        ? 'Above-Average Logical & Problem-Solving Aptitude'
        : estimatedIQ >= 100
        ? 'Balanced Practical & Applied Aptitude'
        : 'Developing Foundational Aptitude'

    const getRating = (correct, total) => {
      const pct = (correct / total) * 100
      if (pct === 100) return 'Strong (100%)'
      if (pct >= 50) return 'Good (50%)'
      return 'Needs Practice (0%)'
    }

    const domainBreakdown = Object.entries(domains).map(([name, stats]) => ({
      name,
      score: `${stats.correct}/${stats.total}`,
      pct: Math.round((stats.correct / stats.total) * 100),
      rating: getRating(stats.correct, stats.total)
    }))

    const topSkill = [...domainBreakdown].sort((a, b) => b.pct - a.pct)[0]?.name || 'Logical Reasoning'

    setAptitudeResult({
      estimatedIQ,
      iqBand,
      totalCorrect,
      totalQuestions: APTITUDE_QUESTIONS.length,
      topSkill,
      domainBreakdown
    })
  }

  const handleSendAptitudeToCounsellor = async () => {
    if (!aptitudeResult || chatLoading) return
    const breakdownText = aptitudeResult.domainBreakdown
      .map((d) => `• ${d.name}: ${d.score} — ${d.rating}`)
      .join('\n')
    const prompt = `My Aptitude & IQ Assessment Report:\n• Estimated IQ Level: ${aptitudeResult.estimatedIQ} (${aptitudeResult.iqBand})\n• Overall Score: ${aptitudeResult.totalCorrect}/${aptitudeResult.totalQuestions}\n• Strongest Cognitive Area: ${aptitudeResult.topSkill}\n${breakdownText}\n\nBased on my IQ level and cognitive strengths, recommend the top 3 career paths/majors for me, explain why each suits my thinking profile, and build a step-by-step action roadmap.`
    await submitMessageToCounsellor(prompt)
  }

  const toggleFocusHabit = (item) => {
    setSelectedHabits((prev) => prev.includes(item) ? prev.filter((h) => h !== item) : [...prev, item])
  }

  const handleGenerateRoutine = async (e) => {
    e.preventDefault()
    if (chatLoading) return
    const prompt = `Create a Time-Blocked Daily Schedule & Consistency Routine for me:\n• Wake-Up Time: ${habitWakeTime}\n• Target Sleep Time: ${habitSleepTime}\n• Focus Habits: ${selectedHabits.join(', ') || 'General Daily Discipline'}\n• Dedicated Focus Hours/Day: ${focusHours} Hours${habitChallenge.trim() ? `\n• Main Obstacle: ${habitChallenge.trim()}` : ''}\nPlease generate a clear time-blocked routine and add actionable steps to my roadmap.`
    await submitMessageToCounsellor(prompt)
  }

  const handleMindsetReframeSubmit = async (e) => {
    e.preventDefault()
    if (!reframeThought.trim() || chatLoading) return
    const prompt = `Mindset & Overthinking Reframer (CBT Check):\n• Current Stress / Overthinking Level: ${stressLevel}/10\n• Bothering Thought: "${reframeThought.trim()}"\n• Thought Category: ${thoughtType}\nPlease reframe this thought logically, give me a 3-minute grounding exercise, and add calming action steps to my roadmap.`
    setReframeThought('')
    await submitMessageToCounsellor(prompt)
  }

  const handleBuildConfidencePlan = async (e) => {
    e.preventDefault()
    if (!confidenceGoal.trim() || chatLoading) return
    const prompt = `Confidence & Goal Milestone Planner:\n• Skill / Confidence Goal: ${confidenceGoal.trim()}\n• Target Timeline: ${confidenceTimeline}\n• Current Confidence Level: ${confidenceRating}/5\nBuild a step-by-step confidence challenge & weekly milestone action plan and add it to my roadmap.`
    setConfidenceGoal('')
    await submitMessageToCounsellor(prompt)
  }

  const submitMessageToCounsellor = async (textToSend) => {
    const rawText = textToSend.trim()
    if ((!rawText && !attachedFile) || chatLoading || !activeCounsellingField) return
    const fileNote = attachedFile ? `\n📎 Attached File: ${attachedFile.name}${attachedFile.textSnippet ? `\nFile Content:\n${attachedFile.textSnippet}` : ''}` : ''
    const displayMsg = rawText || `Uploaded file: ${attachedFile.name}`
    const text = `${rawText || 'Please review my attached file and guide me.'}${fileNote}`

    setActiveTool('chat')
    setMessages((prev) => [...prev, { role: 'user', text: attachedFile ? `${displayMsg} (📎 ${attachedFile.name})` : displayMsg }])
    setAttachedFile(null)
    setChatInput('')
    setChatLoading(true)

    try {
      const res = await fetch(`${API_URL}/guidance/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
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
      if (counsellingMode === 'avatar') speakAvatarText(aiBubbles.map((b) => b.text).join(' '))

      if (data.roadmap && Array.isArray(data.roadmap.steps) && data.roadmap.steps.length > 0) {
        setRoadmap(data.roadmap)
      }

      if (data.session_id) {
        setActiveSessionId(data.session_id)
        if (user?.id) await fetchSessionsList(user.id, activeCounsellingField)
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

  // Financial Calculator Live Numbers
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
  const avatarCaptionText = latestAiMessage || `Hello! I am ${mentorDisplayName}, your Pathway Mentor. Ask me anything below.`
  const displayUserName = user?.user_metadata?.full_name || user?.full_name || (user?.email ? user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Guest User')
  const userInitial = (displayUserName || 'P').charAt(0).toUpperCase()
  const totalRoadmapSteps = roadmap?.steps?.length || 0
  const completedRoadmapSteps = roadmap?.steps?.filter((st) => st.status === 'completed').length || 0
  const completionPct = totalRoadmapSteps > 0 ? Math.round((completedRoadmapSteps / totalRoadmapSteps) * 100) : 0

  if (showProfileView && user) {
    return (
      <div style={{ minHeight: '100vh', background: '#F3EFE6', padding: '24px 16px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', color: '#1E2422' }}>
        <div style={{ maxWidth: '820px', width: '100%', background: '#FFFFFF', borderRadius: '24px', padding: '28px', boxShadow: '0 10px 34px rgba(17, 45, 43, 0.08)', border: '1px solid rgba(23, 74, 72, 0.12)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <button type="button" onClick={() => setShowProfileView(false)} style={{ background: 'none', border: 'none', color: '#174A48', fontSize: '14px', fontWeight: 600, cursor: 'pointer', padding: 0 }}>← Back to Chat</button>
            <button type="button" onClick={() => { setShowProfileView(false); nav('services') }} style={{ background: '#FAF8F3', border: '1px solid #174A48', color: '#174A48', borderRadius: '999px', padding: '7px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Explore Services</button>
          </div>
          <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#174A48', color: '#D6B779', fontSize: '22px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{userInitial}</div>
              <div>
                <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '22px', margin: 0, color: '#142624' }}>{displayUserName}</h2>
                <div style={{ fontSize: '13px', color: '#5F6966', margin: '3px 0 6px' }}>{user.email}</div>
                <span style={{ display: 'inline-block', background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '999px' }}>Active Counseling Profile</span>
              </div>
            </div>
            <button type="button" onClick={handleLogout} style={{ background: '#FFFFFF', border: '1px solid rgba(176, 58, 46, 0.35)', color: '#B03A2E', borderRadius: '10px', padding: '9px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Logout Account</button>
          </div>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#174A48', margin: '0 0 14px' }}>Sessions by Counselor</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Student & Career Guidance</span><strong>{allUserSessions.filter((s) => s.fieldId === 'student').length}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Business Guidance</span><strong>{allUserSessions.filter((s) => s.fieldId === 'founder').length}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Self-Development</span><strong>{allUserSessions.filter((s) => s.fieldId === 'growth').length}</strong></div>
              </div>
            </div>
            <div style={{ background: '#FAF8F3', borderRadius: '18px', padding: '20px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '17px', color: '#174A48', margin: '0 0 14px' }}>Recent Activity</h3>
              {allUserSessions.length === 0 ? <p style={{ fontSize: '13px', color: '#5F6966', margin: 0 }}>No counseling chats yet.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {allUserSessions.slice(0, 5).map((act) => (
                    <div key={act.session_id} onClick={async () => { setShowProfileView(false); setActiveCounsellingField(act.fieldId); await fetchSessionsList(user.id, act.fieldId); await loadSessionMessages(act.session_id) }} style={{ background: '#FFFFFF', borderRadius: '10px', padding: '10px 12px', border: '1px solid rgba(23, 74, 72, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px' }}>
                      <span style={{ fontWeight: 600, color: '#142624', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{act.title}</span>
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
        {/* 1. LEFT DARK SIDEBAR */}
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
          flexShrink: 0
        }}>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: '22px', fontWeight: 700, color: '#D6B779', marginBottom: '16px', paddingLeft: '4px' }}>
            Pathway AI
          </div>

          <button
            type="button"
            onClick={startNewChat}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.22)', color: '#F5F2EB', fontSize: '13px', fontWeight: 500, textAlign: 'left', cursor: 'pointer', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>+</span>
            <span>New Chat</span>
          </button>

          {/* FIELD-SPECIFIC DEDICATED TOOLS IN SIDEBAR */}
          {isBusiness && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                BUSINESS TOOLS
              </div>
              <button type="button" onClick={() => setActiveTool('strategy')} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'strategy' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'strategy' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                1. Business Strategy Builder
              </button>
              <button type="button" onClick={() => setActiveTool('analyzer')} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'analyzer' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'analyzer' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                2. Market & Competitor Analyzer
              </button>
              <button type="button" onClick={openStockManager} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'stock' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'stock' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                3. Stock & Inventory Manager
              </button>
              <button type="button" onClick={() => { setActiveTool('roleplay'); setRoleplayStarted(false); setRoleplayScorecard(''); setRoleplayMessages([]) }} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'roleplay' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'roleplay' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                4. Scenario Simulator (Roleplay)
              </button>
              <button type="button" onClick={() => setActiveTool('calculator')} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'calculator' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'calculator' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                5. Break-Even & Margin Calc
              </button>
            </div>
          )}

          {isStudent && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                STUDENT TOOLS
              </div>
              <button type="button" onClick={() => setActiveTool('study-planner')} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'study-planner' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'study-planner' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer', marginBottom: '3px' }}>
                1. Exam & Pomodoro Planner
              </button>
              <button type="button" onClick={() => setActiveTool('career-gap')} style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: 'none', background: activeTool === 'career-gap' ? 'rgba(214, 183, 121, 0.18)' : 'transparent', color: activeTool === 'career-gap' ? '#D6B779' : '#EAE6DD', fontSize: '12px', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
                2. Career & Skill-Gap Analyzer
              </button>
              <button type="button" onClick={() => { setAptitudeAnswers({}); setAptitudeStep(0); setAptitudeResult(null); setActiveTool('aptitude') }} style={{ width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: '8px', border: activeTool === 'aptitude' ? '1px solid rgba(214, 183, 121, 0.45)' : 'none', background: activeTool === 'aptitude' ? 'rgba(214, 183, 121, 0.14)' : 'transparent', color: activeTool === 'aptitude' ? '#D6B779' : '#D5D0C5', fontSize: '12px', fontWeight: activeTool === 'aptitude' ? 600 : 400, cursor: 'pointer', marginTop: '4px' }}>
                3. Aptitude & IQ Test
              </button>
            </div>
          )}

          {isGrowth && (
            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: '#7E8C89', paddingLeft: '6px', marginBottom: '6px' }}>
                SELF-DEVELOPMENT TOOLS
              </div>
              <button type="button" onClick={() => setActiveTool('habits')} style={{ width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: '8px', border: activeTool === 'habits' ? '1px solid rgba(214, 183, 121, 0.45)' : 'none', background: activeTool === 'habits' ? 'rgba(214, 183, 121, 0.14)' : 'transparent', color: activeTool === 'habits' ? '#D6B779' : '#D5D0C5', fontSize: '12px', fontWeight: activeTool === 'habits' ? 600 : 400, cursor: 'pointer', marginBottom: '4px' }}>
                1. Daily Habit & Routine Builder
              </button>
              <button type="button" onClick={() => setActiveTool('reframe')} style={{ width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: '8px', border: activeTool === 'reframe' ? '1px solid rgba(214, 183, 121, 0.45)' : 'none', background: activeTool === 'reframe' ? 'rgba(214, 183, 121, 0.14)' : 'transparent', color: activeTool === 'reframe' ? '#D6B779' : '#D5D0C5', fontSize: '12px', fontWeight: activeTool === 'reframe' ? 600 : 400, cursor: 'pointer', marginBottom: '4px' }}>
                2. Mindset & Overthinking Reframer
              </button>
              <button type="button" onClick={() => setActiveTool('confidence')} style={{ width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: '8px', border: activeTool === 'confidence' ? '1px solid rgba(214, 183, 121, 0.45)' : 'none', background: activeTool === 'confidence' ? 'rgba(214, 183, 121, 0.14)' : 'transparent', color: activeTool === 'confidence' ? '#D6B779' : '#D5D0C5', fontSize: '12px', fontWeight: activeTool === 'confidence' ? 600 : 400, cursor: 'pointer' }}>
                3. Confidence & Goal Planner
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
            style={{ marginTop: '12px', width: '100%', padding: '10px 12px', borderRadius: '10px', background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.2)', color: '#EAE6DD', fontSize: '13px', fontWeight: 500, cursor: 'pointer', textAlign: 'center' }}
          >
            ← Back to Pathway
          </button>
          {user && (
            <button type="button" onClick={openProfileDashboard} style={{ marginTop: '10px', width: '100%', padding: '10px', borderRadius: '12px', background: 'rgba(214, 183, 121, 0.12)', border: '1px solid rgba(214, 183, 121, 0.28)', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', textAlign: 'left' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#D6B779', color: '#111918', fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{userInitial}</div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayUserName}</div>
                <div style={{ fontSize: '11px', color: '#D6B779', whiteSpace: 'nowrap' }}>View Profile & Progress</div>
              </div>
            </button>
          )}
        </aside>

        {/* 2. CENTER WORKSPACE */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', background: '#F3EFE6', minWidth: 0 }}>
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', borderBottom: '1px solid rgba(30, 36, 34, 0.08)', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" onClick={() => setIsSidebarOpen((p) => !p)} title="Toggle Sidebar" style={{ width: '36px', height: '36px', borderRadius: '9px', border: '1px solid rgba(23,74,72,0.22)', background: '#FFFFFF', color: '#174A48', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></svg>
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
                <button type="button" onClick={() => { stopAvatarSpeech(); setCounsellingMode('text'); setActiveTool('chat') }} style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: counsellingMode === 'text' ? '#174A48' : 'transparent', color: counsellingMode === 'text' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}>Text Counselling</button>
                <button type="button" onClick={() => { setCounsellingMode('avatar'); setActiveTool('chat') }} style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: counsellingMode === 'avatar' ? '#174A48' : 'transparent', color: counsellingMode === 'avatar' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}><span style={{ color: '#D6B779' }}>●</span> Live Avatar Mentor</button>
              </div>
              <div style={{ display: 'inline-flex', background: '#E8E2D5', padding: '3px', borderRadius: '999px', fontSize: '12px' }}>
                <button type="button" onClick={() => setPersona('empathetic')} style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: persona === 'empathetic' ? '#174A48' : 'transparent', color: persona === 'empathetic' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}>
                  Empathetic Listener
                </button>
                <button type="button" onClick={() => setPersona('practical')} style={{ border: 'none', borderRadius: '999px', padding: '5px 11px', background: persona === 'practical' ? '#174A48' : 'transparent', color: persona === 'practical' ? '#FFFFFF' : '#1E2422', fontWeight: 600, cursor: 'pointer' }}>
                  Practical Mentor
                </button>
              </div>

              <button type="button" onClick={goBackHome} style={{ background: 'none', border: 'none', color: '#1E2422', fontSize: '14px', fontWeight: 500, cursor: 'pointer', paddingLeft: '8px' }}>
                Back
              </button>
            </div>
          </header>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '20px 24px' }}>
            {counsellingMode === 'avatar' && activeTool === 'chat' && (
              <div style={{ maxWidth: '640px', width: '100%', margin: '0 auto 16px', background: 'linear-gradient(160deg, #174A48 0%, #112D2B 100%)', borderRadius: '22px', padding: '20px', color: '#F7F5F0', boxShadow: '0 14px 36px rgba(17, 45, 43, 0.22)', border: '1px solid rgba(214, 183, 121, 0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(255,255,255,0.12)', padding: '4px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, color: '#D6B779' }}>● {isSpeaking ? 'SPEAKING...' : chatLoading ? 'THINKING...' : 'LIVE READY'}</span>
                  <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.28)', padding: '3px', borderRadius: '999px', fontSize: '12px' }}>
                    <button type="button" onClick={() => { stopAvatarSpeech(); setAvatarGender('ananya') }} style={{ border: 'none', borderRadius: '999px', padding: '4px 12px', background: avatarGender === 'ananya' ? '#D6B779' : 'transparent', color: avatarGender === 'ananya' ? '#112D2B' : '#EAE6DD', fontWeight: 700, cursor: 'pointer' }}>Ananya (She)</button>
                    <button type="button" onClick={() => { stopAvatarSpeech(); setAvatarGender('aarav') }} style={{ border: 'none', borderRadius: '999px', padding: '4px 12px', background: avatarGender === 'aarav' ? '#D6B779' : 'transparent', color: avatarGender === 'aarav' ? '#112D2B' : '#EAE6DD', fontWeight: 700, cursor: 'pointer' }}>Aarav (He)</button>
                  </div>
                  <button type="button" onClick={() => { if (avatarVoiceOn) stopAvatarSpeech(); setAvatarVoiceOn((v) => !v) }} style={{ border: '1px solid rgba(214,183,121,0.4)', borderRadius: '999px', padding: '4px 10px', background: 'rgba(255,255,255,0.1)', color: '#F7F5F0', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>{avatarVoiceOn ? '🔊 On' : '🔇 Off'}</button>
                </div>
                <div style={{ width: '124px', height: '124px', borderRadius: '50%', border: isSpeaking ? '3px solid #D6B779' : '2px solid rgba(214, 183, 121, 0.55)', background: '#225855', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {avatarGender === 'ananya' ? (
                    <svg viewBox="0 0 120 120" width="116" height="116">
                      <circle cx="60" cy="60" r="58" fill="#461626" />
                      {/* Full dark hair top + sides */}
                      <path d="M25 56 C25 16, 95 16, 95 56 C95 76, 91 93, 83 98 L37 98 C29 93, 25 76, 25 56 Z" fill="#181214" />
                      {/* Neck */}
                      <rect x="52" y="72" width="16" height="18" rx="6" fill="#E8BE9A" />
                      {/* Cream inner collar + Burgundy V-neck top */}
                      <path d="M22 114 C28 88, 92 88, 98 114 Z" fill="#F5F1E6" />
                      <path d="M22 114 C28 88, 43 88, 47 89 L60 107 L73 89 C77 88, 92 88, 98 114 Z" fill="#6E263D" />
                      {/* Face */}
                      <ellipse cx="60" cy="55" rx="19.5" ry="22" fill="#F2C7A5" />
                      {/* Thick side-parted hair covering top forehead completely */}
                      <path d="M36 46 C36 18, 84 18, 84 46 C77 35, 64 33, 52 36 C43 38, 39 42, 36 46 Z" fill="#181214" />
                      {/* Eyebrows */}
                      <path d="M45 44 Q50 41 55 44" stroke="#1E181A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                      <path d="M65 44 Q70 41 75 44" stroke="#1E181A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                      {/* Eyes with white sparkle */}
                      <circle cx="50" cy="51" r="2.7" fill="#1E181A" />
                      <circle cx="49" cy="50" r="0.9" fill="#FFFFFF" />
                      <circle cx="70" cy="51" r="2.7" fill="#1E181A" />
                      <circle cx="69" cy="50" r="0.9" fill="#FFFFFF" />
                      {/* Light gold glasses */}
                      <rect x="41" y="46" width="17" height="11" rx="4" fill="none" stroke="#E5D09B" strokeWidth="1.7" />
                      <rect x="62" y="46" width="17" height="11" rx="4" fill="none" stroke="#E5D09B" strokeWidth="1.7" />
                      <line x1="58" y1="51" x2="62" y2="51" stroke="#E5D09B" strokeWidth="1.7" />
                      {/* Nose & soft blush */}
                      <path d="M60 52 L60 59 L57 59" stroke="#C5916B" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <ellipse cx="45" cy="60" rx="4" ry="2.2" fill="#E39A94" opacity="0.7" />
                      <ellipse cx="75" cy="60" rx="4" ry="2.2" fill="#E39A94" opacity="0.7" />
                      {/* Animated Lip-Sync Mouth */}
                      <path
                        d={
                          isSpeaking && mouthOpen
                            ? 'M53 65 Q60 75 67 65 Q60 61 53 65 Z'
                            : isSpeaking
                            ? 'M54 66 Q60 69 66 66 Q60 64 54 66 Z'
                            : 'M53 66 Q60 72 67 66'
                        }
                        stroke="#8C3546"
                        strokeWidth="2.1"
                        fill={isSpeaking ? '#7A1F2B' : 'none'}
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 120 120" width="116" height="116">
                      <circle cx="60" cy="60" r="58" fill="#1E4E4B" />
                      {/* Neck */}
                      <rect x="52" y="72" width="16" height="18" rx="6" fill="#D9A882" />
                      {/* Gold collar shirt */}
                      <path d="M22 114 C28 88, 92 88, 98 114 Z" fill="#D6B779" />
                      <path d="M47 89 L60 104 L73 89 Z" fill="#174A48" />
                      {/* Face */}
                      <ellipse cx="60" cy="55" rx="20" ry="23" fill="#EFC29C" />
                      {/* Thick styled dark hair covering full top crown */}
                      <path d="M38 48 C37 22, 83 22, 82 48 C79 36, 65 34, 52 37 C44 39, 40 43, 38 48 Z" fill="#1B1B1E" />
                      {/* Eyebrows */}
                      <path d="M45 45 Q50 42 55 45" stroke="#1B1B1E" strokeWidth="2" fill="none" strokeLinecap="round" />
                      <path d="M65 45 Q70 42 75 45" stroke="#1B1B1E" strokeWidth="2" fill="none" strokeLinecap="round" />
                      {/* Eyes */}
                      <circle cx="51" cy="52" r="2.5" fill="#1E2422" />
                      <circle cx="69" cy="52" r="2.5" fill="#1E2422" />
                      {/* Nose & Animated Lip-Sync Mouth */}
                      <path d="M60 53 L60 59 L58 59" stroke="#C58E68" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      <path
                        d={
                          isSpeaking && mouthOpen
                            ? 'M53 64 Q60 74 67 64 Q60 60 53 64 Z'
                            : isSpeaking
                            ? 'M54 65 Q60 68 66 65 Q60 63 54 65 Z'
                            : 'M53 65 Q60 70 67 65'
                        }
                        stroke="#7A3535"
                        strokeWidth="2.1"
                        fill={isSpeaking ? '#5C221E' : 'none'}
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </div>
                <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#FFFFFF' }}>{mentorDisplayName} · Your Pathway Mentor</h2>
                <div style={{ width: '100%', background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(214, 183, 121, 0.25)', borderRadius: '14px', padding: '14px 16px', maxHeight: '150px', overflowY: 'auto' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', color: '#D6B779', marginBottom: '5px' }}>LIVE CAPTIONS</div>
                  <div style={{ fontSize: '14px', lineHeight: '1.55', color: '#F7F5F0', whiteSpace: 'pre-wrap' }}><FormatMessage text={avatarCaptionText} /></div>
                </div>
              </div>
            )}

            {/* BUSINESS TOOL 4: SCENARIO SIMULATOR (ROLEPLAY) */}
            {isBusiness && activeTool === 'roleplay' ? (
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
              /* BUSINESS TOOL 5: BREAK-EVEN & PROFIT MARGIN CALCULATOR */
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
              /* STUDENT TOOL 1: EXAM & POMODORO STUDY PLANNER */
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
              /* STUDENT TOOL 2: CAREER & SKILL-GAP ANALYZER */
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
            ) : isStudent && activeTool === 'aptitude' ? (
              <div style={{ maxWidth: '640px', width: '100%', margin: '8px auto', background: '#FFFFFF', borderRadius: '22px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)', boxShadow: '0 10px 30px rgba(17, 45, 43, 0.07)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' }}>
                    {aptitudeResult ? 'APTITUDE & IQ REPORT' : `QUESTION ${aptitudeStep + 1} OF ${APTITUDE_QUESTIONS.length}`}
                  </span>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: '#FAF8F3', border: '1px solid rgba(23,74,72,0.2)', borderRadius: '999px', padding: '5px 12px', fontSize: '12px', color: '#174A48', fontWeight: 600, cursor: 'pointer' }}>
                    Back to Chat
                  </button>
                </div>

                {!aptitudeResult ? (
                  (() => {
                    const currentQ = APTITUDE_QUESTIONS[aptitudeStep]
                    const selectedOpt = aptitudeAnswers[currentQ.id]
                    const isLast = aptitudeStep === APTITUDE_QUESTIONS.length - 1
                    const progressPct = Math.round(((aptitudeStep + 1) / APTITUDE_QUESTIONS.length) * 100)

                    return (
                      <>
                        <div>
                          <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#142624' }}>Aptitude & Cognitive IQ Test</h3>
                          <p style={{ fontSize: '12.5px', color: '#5F6966', margin: '4px 0 10px' }}>Domain: <strong>{currentQ.domain}</strong></p>
                          <div style={{ height: '6px', background: '#E8EFEA', borderRadius: '999px', overflow: 'hidden' }}>
                            <div style={{ width: `${progressPct}%`, height: '100%', background: '#174A48', transition: 'width 0.25s ease' }} />
                          </div>
                        </div>

                        <div style={{ background: '#FAF8F3', borderRadius: '16px', padding: '18px', border: '1px solid rgba(23, 74, 72, 0.1)' }}>
                          <div style={{ fontSize: '15px', fontWeight: 600, color: '#142624', marginBottom: '14px', lineHeight: 1.5 }}>
                            {aptitudeStep + 1}. {currentQ.question}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                            {currentQ.options.map((opt, optIdx) => {
                              const isSelected = selectedOpt === optIdx
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => setAptitudeAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    textAlign: 'left',
                                    padding: '11px 14px',
                                    borderRadius: '12px',
                                    border: isSelected ? '1.5px solid #174A48' : '1px solid rgba(23, 74, 72, 0.16)',
                                    background: isSelected ? '#174A48' : '#FFFFFF',
                                    color: isSelected ? '#FFFFFF' : '#1E2422',
                                    fontSize: '13.5px',
                                    fontWeight: isSelected ? 600 : 400,
                                    cursor: 'pointer'
                                  }}
                                >
                                  <span style={{
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: '50%',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    background: isSelected ? '#D6B779' : '#FAF8F3',
                                    color: '#142624',
                                    flexShrink: 0
                                  }}>
                                    {isSelected ? '✓' : String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                          <button
                            type="button"
                            disabled={aptitudeStep === 0}
                            onClick={() => setAptitudeStep((s) => Math.max(0, s - 1))}
                            style={{
                              padding: '12px 18px',
                              borderRadius: '12px',
                              border: '1px solid rgba(23,74,72,0.25)',
                              background: '#FAF8F3',
                              color: aptitudeStep === 0 ? '#9DB3B1' : '#174A48',
                              fontSize: '13px',
                              fontWeight: 600,
                              cursor: aptitudeStep === 0 ? 'not-allowed' : 'pointer'
                            }}
                          >
                            ← Previous
                          </button>

                          <button
                            type="button"
                            disabled={selectedOpt === undefined}
                            onClick={() => {
                              if (isLast) {
                                calculateAptitudeReport()
                              } else {
                                setAptitudeStep((s) => s + 1)
                              }
                            }}
                            style={{
                              flex: 1,
                              padding: '13px',
                              borderRadius: '12px',
                              border: 'none',
                              background: selectedOpt === undefined ? '#9DB3B1' : '#174A48',
                              color: '#FFFFFF',
                              fontSize: '14px',
                              fontWeight: 700,
                              cursor: selectedOpt === undefined ? 'not-allowed' : 'pointer'
                            }}
                          >
                            {isLast ? 'Finish & View My IQ Result →' : 'Next Question →'}
                          </button>
                        </div>
                      </>
                    )
                  })()
                ) : (
                  <>
                    <div style={{ background: 'linear-gradient(135deg, #112D2B 0%, #174A48 100%)', borderRadius: '18px', padding: '22px', color: '#FAF8F3' }}>
                      <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#D6B779', fontWeight: 700 }}>
                        Your Estimated IQ Level
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', margin: '6px 0' }}>
                        <span style={{ fontFamily: 'Georgia, serif', fontSize: '40px', fontWeight: 700, color: '#FFFFFF' }}>
                          {aptitudeResult.estimatedIQ}
                        </span>
                        <span style={{ fontSize: '13px', color: '#D6B779', fontWeight: 600 }}>
                          ({aptitudeResult.totalCorrect}/{aptitudeResult.totalQuestions} Correct)
                        </span>
                      </div>
                      <div style={{ fontSize: '13.5px', color: '#E8EFEA' }}>{aptitudeResult.iqBand}</div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {aptitudeResult.domainBreakdown.map((item) => (
                        <div key={item.name} style={{ background: '#FAF8F3', borderRadius: '14px', padding: '14px', border: '1px solid rgba(23, 74, 72, 0.12)' }}>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#142624' }}>{item.name}</div>
                          <div style={{ fontSize: '18px', fontWeight: 700, color: '#174A48', margin: '4px 0' }}>{item.score}</div>
                          <div style={{ fontSize: '11.5px', color: '#5F6966', fontWeight: 600 }}>{item.rating}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ background: '#F3EFE6', borderRadius: '12px', padding: '12px 14px', fontSize: '13px', color: '#142624' }}>
                      <strong>Top Cognitive Strength:</strong> {aptitudeResult.topSkill}
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => { setAptitudeAnswers({}); setAptitudeStep(0); setAptitudeResult(null) }}
                        style={{ padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(23,74,72,0.25)', background: '#FAF8F3', color: '#174A48', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Retake Test
                      </button>
                      <button
                        type="button"
                        disabled={chatLoading}
                        onClick={handleSendAptitudeToCounsellor}
                        style={{ flex: 1, padding: '13px', borderRadius: '12px', border: 'none', background: '#174A48', color: '#FFFFFF', fontSize: '13.5px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {chatLoading ? 'Generating Career Plan...' : 'Get Personalized Career Counselling →'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : isGrowth && activeTool === 'habits' ? (
              <form onSubmit={handleGenerateRoutine} style={{ maxWidth: '640px', width: '100%', margin: '8px auto', background: '#FFFFFF', borderRadius: '22px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)', boxShadow: '0 10px 30px rgba(17, 45, 43, 0.07)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' }}>INTERACTIVE SELF-DEVELOPMENT TOOL</span>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: '#FAF8F3', border: '1px solid rgba(23,74,72,0.2)', borderRadius: '999px', padding: '5px 12px', fontSize: '12px', color: '#174A48', fontWeight: 600, cursor: 'pointer' }}>Back to Chat</button>
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#142624' }}>Daily Habit & Routine Builder</h3>
                  <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>Time-Blocked Daily Schedule & Consistency Tracker</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '6px' }}>Wake-Up Time</label>
                    <select value={habitWakeTime} onChange={(e) => setHabitWakeTime(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.22)', background: '#FAF8F3', fontSize: '13px' }}>
                      {['05:30 AM', '06:00 AM', '06:30 AM', '07:00 AM', '07:30 AM', '08:00 AM', '09:00 AM'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '6px' }}>Target Sleep Time</label>
                    <select value={habitSleepTime} onChange={(e) => setHabitSleepTime(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.22)', background: '#FAF8F3', fontSize: '13px' }}>
                      {['10:00 PM', '10:30 PM', '11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM'].map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '8px' }}>Select Focus Habits (Pick 1 or more)</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['Study Consistency', 'Fitness & Energy', 'Less Screen Time', 'Daily Journaling', 'Mindful Breaks'].map((habit) => {
                      const active = selectedHabits.includes(habit)
                      return (
                        <button key={habit} type="button" onClick={() => toggleFocusHabit(habit)} style={{ padding: '7px 14px', borderRadius: '999px', border: active ? '1px solid #174A48' : '1px solid rgba(23,74,72,0.2)', background: active ? '#174A48' : '#FAF8F3', color: active ? '#FFFFFF' : '#1E2422', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                          {active ? `✓ ${habit}` : habit}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                    <span>Dedicated Focus Hours / Day</span>
                    <span style={{ color: '#174A48' }}>{focusHours} Hours</span>
                  </div>
                  <input type="range" min="1" max="10" value={focusHours} onChange={(e) => setFocusHours(Number(e.target.value))} style={{ width: '100%', accentColor: '#174A48' }} />
                </div>
                <input type="text" value={habitChallenge} onChange={(e) => setHabitChallenge(e.target.value)} placeholder="Optional: e.g., Subah uthne mein alas aata hai ya phone distraction zyada hai..." style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.2)', background: '#FAF8F3', fontSize: '13px', boxSizing: 'border-box' }} />
                <button type="submit" disabled={chatLoading} style={{ width: '100%', padding: '13px', borderRadius: '12px', border: 'none', background: '#174A48', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>
                  {chatLoading ? 'Generating Routine...' : 'Generate My Routine & Add to Roadmap →'}
                </button>
              </form>
            ) : isGrowth && activeTool === 'reframe' ? (
              <form onSubmit={handleMindsetReframeSubmit} style={{ maxWidth: '640px', width: '100%', margin: '8px auto', background: '#FFFFFF', borderRadius: '22px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)', boxShadow: '0 10px 30px rgba(17, 45, 43, 0.07)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' }}>INTERACTIVE SELF-DEVELOPMENT TOOL</span>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: '#FAF8F3', border: '1px solid rgba(23,74,72,0.2)', borderRadius: '999px', padding: '5px 12px', fontSize: '12px', color: '#174A48', fontWeight: 600, cursor: 'pointer' }}>Back to Chat</button>
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#142624' }}>Mindset & Overthinking Reframer</h3>
                  <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>CBT Thought Reframing, Stress Check & Grounding Plan</p>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                    <span>Current Stress / Overthinking Level</span>
                    <span style={{ color: '#174A48' }}>{stressLevel} / 10</span>
                  </div>
                  <input type="range" min="1" max="10" value={stressLevel} onChange={(e) => setStressLevel(Number(e.target.value))} style={{ width: '100%', accentColor: '#174A48' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '6px' }}>What thought is bothering you right now?</label>
                  <textarea rows={3} value={reframeThought} onChange={(e) => setReframeThought(e.target.value)} placeholder="e.g., Mujhe lag raha hai ki main exams ya future goals mein peeche reh jaungi..." style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.2)', background: '#FAF8F3', fontSize: '13px', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '8px' }}>Is this thought a proven fact or a fear/assumption?</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {['Assumption / What-if worry', 'Past regret / Emotional hurt', 'Confirmed fact I need to solve'].map((opt) => (
                      <button key={opt} type="button" onClick={() => setThoughtType(opt)} style={{ padding: '7px 14px', borderRadius: '999px', border: thoughtType === opt ? '1px solid #174A48' : '1px solid rgba(23,74,72,0.2)', background: thoughtType === opt ? '#174A48' : '#FAF8F3', color: thoughtType === opt ? '#FFFFFF' : '#1E2422', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={chatLoading || !reframeThought.trim()} style={{ width: '100%', padding: '13px', borderRadius: '12px', border: 'none', background: '#174A48', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>
                  {chatLoading ? 'Reframing Thought...' : 'Reframe Thought & Calm My Mind →'}
                </button>
              </form>
            ) : isGrowth && activeTool === 'confidence' ? (
              <form onSubmit={handleBuildConfidencePlan} style={{ maxWidth: '640px', width: '100%', margin: '8px auto', background: '#FFFFFF', borderRadius: '22px', padding: '24px', border: '1px solid rgba(23, 74, 72, 0.14)', boxShadow: '0 10px 30px rgba(17, 45, 43, 0.07)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ background: '#E8F4F2', color: '#174A48', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '999px' }}>INTERACTIVE SELF-DEVELOPMENT TOOL</span>
                  <button type="button" onClick={() => setActiveTool('chat')} style={{ background: '#FAF8F3', border: '1px solid rgba(23,74,72,0.2)', borderRadius: '999px', padding: '5px 12px', fontSize: '12px', color: '#174A48', fontWeight: 600, cursor: 'pointer' }}>Back to Chat</button>
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '21px', margin: 0, color: '#142624' }}>Confidence & Goal Milestone Planner</h3>
                  <p style={{ fontSize: '13px', color: '#5F6966', margin: '4px 0 0' }}>Step-by-Step Confidence Challenges & Weekly Milestones</p>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '6px' }}>What skill or confidence goal do you want to master?</label>
                  <input type="text" value={confidenceGoal} onChange={(e) => setConfidenceGoal(e.target.value)} placeholder="e.g., Stage/presentation confidence, interview speaking, or overcoming self-doubt..." style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.2)', background: '#FAF8F3', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '8px' }}>Target Timeline</label>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['7 Days', '14 Days', '30 Days'].map((t) => (
                        <button key={t} type="button" onClick={() => setConfidenceTimeline(t)} style={{ padding: '7px 12px', borderRadius: '10px', border: confidenceTimeline === t ? '1px solid #174A48' : '1px solid rgba(23,74,72,0.2)', background: confidenceTimeline === t ? '#174A48' : '#FAF8F3', color: confidenceTimeline === t ? '#FFFFFF' : '#1E2422', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>{t}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E2422', marginBottom: '8px' }}>Current Confidence (1–5)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button key={num} type="button" onClick={() => setConfidenceRating(num)} style={{ width: '34px', height: '34px', borderRadius: '10px', border: confidenceRating === num ? '1px solid #174A48' : '1px solid rgba(23,74,72,0.2)', background: confidenceRating === num ? '#174A48' : '#FAF8F3', color: confidenceRating === num ? '#FFFFFF' : '#1E2422', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>{num}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={chatLoading || !confidenceGoal.trim()} style={{ width: '100%', padding: '13px', borderRadius: '12px', border: 'none', background: '#174A48', color: '#FFFFFF', fontSize: '14px', fontWeight: 700, cursor: 'pointer' }}>
                  {chatLoading ? 'Building Action Plan...' : 'Build My Confidence Action Plan →'}
                </button>
              </form>
            ) : isBusiness && activeTool === 'stock' ? (
              /* BUSINESS TOOL 3: STOCK & INVENTORY MANAGER */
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
              /* BUSINESS TOOL 1: STRATEGY BUILDER */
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
              /* BUSINESS TOOL 2: MARKET & COMPETITOR ANALYZER */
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
              /* GUIDED INTAKE & MOOD CHECK-IN + CROSS-SESSION MEMORY CARD */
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
            <div style={{ padding: '12px 24px 20px' }}>
              <form
                onSubmit={handleSendChat}
                style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '8px', background: '#FAF8F3', border: '1px solid rgba(30, 36, 34, 0.14)', borderRadius: '16px', padding: '8px 10px 8px 16px', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)' }}
              >
                <input ref={fileInputRef} type="file" accept=".pdf,.txt,.md,.csv,.json,.doc,.docx,image/*" onChange={handleFileAttach} style={{ display: 'none' }} />
                <button type="button" onClick={() => fileInputRef.current?.click()} title="Upload file" style={{ width: '36px', height: '36px', borderRadius: '10px', border: '1px solid rgba(23,74,72,0.2)', background: '#FFFFFF', color: '#174A48', fontSize: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>📎</button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={isListening ? 'Listening... speak now' : 'Share your thought or answer the follow-up...'}
                  style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '15px', color: '#1E2422', outline: 'none' }}
                />
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Speak your message"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', border: '1px solid rgba(23, 74, 72, 0.2)', background: isListening ? '#FADBD8' : '#FFFFFF', color: isListening ? '#922B21' : '#174A48', fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {isListening ? '●' : '🎤'}
                </button>
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  aria-label="Send message"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none', background: chatInput.trim() ? '#174A48' : '#B7C2BF', color: '#FFFFFF', fontSize: '16px', fontWeight: 700, cursor: chatInput.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  ↑
                </button>
              </form>
            </div>
          )}
        </div>

        {/* 3. RIGHT LIVE STEP-BY-STEP ROADMAP PANEL */}
        {activeTool === 'chat' && (
          <aside style={{ width: '330px', minWidth: '290px', background: '#FAF8F3', borderLeft: '1px solid rgba(30, 36, 34, 0.1)', display: 'flex', flexDirection: 'column', padding: '20px 18px', overflowY: 'auto' }}>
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
              <span style={{ color: '#D6B779', fontSize: '14px', fontWeight: 500, padding: '8px 12px', display: 'inline-block' }}>{user.email}</span>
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
                <small>Sample week · preview</small>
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
                  {BADGES.map(([b, on]) => <button key={b} className={on ? 'on' : ''} onClick={() => say(on ? 'Sample badge: ' + b : 'Sample badge, not earned yet')}>{on ? '★' : '☆'} {b}</button>)}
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
                  <figcaption><b>{n}</b><span>{r} · sample</span></figcaption>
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
              {SOCIAL.map(([s, n]) => <button key={s} aria-label={n} onClick={() => say('Demo only: ' + n + ' page is not connected')}>{s}</button>)}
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
            {subbed ? <p className="ok">Thank you! This is a demo, so nothing was saved.</p> : (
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