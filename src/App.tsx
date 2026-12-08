import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  Activity, Apple, ChevronRight, Dumbbell, Flame, LayoutDashboard,
  Moon, Play, Plus, Search, Sparkles, TrendingUp, UserRound,
} from 'lucide-react'
import './App.css'

type Section = 'Dashboard' | 'Training' | 'Exercises' | 'Progress' | 'Nutrition' | 'Recovery' | 'Coach' | 'Profile'

type WorkoutSet = { weight: string; reps: string }
type WorkoutExercise = { name: string; sets: WorkoutSet[]; targetReps: string; priority: boolean }
type SavedSession = { id: number; name: string; date: string; completedAt?: string; duration: number; exercises: WorkoutExercise[] }
type TrainingProfile = {
  name: string
  goal: string
  secondaryGoals: string[]
  goalTarget: string
  splitPreference: string
  focusAreas: string[]
  experience: string
  days: number
  duration: number
  equipment: string
  limitations: string
  setupComplete: boolean
}
type TrainingDay = { name: string; focus: string; exercises: string[] }
type SplitDay = { name: string; groups: string[] }

const exerciseLibrary = [
  { name: 'Barbell back squat', group: 'Quads', equipment: 'Barbell', pattern: 'Compound' },
  { name: 'Leg press', group: 'Quads', equipment: 'Machine', pattern: 'Compound' },
  { name: 'Walking lunge', group: 'Quads', equipment: 'Dumbbells', pattern: 'Compound' },
  { name: 'Reverse lunge', group: 'Quads', equipment: 'Bodyweight', pattern: 'Compound' },
  { name: 'Romanian deadlift', group: 'Hamstrings', equipment: 'Barbell', pattern: 'Compound' },
  { name: 'Seated leg curl', group: 'Hamstrings', equipment: 'Machine', pattern: 'Isolation' },
  { name: 'Glute bridge', group: 'Glutes', equipment: 'Bodyweight', pattern: 'Compound' },
  { name: 'Hip thrust', group: 'Glutes', equipment: 'Barbell', pattern: 'Compound' },
  { name: 'Standing calf raise', group: 'Calves', equipment: 'Machine', pattern: 'Isolation' },
  { name: 'Incline dumbbell press', group: 'Chest', equipment: 'Dumbbells', pattern: 'Compound' },
  { name: 'Machine chest press', group: 'Chest', equipment: 'Machine', pattern: 'Compound' },
  { name: 'Push-up', group: 'Chest', equipment: 'Bodyweight', pattern: 'Compound' },
  { name: 'Cable fly', group: 'Chest', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Lat pulldown', group: 'Back', equipment: 'Cable', pattern: 'Compound' },
  { name: 'Seated cable row', group: 'Back', equipment: 'Cable', pattern: 'Compound' },
  { name: 'One-arm dumbbell row', group: 'Back', equipment: 'Dumbbells', pattern: 'Compound' },
  { name: 'Dumbbell shoulder press', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Compound' },
  { name: 'Lateral raise', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Isolation' },
  { name: 'Face pull', group: 'Shoulders', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Triceps pushdown', group: 'Triceps', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Overhead triceps extension', group: 'Triceps', equipment: 'Dumbbells', pattern: 'Isolation' },
  { name: 'Dumbbell curl', group: 'Biceps', equipment: 'Dumbbells', pattern: 'Isolation' },
  { name: 'Cable curl', group: 'Biceps', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Bird dog', group: 'Core', equipment: 'Bodyweight', pattern: 'Core' },
  { name: 'Plank', group: 'Core', equipment: 'Bodyweight', pattern: 'Core' },
  { name: 'Marching intervals', group: 'Conditioning', equipment: 'Bodyweight', pattern: 'Conditioning' },
  { name: 'World’s greatest stretch', group: 'Mobility', equipment: 'Bodyweight', pattern: 'Mobility' },
  { name: 'Skater step', group: 'Athletic performance', equipment: 'Bodyweight', pattern: 'Athletic' },
]

const initialProfile: TrainingProfile = {
  name: 'New Member',
  goal: '',
  secondaryGoals: [],
  goalTarget: '',
  splitPreference: '',
  focusAreas: [],
  experience: '',
  days: 0,
  duration: 0,
  equipment: '',
  limitations: '',
  setupComplete: false,
}
const appLoadDate = new Date()

function buildTrainingPlan(profile: TrainingProfile): TrainingDay[] {
  const fullBodyGroups = ['Quads', 'Hamstrings', 'Chest', 'Back', 'Shoulders', 'Glutes', 'Core']
  const upperGroups = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps']
  const lowerGroups = ['Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core']
  const pushGroups = ['Chest', 'Shoulders', 'Triceps']
  const pullGroups = ['Back', 'Biceps', 'Shoulders']
  const bodyPartDays: SplitDay[] = [
    { name: 'Chest & back', groups: ['Chest', 'Back'] },
    { name: 'Lower body', groups: lowerGroups },
    { name: 'Shoulders & arms', groups: ['Shoulders', 'Biceps', 'Triceps'] },
    { name: 'Upper body', groups: upperGroups },
    { name: 'Lower body & core', groups: lowerGroups },
    { name: 'Arms & focus', groups: ['Biceps', 'Triceps', ...profile.focusAreas] },
  ]

  let split = profile.splitPreference
  if (!split || split === 'Let Atlas choose') {
    split = profile.days <= 3 ? 'Full body' : profile.days <= 5 ? 'Upper / lower' : 'Push / pull / legs'
  }

  let splitDays: SplitDay[]
  if (split === 'Full body' || (split !== 'Full body' && profile.days <= 2)) {
    splitDays = Array.from({ length: profile.days }, (_, index) => ({
      name: profile.days <= 2 && split !== 'Full body' ? `Full body (adapted) ${index + 1}` : `Full body ${index + 1}`,
      groups: fullBodyGroups,
    }))
  } else if (split === 'Upper / lower') {
    splitDays = Array.from({ length: profile.days }, (_, index) => ({
      name: index % 2 === 0 ? `Upper body ${index < 2 ? 'A' : 'B'}` : `Lower body ${index < 2 ? 'A' : 'B'}`,
      groups: index % 2 === 0 ? upperGroups : lowerGroups,
    }))
  } else if (split === 'Push / pull / legs') {
    splitDays = Array.from({ length: profile.days }, (_, index) => {
      const phase = ['Push', 'Pull', 'Legs'][index % 3]
      return {
        name: phase,
        groups: phase === 'Push' ? pushGroups : phase === 'Pull' ? pullGroups : lowerGroups,
      }
    })
  } else {
    splitDays = Array.from({ length: profile.days }, (_, index) => bodyPartDays[index % bodyPartDays.length])
  }

  const equipment = profile.equipment === 'Full gym'
    ? ['Barbell', 'Dumbbells', 'Cable', 'Machine', 'Bodyweight']
    : profile.equipment === 'Dumbbells and bands'
      ? ['Dumbbells', 'Bodyweight']
      : ['Bodyweight']
  const available = exerciseLibrary.filter((exercise) => equipment.includes(exercise.equipment))
  const maxExercises = profile.duration <= 30 ? 3 : profile.duration <= 45 ? 4 : profile.duration <= 60 ? 5 : 6

  return splitDays.map((day) => {
    const groups = [...new Set([...profile.focusAreas, ...day.groups].filter((group) => day.groups.includes(group)))]
    const candidates = available.filter((exercise) => groups.includes(exercise.group))
    const selected: typeof exerciseLibrary = []
    const counts = new Map<string, number>()

    for (const group of groups) {
      const candidate = candidates.find((exercise) => exercise.group === group && !selected.includes(exercise))
      if (candidate) {
        selected.push(candidate)
        counts.set(group, 1)
      }
      if (selected.length >= maxExercises) break
    }

    while (selected.length < maxExercises) {
      const candidate = candidates.find((exercise) => !selected.includes(exercise) && (counts.get(exercise.group) ?? 0) < 2)
      if (!candidate) break
      selected.push(candidate)
      counts.set(candidate.group, (counts.get(candidate.group) ?? 0) + 1)
    }

    const additionalGoalExercises = [...new Set([
      ...(profile.goal === 'General fitness' || profile.goal === 'Fat reduction' || profile.goal === 'Body recomposition'
        || profile.secondaryGoals.includes('Fitness & conditioning') || profile.secondaryGoals.includes('Body composition')
        ? ['Conditioning'] : []),
      ...(profile.goal === 'Mobility & movement' || profile.secondaryGoals.includes('Mobility') ? ['Mobility'] : []),
      ...(profile.goal === 'Athletic performance' || profile.secondaryGoals.includes('Athletic performance') ? ['Athletic performance'] : []),
    ])]
    if (additionalGoalExercises.length) {
      const goalGroup = additionalGoalExercises[splitDays.indexOf(day) % additionalGoalExercises.length]
      const goalExercise = available.find((exercise) => exercise.group === goalGroup)
      if (goalExercise) {
        if (selected.length >= maxExercises && selected.length > 2) selected.pop()
        selected.push(goalExercise)
      }
    }

    const emphasized = profile.focusAreas.filter((area) => day.groups.includes(area))
    return {
      name: day.name,
      focus: emphasized.length ? `Priority: ${emphasized.join(', ')}` : day.groups.slice(0, 3).join(' · '),
      exercises: selected.map((exercise) => exercise.name),
    }
  })
}

function createWorkoutExercises(day: TrainingDay, profile: TrainingProfile): WorkoutExercise[] {
  const strengthFocused = profile.goal === 'Strength' || profile.secondaryGoals.includes('Strength')
  const baseSets = profile.experience === 'Beginner' ? 2 : 3
  return day.exercises.map((name) => {
    const exercise = exerciseLibrary.find((item) => item.name === name)
    const priority = Boolean(exercise && profile.focusAreas.includes(exercise.group))
    const compound = exercise?.pattern === 'Compound'
    return {
      name,
      priority,
      targetReps: strengthFocused && compound ? '4–6' : compound ? '6–10' : '10–15',
      sets: Array.from({ length: Math.min(4, baseSets + (priority && baseSets < 4 ? 1 : 0)) }, () => ({ weight: '', reps: '' })),
    }
  })
}

function loggedSessionDate(session: SavedSession, year: number): Date | null {
  const completedAt = session.completedAt ? new Date(session.completedAt) : null
  if (completedAt && !Number.isNaN(completedAt.getTime())) return completedAt
  if (typeof session.id === 'number' && Number.isFinite(session.id) && session.id > 0) return new Date(session.id)
  const fallback = new Date(`${session.date} ${year}`)
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

const navItems: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Training', icon: Dumbbell },
  { name: 'Exercises', icon: Search },
  { name: 'Progress', icon: TrendingUp },
  { name: 'Nutrition', icon: Apple },
  { name: 'Recovery', icon: Activity },
  { name: 'Coach', icon: Sparkles },
  { name: 'Profile', icon: UserRound },
]

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [section, setSection] = useState<Section>('Dashboard')
  const [dark, setDark] = useState(true)
  const storedProfile = readLocal<TrainingProfile>('atlas-profile', initialProfile)
  const initialUserProfile: TrainingProfile = {
    ...initialProfile,
    ...storedProfile,
    name: storedProfile.name === 'Alex Morgan' ? 'New Member' : storedProfile.name,
    setupComplete: storedProfile.setupComplete ?? false,
  }
  const [profile, setProfile] = useState<TrainingProfile>(initialUserProfile)
  const [sessions, setSessions] = useState<SavedSession[]>(readLocal('atlas-sessions', []))
  const storedRecovery = readLocal('atlas-recovery', { sleep: 0, readiness: 0, fatigue: 0, soreness: 0, stress: 0 })
  const [recovery, setRecovery] = useState(
    storedRecovery.sleep === 8 && storedRecovery.readiness === 8 && storedRecovery.fatigue === 3
      ? { sleep: 0, readiness: 0, fatigue: 0, soreness: 0, stress: 0 }
      : storedRecovery,
  )
  const [query, setQuery] = useState('')
  const [activeWorkoutIndex, setActiveWorkoutIndex] = useState(0)
  const [workout, setWorkout] = useState<WorkoutExercise[]>(() => {
    if (!initialUserProfile.setupComplete) return []
    const firstDay = buildTrainingPlan(initialUserProfile)[0]
    return firstDay ? createWorkoutExercises(firstDay, initialUserProfile) : []
  })
  const trainingPlan = useMemo(() => profile.setupComplete ? buildTrainingPlan(profile) : [], [profile])
  const activeWorkout = trainingPlan[activeWorkoutIndex]
  const today = appLoadDate

  useEffect(() => {
    localStorage.setItem('atlas-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('atlas-sessions', JSON.stringify(sessions))
  }, [sessions])

  useEffect(() => {
    localStorage.setItem('atlas-recovery', JSON.stringify(recovery))
  }, [recovery])

  const selectWorkout = (index: number) => {
    const selected = trainingPlan[index]
    if (!selected) return
    setActiveWorkoutIndex(index)
    setWorkout(createWorkoutExercises(selected, profile))
  }

  const completeTrainingSetup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfile((current) => ({ ...current, setupComplete: true }))
    setActiveWorkoutIndex(0)
    const firstDay = buildTrainingPlan(profile)[0]
    setWorkout(firstDay ? createWorkoutExercises(firstDay, profile) : [])
  }

  const updateSet = (exerciseIndex: number, setIndex: number, field: keyof WorkoutSet, value: string) => {
    setWorkout((current) => current.map((exercise, i) => i === exerciseIndex
      ? { ...exercise, sets: exercise.sets.map((set, j) => j === setIndex ? { ...set, [field]: value } : set) }
      : exercise))
  }

  const addSet = (exerciseIndex: number) => {
    setWorkout((current) => current.map((exercise, i) => i === exerciseIndex
      ? { ...exercise, sets: [...exercise.sets, { weight: '', reps: '' }] }
      : exercise))
  }

  const saveSession = () => {
    if (!workout.some((exercise) => exercise.sets.some((set) => Number(set.reps) > 0))) return
    const completedAt = new Date().toISOString()
    setSessions((current) => [{
      id: Date.parse(completedAt),
      name: activeWorkout?.name ?? 'Training session',
      date: new Date(completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      completedAt,
      duration: 58,
      exercises: workout,
    }, ...current])
  }

  const coachBrief = useMemo(() => `PROJECT ATLAS COACHING BRIEF
Profile: ${profile.experience} lifter
Primary goal: ${profile.goal}
Additional priorities: ${profile.secondaryGoals.join(', ') || 'None selected'}
Specific target: ${profile.goalTarget || 'Not specified'}
Training frequency: ${profile.days} sessions per week
Split preference: ${profile.splitPreference}
Priority areas: ${profile.focusAreas.join(', ') || 'None selected'}
Available equipment: ${profile.equipment}
Training limitations or conditions disclosed: ${profile.limitations || 'None disclosed'}
Recent sessions: ${sessions.length}
Readiness: ${recovery.readiness}/10
Sleep: ${recovery.sleep} hours
Fatigue: ${recovery.fatigue}/10
Soreness: ${recovery.soreness}/10

Please assess my recent progress, identify likely bottlenecks, and propose only small, evidence-based adjustments. Major programme changes should be clearly identified as requiring approval.`, [profile, sessions.length, recovery])

  const copyBrief = async () => {
    await navigator.clipboard.writeText(coachBrief)
  }

  const filteredExercises = exerciseLibrary.filter((exercise) =>
    `${exercise.name} ${exercise.group} ${exercise.equipment}`.toLowerCase().includes(query.toLowerCase()),
  )

  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7))
  const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7)
  const weeklySessions = sessions.filter((session) => {
    const date = loggedSessionDate(session, today.getFullYear())
    const hasLoggedReps = session.exercises.some((exercise) => exercise.sets.some((set) => Number(set.reps) > 0))
    return date !== null && date >= weekStart && date < weekEnd && hasLoggedReps
  })
  const recentSessions = weeklySessions.length
  const loggedDays = new Set(weeklySessions.map((session) => (loggedSessionDate(session, today.getFullYear())!.getDay() + 6) % 7))

  const weeklyVolume = weeklySessions
    .flatMap((session) => session.exercises)
    .flatMap((exercise) => exercise.sets)
    .reduce((total, set) => {
      const weight = Number(set.weight)
      const reps = Number(set.reps)
      return weight > 0 && reps > 0 ? total + weight * reps : total
    }, 0)

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <aside className="sidebar">
        <button className="brand" onClick={() => setSection('Dashboard')} aria-label="Atlas dashboard">
          <span className="brand-mark">A</span>
          <span>ATLAS</span>
        </button>
        <nav>
          {navItems.map((item) => (
            <button className={section === item.name ? 'nav-item active' : 'nav-item'} key={item.name} onClick={() => setSection(item.name)}>
              <item.icon size={19} strokeWidth={1.8} />
              <span>{item.name}</span>
            </button>
          ))}
        </nav>
        <button className="theme-button" onClick={() => setDark((value) => !value)}>
          <Moon size={18} />
          <span>{dark ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">{today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <h1>{section === 'Dashboard' ? `Good morning, ${profile.name.split(' ')[0]}` : section}</h1>
          </div>
          <button className="avatar" onClick={() => setSection('Profile')}>{profile.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</button>
        </header>

        {section === 'Dashboard' && (
          <div className="dashboard">
            <section className="hero-card">
              <div className="hero-copy">
                <span className="status-dot">{profile.setupComplete ? 'YOUR PROGRAMME' : 'PERSONALISE YOUR TRAINING'}</span>
                <h2>{activeWorkout?.name ?? 'Start with your goals'}</h2>
                <p>{activeWorkout
                  ? `${activeWorkout.exercises.length} exercises · ${profile.duration} min · ${profile.days} sessions per week`
                  : 'Tell Atlas about your goals, schedule, equipment and limitations first.'}</p>
                <button className="primary" onClick={() => { setSection('Training'); if (profile.setupComplete) selectWorkout(activeWorkoutIndex) }}>
                  {profile.setupComplete ? <Play size={17} fill="currentColor" /> : <Plus size={17} />}
                  {profile.setupComplete ? 'Start session' : 'Set up my programme'}
                </button>
              </div>
              <div className="hero-score">
                <span>Readiness</span>
                <strong>{recovery.readiness}<small>/10</small></strong>
                <div className="ring" style={{ '--score': `${recovery.readiness * 10}%` } as CSSProperties} />
              </div>
            </section>

            <section className="metrics">
              <Metric label="Progress score" value={sessions.length ? '0' : '0'} suffix="/100" detail="Complete check-ins to begin" icon={<TrendingUp size={18} />} />
              <Metric label="Training streak" value="0" suffix=" weeks" detail="Personal best: 0" icon={<Flame size={18} />} />
              <Metric label="Weekly volume" value={weeklyVolume >= 1000 ? (weeklyVolume / 1000).toFixed(1) : String(weeklyVolume)} suffix={weeklyVolume >= 1000 ? 'k kg' : ' kg'} detail="No previous week" icon={<Dumbbell size={18} />} />
            </section>

            <section className="dashboard-grid">
              <article className="panel coach-card">
                <div className="panel-heading">
                  <div><span className="section-kicker">ATLAS COACH</span><h3>Training insight</h3></div>
                  <Sparkles size={20} />
                </div>
                <p>{sessions.length || recovery.readiness
                  ? 'Your coach insights will appear after you log a workout or complete a recovery check-in.'
                  : 'Complete your recovery check-in and log a workout to receive personalised insights.'}</p>
                <button className="text-button" onClick={() => setSection('Coach')}>Open coaching <ChevronRight size={16} /></button>
              </article>

              <article className="panel">
                <div className="panel-heading"><div><span className="section-kicker">THIS WEEK</span><h3>Sessions</h3></div><strong>{recentSessions} / {profile.setupComplete ? profile.days : '—'}</strong></div>
                <div className="week-row">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                    <div key={`${day}-${index}`}><span>{day}</span><i className={loggedDays.has(index) ? 'done' : ''}>{loggedDays.has(index) ? '✓' : ''}</i></div>
                  ))}
                </div>
              </article>

              <article className="panel nutrition-card">
                <div className="panel-heading"><div><span className="section-kicker">NUTRITION</span><h3>Today</h3></div><span>0 / 0 kcal</span></div>
                <div className="macro-row">
                  <Macro label="Protein" value="0g" percent={0} />
                  <Macro label="Carbs" value="0g" percent={0} />
                  <Macro label="Fat" value="0g" percent={0} />
                </div>
              </article>
            </section>
          </div>
        )}

        {section === 'Training' && (
          !profile.setupComplete ? (
            <section className="panel setup-panel">
              <span className="section-kicker">YOUR STARTING POINT</span>
              <h2>Build a programme around you</h2>
              <p className="muted">Answer a few basics before Atlas suggests a routine. Nothing is set in advance; you can update these choices later.</p>
              <form className="setup-form" onSubmit={completeTrainingSetup}>
                <div className="form-grid">
                  <label>What is your primary goal?
                    <select required value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })}>
                      <option value="">Choose a goal</option>
                      <option>Muscle development</option><option>Strength</option><option>Body recomposition</option>
                      <option>Fat reduction</option><option>General fitness</option><option>Mobility &amp; movement</option><option>Athletic performance</option>
                    </select>
                  </label>
                  <label>What would you like to achieve? (optional)
                    <input value={profile.goalTarget} onChange={(event) => setProfile({ ...profile, goalTarget: event.target.value })} placeholder="e.g. build strength in my main lifts" />
                  </label>
                  <fieldset className="choice-group">
                    <legend>What else matters to you? Select any that apply</legend>
                    <div className="choice-grid">
                      {['Muscle development', 'Strength', 'Body composition', 'Fitness & conditioning', 'Mobility', 'Athletic performance'].map((goal) => (
                        <label className="choice" key={goal}>
                          <input
                            type="checkbox"
                            checked={profile.secondaryGoals.includes(goal)}
                            onChange={(event) => setProfile({
                              ...profile,
                              secondaryGoals: event.target.checked
                                ? [...profile.secondaryGoals, goal]
                                : profile.secondaryGoals.filter((item) => item !== goal),
                            })}
                          />
                          <span>{goal}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label>Training experience
                    <select required value={profile.experience} onChange={(event) => setProfile({ ...profile, experience: event.target.value })}>
                      <option value="">Choose experience</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                    </select>
                  </label>
                  <label>Days available each week
                    <select required value={profile.days || ''} onChange={(event) => setProfile({ ...profile, days: Number(event.target.value) })}>
                      <option value="">Choose days</option>{[1, 2, 3, 4, 5, 6, 7].map((days) => <option key={days} value={days}>{days} {days === 1 ? 'day' : 'days'}</option>)}
                    </select>
                  </label>
                  <label>Time available per session
                    <select required value={profile.duration || ''} onChange={(event) => setProfile({ ...profile, duration: Number(event.target.value) })}>
                      <option value="">Choose a duration</option><option value="30">About 30 minutes</option><option value="45">About 45 minutes</option><option value="60">About 60 minutes</option><option value="90">90 minutes or more</option>
                    </select>
                  </label>
                  <label>Equipment available
                    <select required value={profile.equipment} onChange={(event) => setProfile({ ...profile, equipment: event.target.value })}>
                      <option value="">Choose equipment</option><option>Full gym</option><option>Dumbbells and bands</option><option>Bodyweight only</option>
                    </select>
                  </label>
                  <label>How would you like sessions organised?
                    <select required value={profile.splitPreference} onChange={(event) => setProfile({ ...profile, splitPreference: event.target.value })}>
                      <option value="">Choose a split</option><option>Let Atlas choose</option><option>Full body</option>
                      <option>Upper / lower</option><option>Push / pull / legs</option><option>Body-part split</option>
                    </select>
                  </label>
                </div>
                <fieldset className="choice-group">
                  <legend>Which areas would you like to prioritise? Select any that apply</legend>
                  <p className="choice-help">Atlas will give selected areas more attention in compatible sessions.</p>
                  <div className="choice-grid focus-grid">
                    {['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'].map((area) => (
                      <label className="choice" key={area}>
                        <input
                          type="checkbox"
                          checked={profile.focusAreas.includes(area)}
                          onChange={(event) => setProfile({
                            ...profile,
                            focusAreas: event.target.checked
                              ? [...profile.focusAreas, area]
                              : profile.focusAreas.filter((item) => item !== area),
                          })}
                        />
                        <span>{area}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="limitation-field">Any injuries, health conditions, movement limitations, or exercises you need to avoid? (optional)
                  <textarea value={profile.limitations} onChange={(event) => setProfile({ ...profile, limitations: event.target.value })} placeholder="Share only what you’re comfortable sharing. Leave blank if none." />
                </label>
                <p className="safety-note">Atlas considers your selected split, goals, equipment, schedule and focus areas when arranging exercises and emphasis. Health conditions are recorded for your review; Atlas does not diagnose or prescribe around them. If you have an injury or health concern, get professional advice before exercising.</p>
                <button className="primary" type="submit">Build and review my programme</button>
              </form>
            </section>
          ) : (
            <div className="content-grid">
              <aside className="session-menu">
                <h3>Your weekly programme</h3>
                <p className="program-summary">
                  {profile.days <= 2 && profile.splitPreference !== 'Full body'
                    ? `Full body adapted to ${profile.days} available days`
                    : profile.splitPreference === 'Let Atlas choose' || !profile.splitPreference
                      ? `Suggested split for ${profile.days} available days`
                    : `${profile.splitPreference} · ${profile.days} days`}
                  {profile.focusAreas.length > 0 ? ` · Focus: ${profile.focusAreas.join(', ')}` : ''}
                </p>
                {trainingPlan.map((day, index) => (
                  <button key={`${day.name}-${index}`} className={activeWorkoutIndex === index ? 'session-day active' : 'session-day'} onClick={() => selectWorkout(index)}>
                    <span>DAY {index + 1}</span><strong>{day.name}</strong><small>{day.focus}</small>
                  </button>
                ))}
                <button className="text-button" onClick={() => setProfile((current) => ({ ...current, setupComplete: false }))}>Edit training setup</button>
              </aside>
              <section className="workout">
                <div className="workout-header">
                  <div><span className="section-kicker">{activeWorkout?.focus.toUpperCase()}</span><h2>{activeWorkout?.name ?? 'Working session'}</h2></div>
                  <button className="secondary" onClick={saveSession} disabled={!workout.some((exercise) => exercise.sets.some((set) => Number(set.reps) > 0))}>Finish session</button>
                </div>
                {workout.map((exercise, exerciseIndex) => (
                  <article className="exercise-row" key={exercise.name}>
                    <div className="exercise-name">
                      <div className="exercise-icon"><Dumbbell size={18} /></div>
                      <div><h3>{exercise.name}</h3><p>Target · {exercise.targetReps} reps{exercise.priority ? ' · priority area' : ''} · review before training</p></div>
                    </div>
                    <div className="sets">
                      {exercise.sets.map((set, setIndex) => (
                        <div className="set-row" key={setIndex}>
                          <span>{setIndex + 1}</span>
                          <label><small>KG</small><input inputMode="decimal" value={set.weight} onChange={(event) => updateSet(exerciseIndex, setIndex, 'weight', event.target.value)} placeholder="—" /></label>
                          <label><small>REPS</small><input inputMode="numeric" value={set.reps} onChange={(event) => updateSet(exerciseIndex, setIndex, 'reps', event.target.value)} placeholder="—" /></label>
                        </div>
                      ))}
                      <button className="add-set" onClick={() => addSet(exerciseIndex)}><Plus size={14} /> Add set</button>
                    </div>
                  </article>
                ))}
                {profile.limitations && <p className="safety-note">You noted a limitation during setup. Review each movement and adjust or skip anything that does not feel appropriate.</p>}
              </section>
            </div>
          )
        )}

        {section === 'Exercises' && (
          <section className="panel exercise-library">
            <div className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search exercises, muscles or equipment" /></div>
            <div className="exercise-grid">
              {filteredExercises.map((exercise) => (
                <article className="exercise-card" key={exercise.name}>
                  <div className="exercise-icon"><Dumbbell size={20} /></div>
                  <div><h3>{exercise.name}</h3><p>{exercise.group} · {exercise.equipment}</p></div>
                  <ChevronRight size={18} />
                </article>
              ))}
            </div>
          </section>
        )}

        {section === 'Progress' && (
          <section>
            <div className="metrics">
              <Metric label="Sessions" value={String(sessions.length)} suffix=" logged" detail="This month" icon={<Dumbbell size={18} />} />
              <Metric label="Estimated 1RM" value="0" suffix=" kg" detail="No assessment yet" icon={<TrendingUp size={18} />} />
              <Metric label="Consistency" value="0" suffix="%" detail="No sessions logged" icon={<Activity size={18} />} />
            </div>
            <article className="panel chart-panel">
              <div className="panel-heading"><div><span className="section-kicker">STRENGTH</span><h3>Estimated 1RM</h3></div><strong>0%</strong></div>
              {sessions.length === 0 && <p className="muted">No strength data yet</p>}
            </article>
          </section>
        )}

        {section === 'Nutrition' && (
          <section className="content-grid nutrition-layout">
            <article className="panel calorie-panel">
              <span className="section-kicker">DAILY ENERGY</span>
              <h2>0 <small>kcal eaten</small></h2>
              <div className="calorie-track"><div /></div>
              <p>No nutrition target set</p>
              <button className="primary"><Plus size={16} /> Log food</button>
            </article>
            <article className="panel">
              <div className="panel-heading"><div><span className="section-kicker">MACRO TARGETS</span><h3>Today</h3></div></div>
              <Macro label="Protein" value="0 / 0g" percent={0} />
              <Macro label="Carbohydrates" value="0 / 0g" percent={0} />
              <Macro label="Fat" value="0 / 0g" percent={0} />
            </article>
          </section>
        )}

        {section === 'Recovery' && (
          <section className="recovery-layout">
            <article className="panel">
              <div className="panel-heading"><div><span className="section-kicker">DAILY CHECK-IN</span><h3>How are you feeling?</h3></div></div>
              {([
                ['sleep', 'Sleep', 'hours'],
                ['readiness', 'Readiness', '/10'],
                ['fatigue', 'Fatigue', '/10'],
                ['soreness', 'Muscle soreness', '/10'],
                ['stress', 'Stress', '/10'],
              ] as const).map(([key, label, unit]) => (
                <div className="slider-row" key={key}>
                  <label>{label}<strong>{recovery[key]} {unit}</strong></label>
                  <input type="range" min={0} max={10} value={recovery[key]} onChange={(event) => setRecovery((value) => ({ ...value, [key]: Number(event.target.value) }))} />
                </div>
              ))}
              <button className="primary" onClick={() => setSection('Dashboard')}>Save check-in</button>
            </article>
            <article className="panel recovery-summary">
              <span className="section-kicker">RECOVERY STATUS</span>
              <h2>{recovery.readiness === 0 ? 'Awaiting check-in' : recovery.readiness >= 7 ? 'Ready to train' : 'Reduce intensity'}</h2>
              <p>{recovery.readiness === 0 ? 'Complete today’s check-in to calculate a recovery status.' : 'Based on sleep, soreness, stress and recent training load.'}</p>
              <div className="readiness-scale"><div style={{ width: `${recovery.readiness * 10}%` }} /></div>
            </article>
          </section>
        )}

        {section === 'Coach' && (
          <section className="coach-layout">
            <article className="panel">
              <span className="section-kicker">MANUAL AI HAND-OFF</span>
              <h2>Your coaching brief</h2>
              <p className="muted">Atlas prepares the summary. It does not send information automatically.</p>
              <pre className="brief">{coachBrief}</pre>
              <button className="primary" onClick={copyBrief}>Copy brief</button>
            </article>
            <article className="panel">
              <span className="section-kicker">IMPORT RESPONSE</span>
              <h3>Paste your coaching response</h3>
              <textarea placeholder="Paste the structured assessment or recommendation from your AI here..." />
              <button className="secondary">Validate response</button>
            </article>
          </section>
        )}

        {section === 'Profile' && (
          <section className="panel profile-panel">
            <div className="profile-header"><div className="avatar large">{profile.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</div><div><h2>{profile.name}</h2><p>Atlas member</p></div></div>
            <div className="form-grid">
              <label>Display name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
              <label>Primary goal<select value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })}><option value="">Not set</option><option>Muscle development</option><option>Strength</option><option>Body recomposition</option><option>Fat reduction</option><option>General fitness</option><option>Athletic performance</option></select></label>
              <label>Experience<select value={profile.experience} onChange={(event) => setProfile({ ...profile, experience: event.target.value })}><option value="">Not set</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
              <label>Sessions per week<input type="number" min="1" max="7" value={profile.days || ''} onChange={(event) => setProfile({ ...profile, days: Number(event.target.value) })} /></label>
              <label>Session duration (minutes)<input type="number" min="15" max="180" value={profile.duration || ''} onChange={(event) => setProfile({ ...profile, duration: Number(event.target.value) })} /></label>
              <label>Available equipment<select value={profile.equipment} onChange={(event) => setProfile({ ...profile, equipment: event.target.value })}><option value="">Not set</option><option>Full gym</option><option>Dumbbells and bands</option><option>Bodyweight only</option></select></label>
              <label>Specific target<input value={profile.goalTarget} onChange={(event) => setProfile({ ...profile, goalTarget: event.target.value })} /></label>
              <label className="limitation-field">Limitations, health conditions, or exercises to avoid<textarea value={profile.limitations} onChange={(event) => setProfile({ ...profile, limitations: event.target.value })} /></label>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

function Metric({ label, value, suffix, detail, icon }: { label: string; value: string; suffix: string; detail: string; icon: React.ReactNode }) {
  return (
    <article className="metric-card">
      <div className="metric-label"><span>{icon}</span>{label}</div>
      <strong>{value}<small>{suffix}</small></strong>
      <p>{detail}</p>
    </article>
  )
}

function Macro({ label, value, percent }: { label: string; value: string; percent: number }) {
  return (
    <div className="macro">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="progress-track"><div style={{ width: `${percent}%` }} /></div>
    </div>
  )
}

export default App
