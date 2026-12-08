import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  Activity, Apple, ChevronRight, Dumbbell, Flame, LayoutDashboard,
  Moon, Play, Plus, Search, Sparkles, TrendingUp, UserRound,
} from 'lucide-react'
import './App.css'

type Section = 'Dashboard' | 'Training' | 'Exercises' | 'Progress' | 'Nutrition' | 'Recovery' | 'Coach' | 'Profile'

type WorkoutSet = { weight: string; reps: string }
type WorkoutExercise = { name: string; sets: WorkoutSet[] }
type SavedSession = { id: number; name: string; date: string; duration: number; exercises: WorkoutExercise[] }
type TrainingProfile = {
  name: string
  goal: string
  goalTarget: string
  experience: string
  days: number
  duration: number
  equipment: string
  limitations: string
  setupComplete: boolean
}
type TrainingDay = { name: string; exercises: string[] }

const exerciseLibrary = [
  { name: 'Barbell back squat', group: 'Legs', equipment: 'Barbell', pattern: 'Squat' },
  { name: 'Incline dumbbell press', group: 'Chest', equipment: 'Dumbbells', pattern: 'Push' },
  { name: 'Lat pulldown', group: 'Back', equipment: 'Cable', pattern: 'Pull' },
  { name: 'Romanian deadlift', group: 'Hamstrings', equipment: 'Barbell', pattern: 'Hinge' },
  { name: 'Seated cable row', group: 'Back', equipment: 'Cable', pattern: 'Pull' },
  { name: 'Lateral raise', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Isolation' },
  { name: 'Triceps pushdown', group: 'Triceps', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Walking lunge', group: 'Legs', equipment: 'Dumbbells', pattern: 'Lunge' },
  { name: 'Push-up', group: 'Chest', equipment: 'Bodyweight', pattern: 'Push' },
  { name: 'Glute bridge', group: 'Glutes', equipment: 'Bodyweight', pattern: 'Hinge' },
  { name: 'Reverse lunge', group: 'Legs', equipment: 'Bodyweight', pattern: 'Lunge' },
  { name: 'Bird dog', group: 'Core', equipment: 'Bodyweight', pattern: 'Core' },
]

const initialProfile: TrainingProfile = {
  name: 'New Member',
  goal: '',
  goalTarget: '',
  experience: '',
  days: 0,
  duration: 0,
  equipment: '',
  limitations: '',
  setupComplete: false,
}
const appLoadDate = new Date()

function buildTrainingPlan(profile: TrainingProfile): TrainingDay[] {
  const dayNames = profile.days <= 3
    ? Array.from({ length: profile.days }, (_, index) => `Full body ${index + 1}`)
    : profile.days === 4
      ? ['Upper body A', 'Lower body A', 'Upper body B', 'Lower body B']
      : Array.from({ length: profile.days }, (_, index) => ['Push', 'Pull', 'Legs', 'Upper body', 'Lower body', 'Full body', 'Full body'][index])

  const equipment = profile.equipment === 'Full gym'
    ? ['Barbell', 'Dumbbells', 'Cable', 'Bodyweight']
    : profile.equipment === 'Dumbbells and bands'
      ? ['Dumbbells', 'Bodyweight']
      : ['Bodyweight']
  const available = exerciseLibrary.filter((exercise) => equipment.includes(exercise.equipment))

  return dayNames.map((dayName, dayIndex) => {
    let targetGroups: string[]
    if (dayName.toLowerCase().includes('upper') || dayName === 'Push' || dayName === 'Pull') {
      targetGroups = ['Chest', 'Back', 'Shoulders', 'Triceps']
    } else if (dayName.toLowerCase().includes('lower') || dayName === 'Legs') {
      targetGroups = ['Legs', 'Hamstrings', 'Glutes', 'Core']
    } else {
      targetGroups = ['Legs', 'Chest', 'Back', 'Glutes', 'Core']
    }

    const candidates = available.filter((exercise) => targetGroups.includes(exercise.group))
    const start = candidates.length ? dayIndex % candidates.length : 0
    const rotated = [...candidates.slice(start), ...candidates.slice(0, start)]
    const maxExercises = profile.duration <= 30 ? 3 : profile.duration <= 45 ? 4 : 5
    const selected = rotated.slice(0, maxExercises)

    return { name: dayName, exercises: selected.map((exercise) => exercise.name) }
  })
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
    return firstDay?.exercises.map((name) => ({
      name,
      sets: Array.from({ length: initialUserProfile.experience === 'Beginner' ? 2 : initialUserProfile.goal === 'Strength' ? 4 : 3 }, () => ({ weight: '', reps: '' })),
    })) ?? []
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
    setWorkout(selected.exercises.map((name) => ({
      name,
      sets: Array.from({ length: profile.experience === 'Beginner' ? 2 : profile.goal === 'Strength' ? 4 : 3 }, () => ({ weight: '', reps: '' })),
    })))
  }

  const completeTrainingSetup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setProfile((current) => ({ ...current, setupComplete: true }))
    setActiveWorkoutIndex(0)
    const firstDay = buildTrainingPlan(profile)[0]
    setWorkout(firstDay.exercises.map((name) => ({
      name,
      sets: Array.from({ length: profile.experience === 'Beginner' ? 2 : profile.goal === 'Strength' ? 4 : 3 }, () => ({ weight: '', reps: '' })),
    })))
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
    setSessions((current) => [{
      id: Date.now(),
      name: activeWorkout?.name ?? 'Training session',
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      duration: 58,
      exercises: workout,
    }, ...current])
  }

  const coachBrief = useMemo(() => `PROJECT ATLAS COACHING BRIEF
Profile: ${profile.experience} lifter
Primary goal: ${profile.goal}
Specific target: ${profile.goalTarget || 'Not specified'}
Training frequency: ${profile.days} sessions per week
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

  const recentSessions = sessions.filter((session) => {
    const sessionDate = new Date(session.date + ' ' + today.getFullYear())
    return !Number.isNaN(sessionDate.getTime()) && today.getTime() - sessionDate.getTime() <= 7 * 24 * 60 * 60 * 1000
  }).length

  const weeklyVolume = sessions
    .flatMap((session) => session.exercises)
    .flatMap((exercise) => exercise.sets)
    .reduce((total, set) => total + (Number(set.weight) || 0) * (Number(set.reps) || 0), 0)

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
                    <div key={`${day}-${index}`}><span>{day}</span><i className={index < recentSessions ? 'done' : ''}>{index < recentSessions ? '✓' : ''}</i></div>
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
                      <option>Fat reduction</option><option>General fitness</option><option>Athletic performance</option>
                    </select>
                  </label>
                  <label>What would you like to achieve? (optional)
                    <input value={profile.goalTarget} onChange={(event) => setProfile({ ...profile, goalTarget: event.target.value })} placeholder="e.g. build strength in my main lifts" />
                  </label>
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
                </div>
                <label className="limitation-field">Any injuries, health conditions, movement limitations, or exercises you need to avoid? (optional)
                  <textarea value={profile.limitations} onChange={(event) => setProfile({ ...profile, limitations: event.target.value })} placeholder="Share only what you’re comfortable sharing. Leave blank if none." />
                </label>
                <p className="safety-note">Atlas is not a medical service. If you have an injury or health concern, get appropriate professional advice before exercising. Any routine is a starting suggestion for you to review.</p>
                <button className="primary" type="submit">Create my starting programme</button>
              </form>
            </section>
          ) : (
            <div className="content-grid">
              <aside className="session-menu">
                <h3>Your weekly programme</h3>
                {trainingPlan.map((day, index) => (
                  <button key={`${day.name}-${index}`} className={activeWorkoutIndex === index ? 'session-day active' : 'session-day'} onClick={() => selectWorkout(index)}>
                    <span>DAY {index + 1}</span><strong>{day.name}</strong>
                  </button>
                ))}
                <button className="text-button" onClick={() => setProfile((current) => ({ ...current, setupComplete: false }))}>Edit training setup</button>
              </aside>
              <section className="workout">
                <div className="workout-header">
                  <div><span className="section-kicker">{activeWorkout?.name.toUpperCase()}</span><h2>Working session</h2></div>
                  <button className="secondary" onClick={saveSession} disabled={!workout.length}>Finish session</button>
                </div>
                {workout.map((exercise, exerciseIndex) => (
                  <article className="exercise-row" key={exercise.name}>
                    <div className="exercise-name">
                      <div className="exercise-icon"><Dumbbell size={18} /></div>
                      <div><h3>{exercise.name}</h3><p>Target · {profile.goal === 'Strength' ? '4–6' : profile.goal === 'Muscle development' ? '8–12' : '8–15'} reps · review before training</p></div>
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
