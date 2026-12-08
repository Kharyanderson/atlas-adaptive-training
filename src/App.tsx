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

const workouts: Record<string, string[]> = {
  'Chest & Triceps': ['Incline dumbbell press', 'Flat machine press', 'Cable fly', 'Triceps pushdown', 'Overhead extension'],
  'Legs & Calves': ['Trap bar deadlift', 'Leg press', 'Leg curl', 'Standing calf raise', 'Seated calf raise'],
  'Back & Shoulders': ['Lat pulldown', 'Seated cable row', 'Shoulder press', 'Lateral raise', 'Rear delt fly'],
  'Arms & Conditioning': ['Incline dumbbell press', 'Dips', 'Dumbbell curl', 'Hammer curl', 'Close-grip press'],
}

const exerciseLibrary = [
  { name: 'Barbell back squat', group: 'Legs', equipment: 'Barbell', pattern: 'Squat' },
  { name: 'Incline dumbbell press', group: 'Chest', equipment: 'Dumbbells', pattern: 'Push' },
  { name: 'Lat pulldown', group: 'Back', equipment: 'Cable', pattern: 'Pull' },
  { name: 'Romanian deadlift', group: 'Hamstrings', equipment: 'Barbell', pattern: 'Hinge' },
  { name: 'Seated cable row', group: 'Back', equipment: 'Cable', pattern: 'Pull' },
  { name: 'Lateral raise', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Isolation' },
  { name: 'Triceps pushdown', group: 'Triceps', equipment: 'Cable', pattern: 'Isolation' },
  { name: 'Walking lunge', group: 'Legs', equipment: 'Dumbbells', pattern: 'Lunge' },
]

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
  const storedProfile = readLocal('atlas-profile', { name: 'New Member', goal: 'Muscle development', experience: 'Beginner', days: 4 })
  const [profile, setProfile] = useState(storedProfile.name === 'Alex Morgan'
    ? { name: 'New Member', goal: 'Muscle development', experience: 'Beginner', days: 4 }
    : storedProfile)
  const [sessions, setSessions] = useState<SavedSession[]>(readLocal('atlas-sessions', []))
  const storedRecovery = readLocal('atlas-recovery', { sleep: 0, readiness: 0, fatigue: 0, soreness: 0, stress: 0 })
  const [recovery, setRecovery] = useState(
    storedRecovery.sleep === 8 && storedRecovery.readiness === 8 && storedRecovery.fatigue === 3
      ? { sleep: 0, readiness: 0, fatigue: 0, soreness: 0, stress: 0 }
      : storedRecovery,
  )
  const [query, setQuery] = useState('')
  const [activeWorkout, setActiveWorkout] = useState('Chest & Triceps')
  const [workout, setWorkout] = useState<WorkoutExercise[]>(() =>
    workouts['Chest & Triceps'].map((name) => ({ name, sets: Array.from({ length: 3 }, () => ({ weight: '', reps: '' })) })),
  )

  useEffect(() => {
    localStorage.setItem('atlas-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('atlas-sessions', JSON.stringify(sessions))
  }, [sessions])

  useEffect(() => {
    localStorage.setItem('atlas-recovery', JSON.stringify(recovery))
  }, [recovery])

  const selectWorkout = (name: string) => {
    setActiveWorkout(name)
    setWorkout(workouts[name].map((exercise) => ({ name: exercise, sets: Array.from({ length: 3 }, () => ({ weight: '', reps: '' })) })))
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
      name: activeWorkout,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      duration: 58,
      exercises: workout,
    }, ...current])
  }

  const coachBrief = useMemo(() => `PROJECT ATLAS COACHING BRIEF
Profile: ${profile.experience} lifter
Primary goal: ${profile.goal}
Training frequency: ${profile.days} sessions per week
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
    const sessionDate = new Date(session.date + ' ' + new Date().getFullYear())
    return !Number.isNaN(sessionDate.getTime()) && Date.now() - sessionDate.getTime() <= 7 * 24 * 60 * 60 * 1000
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
            <p className="eyebrow">Tuesday, 8 December</p>
            <h1>{section === 'Dashboard' ? `Good morning, ${profile.name.split(' ')[0]}` : section}</h1>
          </div>
          <button className="avatar" onClick={() => setSection('Profile')}>{profile.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</button>
        </header>

        {section === 'Dashboard' && (
          <div className="dashboard">
            <section className="hero-card">
              <div className="hero-copy">
                <span className="status-dot">{recovery.readiness > 0 ? 'CHECK-IN COMPLETE' : 'AWAITING CHECK-IN'}</span>
                <h2>Chest &amp; Triceps</h2>
                <p>Upper body · 5 exercises · 58 min</p>
                <button className="primary" onClick={() => { selectWorkout('Chest & Triceps'); setSection('Training') }}>
                  <Play size={17} fill="currentColor" /> Start session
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
                <div className="panel-heading"><div><span className="section-kicker">THIS WEEK</span><h3>Sessions</h3></div><strong>{recentSessions} / {profile.days}</strong></div>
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
          <div className="content-grid">
            <aside className="session-menu">
              <h3>Weekly programme</h3>
              {Object.keys(workouts).map((name, index) => (
                <button key={name} className={activeWorkout === name ? 'session-day active' : 'session-day'} onClick={() => selectWorkout(name)}>
                  <span>DAY {index + 1}</span><strong>{name}</strong>
                </button>
              ))}
            </aside>
            <section className="workout">
              <div className="workout-header">
                <div><span className="section-kicker">{activeWorkout.toUpperCase()}</span><h2>Working session</h2></div>
                <button className="secondary" onClick={saveSession}>Finish session</button>
              </div>
              {workout.map((exercise, exerciseIndex) => (
                <article className="exercise-row" key={exercise.name}>
                  <div className="exercise-name">
                    <div className="exercise-icon"><Dumbbell size={18} /></div>
                    <div><h3>{exercise.name}</h3><p>Target · 8–12 reps</p></div>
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
            </section>
          </div>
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
              <label>Primary goal<select value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })}><option>Muscle development</option><option>Strength development</option><option>Fat reduction</option><option>General fitness</option></select></label>
              <label>Experience<select value={profile.experience} onChange={(event) => setProfile({ ...profile, experience: event.target.value })}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
              <label>Sessions per week<input type="number" min="1" max="7" value={profile.days} onChange={(event) => setProfile({ ...profile, days: Number(event.target.value) })} /></label>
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
