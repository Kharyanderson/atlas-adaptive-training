import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  Activity, Apple, ChevronRight, Dumbbell, Flame, LayoutDashboard,
  Moon, Play, Plus, Search, Sparkles, TrendingUp, UserRound, X,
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
  { name: 'Barbell back squat', group: 'Quads', equipment: 'Barbell', pattern: 'Compound', description: 'With a bar resting across your upper back, bend your hips and knees to lower into a comfortable squat, then stand up steadily.' },
  { name: 'Leg press', group: 'Quads', equipment: 'Machine', pattern: 'Compound', description: 'Sit with your back supported, lower the footplate by bending your knees, then press it away without locking your knees.' },
  { name: 'Walking lunge', group: 'Quads', equipment: 'Dumbbells', pattern: 'Compound', description: 'Step forward into a lunge, lower both knees comfortably, then push through the front foot and bring the back leg forward.' },
  { name: 'Reverse lunge', group: 'Quads', equipment: 'Bodyweight', pattern: 'Compound', description: 'Step one foot back, bend both knees into a controlled lunge, then push through the front foot to return to standing.' },
  { name: 'Romanian deadlift', group: 'Hamstrings', equipment: 'Barbell', pattern: 'Compound', description: 'Hold the bar close to your legs with soft knees. Hinge your hips back, then stand by bringing your hips forward.' },
  { name: 'Seated leg curl', group: 'Hamstrings', equipment: 'Machine', pattern: 'Isolation', description: 'Sit with your hips against the seat and curl the padded lever down by bending your knees, then return it slowly.' },
  { name: 'Glute bridge', group: 'Glutes', equipment: 'Bodyweight', pattern: 'Compound', description: 'Lie on your back with knees bent and feet flat. Lift your hips by squeezing your glutes, then lower with control.' },
  { name: 'Hip thrust', group: 'Glutes', equipment: 'Barbell', pattern: 'Compound', description: 'Rest your upper back on a bench with a bar across your hips. Drive your hips up until your torso and thighs align, then lower.' },
  { name: 'Standing calf raise', group: 'Calves', equipment: 'Machine', pattern: 'Isolation', description: 'Stand with the balls of your feet on the platform. Rise onto your toes, pause briefly, then lower your heels slowly.' },
  { name: 'Incline dumbbell press', group: 'Chest', equipment: 'Dumbbells', pattern: 'Compound', description: 'Lie on an inclined bench with dumbbells beside your chest. Press them upward, then lower them under control.' },
  { name: 'Machine chest press', group: 'Chest', equipment: 'Machine', pattern: 'Compound', description: 'Sit with your back supported and handles near chest height. Push the handles forward, then let them return slowly.' },
  { name: 'Push-up', group: 'Chest', equipment: 'Bodyweight', pattern: 'Compound', description: 'Keep your body in a straight line, lower your chest toward the floor by bending your elbows, then press the floor away.' },
  { name: 'Cable fly', group: 'Chest', equipment: 'Cable', pattern: 'Isolation', description: 'Stand between the cables with a slight bend in your elbows. Bring the handles together in front of your chest, then open your arms slowly.' },
  { name: 'Lat pulldown', group: 'Back', equipment: 'Cable', pattern: 'Compound', description: 'Sit tall and pull the overhead bar toward your upper chest, then let your arms extend again without swinging.' },
  { name: 'Seated cable row', group: 'Back', equipment: 'Cable', pattern: 'Compound', description: 'Sit tall and pull the handle toward your lower ribs with elbows moving back, then extend your arms without rounding your back.' },
  { name: 'One-arm dumbbell row', group: 'Back', equipment: 'Dumbbells', pattern: 'Compound', description: 'Support one hand on a bench. Pull the dumbbell toward your hip with the other arm, then lower it steadily.' },
  { name: 'Dumbbell shoulder press', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Compound', description: 'Start with dumbbells at shoulder height. Press them overhead until your arms are nearly straight, then lower carefully.' },
  { name: 'Lateral raise', group: 'Shoulders', equipment: 'Dumbbells', pattern: 'Isolation', description: 'Hold light dumbbells at your sides with elbows soft. Raise your arms out to about shoulder height, then lower slowly.' },
  { name: 'Face pull', group: 'Shoulders', equipment: 'Cable', pattern: 'Isolation', description: 'Set a rope around face height. Pull it toward your forehead with elbows out, then extend your arms under control.' },
  { name: 'Triceps pushdown', group: 'Triceps', equipment: 'Cable', pattern: 'Isolation', description: 'Keep your elbows close to your sides and press the cable handle down until your arms straighten, then return slowly.' },
  { name: 'Overhead triceps extension', group: 'Triceps', equipment: 'Dumbbells', pattern: 'Isolation', description: 'Hold a dumbbell overhead with elbows bent. Straighten your arms, then lower the weight behind your head within a comfortable range.' },
  { name: 'Dumbbell curl', group: 'Biceps', equipment: 'Dumbbells', pattern: 'Isolation', description: 'Keep your elbows close to your sides and curl the dumbbells toward your shoulders, then lower without swinging.' },
  { name: 'Cable curl', group: 'Biceps', equipment: 'Cable', pattern: 'Isolation', description: 'Stand facing the cable with elbows close to your sides. Curl the handle toward your shoulders, then lower it slowly.' },
  { name: 'Bird dog', group: 'Core', equipment: 'Bodyweight', pattern: 'Core', description: 'Start on hands and knees. Extend one arm and the opposite leg while keeping your trunk steady, return, then switch sides.' },
  { name: 'Plank', group: 'Core', equipment: 'Bodyweight', pattern: 'Core', description: 'Support yourself on forearms and toes with your body in a straight line. Gently brace your abdomen and keep breathing.' },
  { name: 'Marching intervals', group: 'Conditioning', equipment: 'Bodyweight', pattern: 'Conditioning', description: 'March in place with an alternating rhythm, lifting each knee comfortably. Adjust the pace to suit your fitness and space.' },
  { name: 'World’s greatest stretch', group: 'Mobility', equipment: 'Bodyweight', pattern: 'Mobility', description: 'From a long lunge, place your hands inside the front foot and gently rotate your chest toward that leg; switch sides.' },
  { name: 'Skater step', group: 'Athletic performance', equipment: 'Bodyweight', pattern: 'Athletic', description: 'Step side to side, landing softly on one foot as the other leg sweeps behind you. Use your arms for balance; start without hopping.' },
]
type ExerciseLibraryItem = (typeof exerciseLibrary)[number]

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

function trainingDayKey(profile: TrainingProfile, index: number, day: TrainingDay): string {
  return `${profile.splitPreference || 'auto'}:${profile.days}:${index}:${day.name}`
}

function includeAddedExercises(
  profile: TrainingProfile,
  index: number,
  day: TrainingDay,
  additions: Record<string, string[]>,
  removals: Record<string, string[]>,
): TrainingDay {
  const key = trainingDayKey(profile, index, day)
  const removed = new Set(removals[key] ?? [])
  const exercises = day.exercises.filter((name) => !removed.has(name))
  for (const name of additions[key] ?? []) {
    if (!removed.has(name) && exerciseLibrary.some((exercise) => exercise.name === name) && !exercises.includes(name)) {
      exercises.push(name)
    }
  }
  return { ...day, exercises }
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
  const [exerciseAdditions, setExerciseAdditions] = useState<Record<string, string[]>>(
    () => readLocal('atlas-exercise-additions', {}),
  )
  const [exerciseRemovals, setExerciseRemovals] = useState<Record<string, string[]>>(
    () => readLocal('atlas-exercise-removals', {}),
  )
  const [selectedExerciseName, setSelectedExerciseName] = useState<string | null>(null)
  const [exerciseDayIndex, setExerciseDayIndex] = useState(0)
  const [addedExercise, setAddedExercise] = useState<{ name: string; dayKey: string } | null>(null)
  const [activeWorkoutIndex, setActiveWorkoutIndex] = useState(0)
  const [workout, setWorkout] = useState<WorkoutExercise[]>(() => {
    if (!initialUserProfile.setupComplete) return []
    const firstDay = buildTrainingPlan(initialUserProfile)[0]
    return firstDay
      ? createWorkoutExercises(includeAddedExercises(initialUserProfile, 0, firstDay, exerciseAdditions, exerciseRemovals), initialUserProfile)
      : []
  })
  const generatedTrainingPlan = useMemo(
    () => profile.setupComplete ? buildTrainingPlan(profile) : [],
    [profile],
  )
  const trainingPlan = useMemo(
    () => generatedTrainingPlan.map((day, index) => includeAddedExercises(profile, index, day, exerciseAdditions, exerciseRemovals)),
    [profile, generatedTrainingPlan, exerciseAdditions, exerciseRemovals],
  )
  const activeWorkout = trainingPlan[activeWorkoutIndex]
  const today = appLoadDate
  const selectedExercise = exerciseLibrary.find((exercise) => exercise.name === selectedExerciseName)
  const selectedTrainingDay = trainingPlan[exerciseDayIndex]
  const selectedTrainingDayKey = selectedTrainingDay
    ? trainingDayKey(profile, exerciseDayIndex, selectedTrainingDay)
    : ''
  const exerciseAlreadyInDay = Boolean(
    selectedExercise && selectedTrainingDay?.exercises.includes(selectedExercise.name),
  )
  const justAddedToSelectedDay = Boolean(
    selectedExercise && addedExercise?.name === selectedExercise.name && addedExercise.dayKey === selectedTrainingDayKey,
  )

  useEffect(() => {
    localStorage.setItem('atlas-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem('atlas-sessions', JSON.stringify(sessions))
  }, [sessions])

  useEffect(() => {
    localStorage.setItem('atlas-exercise-additions', JSON.stringify(exerciseAdditions))
  }, [exerciseAdditions])

  useEffect(() => {
    localStorage.setItem('atlas-exercise-removals', JSON.stringify(exerciseRemovals))
  }, [exerciseRemovals])

  useEffect(() => {
    localStorage.setItem('atlas-recovery', JSON.stringify(recovery))
  }, [recovery])

  useEffect(() => {
    if (!selectedExerciseName) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedExerciseName(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedExerciseName])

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
    setWorkout(firstDay
      ? createWorkoutExercises(includeAddedExercises(profile, 0, firstDay, exerciseAdditions, exerciseRemovals), profile)
      : [])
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

  const openExerciseDetails = (name: string) => {
    setSelectedExerciseName(name)
    setExerciseDayIndex(Math.min(activeWorkoutIndex, Math.max(0, trainingPlan.length - 1)))
    setAddedExercise(null)
  }

  const addExerciseToDay = () => {
    if (!selectedExercise || !selectedTrainingDay || !profile.setupComplete || exerciseAlreadyInDay) return
    const key = trainingDayKey(profile, exerciseDayIndex, selectedTrainingDay)
    const isGeneratedExercise = generatedTrainingPlan[exerciseDayIndex]?.exercises.includes(selectedExercise.name) ?? false
    const [newWorkoutExercise] = createWorkoutExercises(
      { ...selectedTrainingDay, exercises: [selectedExercise.name] },
      profile,
    )
    setExerciseRemovals((current) => {
      const next = { ...current }
      const remaining = (next[key] ?? []).filter((name) => name !== selectedExercise.name)
      if (remaining.length) next[key] = remaining
      else delete next[key]
      return next
    })
    if (!isGeneratedExercise) {
      setExerciseAdditions((current) => ({
        ...current,
        [key]: [...new Set([...(current[key] ?? []), selectedExercise.name])],
      }))
    }
    if (exerciseDayIndex === activeWorkoutIndex && newWorkoutExercise) {
      setWorkout((current) => current.some((exercise) => exercise.name === selectedExercise.name)
        ? current
        : [...current, newWorkoutExercise])
    }
    setAddedExercise({ name: selectedExercise.name, dayKey: key })
  }

  const removeExerciseFromDay = (name: string, dayIndex: number) => {
    const day = trainingPlan[dayIndex]
    if (!day) return
    const currentExercise = dayIndex === activeWorkoutIndex
      ? workout.find((exercise) => exercise.name === name)
      : undefined
    const hasUnfinishedSets = Boolean(currentExercise?.sets.some((set) => set.weight.trim() || set.reps.trim()))
    if (hasUnfinishedSets && !window.confirm(`Remove ${name} from this day and discard its unfinished set entries?`)) return

    const key = trainingDayKey(profile, dayIndex, day)
    const isGeneratedExercise = generatedTrainingPlan[dayIndex]?.exercises.includes(name) ?? false
    setExerciseAdditions((current) => {
      const next = { ...current }
      const remaining = (next[key] ?? []).filter((exerciseName) => exerciseName !== name)
      if (remaining.length) next[key] = remaining
      else delete next[key]
      return next
    })
    setExerciseRemovals((current) => {
      const next = { ...current }
      const removed = new Set(next[key] ?? [])
      if (isGeneratedExercise) removed.add(name)
      else removed.delete(name)
      if (removed.size) next[key] = [...removed]
      else delete next[key]
      return next
    })
    if (dayIndex === activeWorkoutIndex) {
      setWorkout((current) => current.filter((exercise) => exercise.name !== name))
    }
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
                      <div className="exercise-name-copy"><h3>{exercise.name}</h3><p>Target · {exercise.targetReps} reps{exercise.priority ? ' · priority area' : ''} · review before training</p></div>
                      <button
                        className="remove-exercise"
                        type="button"
                        aria-label={`Remove ${exercise.name} from Day ${activeWorkoutIndex + 1}`}
                        title={`Remove ${exercise.name} from this day`}
                        onClick={() => removeExerciseFromDay(exercise.name, activeWorkoutIndex)}
                      >
                        <X size={14} /><span>Remove</span>
                      </button>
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
                {workout.length === 0 && (
                  <div className="empty-day">
                    <p>This day has no exercises yet.</p>
                    <button className="text-button" onClick={() => setSection('Exercises')}>Browse exercises to add one</button>
                  </div>
                )}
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
                <button className="exercise-card" key={exercise.name} onClick={() => openExerciseDetails(exercise.name)} aria-label={`View ${exercise.name} details`}>
                  <div className="exercise-icon"><Dumbbell size={20} /></div>
                  <div><h3>{exercise.name}</h3><p>{exercise.group} · {exercise.equipment}</p></div>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
            {filteredExercises.length === 0 && <p className="muted exercise-empty">No exercises match that search.</p>}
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
      {selectedExercise && (
        <div
          className="exercise-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedExerciseName(null)
          }}
        >
          <section className="exercise-dialog" role="dialog" aria-modal="true" aria-labelledby="exercise-dialog-title">
            <div className="exercise-dialog-header">
              <div>
                <span className="section-kicker">EXERCISE GUIDE</span>
                <h2 id="exercise-dialog-title">{selectedExercise.name}</h2>
              </div>
              <button className="exercise-dialog-close" onClick={() => setSelectedExerciseName(null)} aria-label="Close exercise details">
                <X size={20} />
              </button>
            </div>
            <div className="exercise-detail-grid">
              <ExerciseIllustration exercise={selectedExercise} />
              <div className="exercise-detail-content">
                <div className="exercise-tags">
                  <span>{selectedExercise.group}</span>
                  <span>{selectedExercise.equipment}</span>
                  <span>{selectedExercise.pattern}</span>
                </div>
                <p className="exercise-description">{selectedExercise.description}</p>
                <p className="exercise-illustration-note">The original still diagrams are a visual guide; equipment and setup may vary.</p>
                {profile.setupComplete && trainingPlan.length > 0 ? (
                  <div className="exercise-add-form">
                    <label htmlFor="exercise-day">Add to a training day</label>
                    <select
                      id="exercise-day"
                      value={exerciseDayIndex}
                      onChange={(event) => setExerciseDayIndex(Number(event.target.value))}
                    >
                      {trainingPlan.map((day, index) => (
                        <option key={`${day.name}-${index}`} value={index}>Day {index + 1} · {day.name}</option>
                      ))}
                    </select>
                    {justAddedToSelectedDay && (
                      <p className="exercise-added" role="status">Added to Day {exerciseDayIndex + 1} · {selectedTrainingDay?.name}.</p>
                    )}
                    <button className="primary" onClick={addExerciseToDay} disabled={exerciseAlreadyInDay}>
                      <Plus size={16} />
                      {justAddedToSelectedDay ? 'Added to routine' : exerciseAlreadyInDay ? 'Already in routine' : 'Add exercise to day'}
                    </button>
                  </div>
                ) : (
                  <div className="exercise-add-form">
                    <p>Set up your programme before adding exercises to a training day.</p>
                    <button className="secondary" onClick={() => { setSelectedExerciseName(null); setSection('Training') }}>
                      Set up training days
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

function ExerciseIllustration({ exercise }: { exercise: ExerciseLibraryItem }) {
  const kind = exerciseIllustrationKind(exercise.name)
  return (
    <div className="exercise-illustration">
      <div className="exercise-illustration-heading">
        <span>STATIC MOVEMENT GUIDE</span>
        <strong>{exercise.group}</strong>
      </div>
      <div className="exercise-pose-sequence">
        <ExercisePose exercise={exercise.name} kind={kind} phase="start" />
        <ChevronRight className="exercise-pose-arrow" size={18} aria-hidden="true" />
        <ExercisePose exercise={exercise.name} kind={kind} phase="finish" />
      </div>
      <p>{exercise.equipment} · illustrated setup and movement positions</p>
    </div>
  )
}

type ExerciseIllustrationKind =
  | 'squat' | 'lunge' | 'hinge' | 'bridge' | 'calf' | 'leg-curl' | 'chest-press' | 'fly'
  | 'overhead-press' | 'pulldown' | 'row' | 'curl' | 'lateral-raise'
  | 'triceps' | 'push-up' | 'plank' | 'bird-dog' | 'march' | 'stretch' | 'skater'

function exerciseIllustrationKind(name: string): ExerciseIllustrationKind {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('skater')) return 'skater'
  if (lowerName.includes('marching')) return 'march'
  if (lowerName.includes('greatest stretch')) return 'stretch'
  if (lowerName.includes('bird dog')) return 'bird-dog'
  if (lowerName === 'plank') return 'plank'
  if (lowerName.includes('push-up')) return 'push-up'
  if (/glute bridge|hip thrust/.test(lowerName)) return 'bridge'
  if (lowerName.includes('lunge')) return 'lunge'
  if (/squat|leg press/.test(lowerName)) return 'squat'
  if (lowerName.includes('deadlift')) return 'hinge'
  if (lowerName.includes('leg curl')) return 'leg-curl'
  if (lowerName.includes('calf raise')) return 'calf'
  if (lowerName.includes('shoulder press') || lowerName.includes('overhead triceps')) return 'overhead-press'
  if (lowerName.includes('lat pulldown')) return 'pulldown'
  if (/row|face pull/.test(lowerName)) return 'row'
  if (lowerName.includes('fly')) return 'fly'
  if (lowerName.includes('curl')) return 'curl'
  if (lowerName.includes('lateral raise')) return 'lateral-raise'
  if (/triceps|pushdown/.test(lowerName)) return 'triceps'
  return 'chest-press'
}

function ExercisePose({
  exercise,
  kind,
  phase,
}: {
  exercise: string
  kind: ExerciseIllustrationKind
  phase: 'start' | 'finish'
}) {
  const finish = phase === 'finish'
  const isBirdDog = kind === 'bird-dog'
  const isHorizontal = kind === 'bridge' || kind === 'plank' || kind === 'push-up'
  const label = phase === 'start' ? 'Start position' : 'Movement position'

  if (isBirdDog) {
    return (
      <div className="exercise-pose-picture">
        <span>{label}</span>
        <svg viewBox="0 0 160 145" role="img" aria-label={`${exercise}: ${label.toLowerCase()}`}>
          <path className="exercise-pose-ground" d="M12 128 H148" />
          <circle className="exercise-pose-head" cx="102" cy="54" r="10" />
          <path className="exercise-pose-body" d="M91 62 L67 83 L39 82" />
          <path className="exercise-pose-limb" d={finish ? 'M68 82 L50 106 L30 106' : 'M68 82 L54 105 L43 105'} />
          <path className="exercise-pose-limb" d={finish ? 'M69 82 L77 106 L95 106' : 'M69 82 L78 105 L90 105'} />
          <path className="exercise-pose-limb" d={finish ? 'M91 63 L68 73 L47 67' : 'M91 63 L77 84 L68 104'} />
          <path className="exercise-pose-limb" d={finish ? 'M91 63 L112 49 L135 47' : 'M91 63 L111 73 L119 91'} />
        </svg>
      </div>
    )
  }

  if (isHorizontal) {
    const bridge = kind === 'bridge'
    const body = bridge
      ? finish ? 'M39 96 L79 72' : 'M39 96 L79 98'
      : 'M43 83 L111 83'
    const arms = bridge
      ? ['M51 94 L44 112 L34 112', 'M54 95 L50 112 L43 112']
      : finish && kind === 'push-up'
        ? ['M55 82 L54 108 L44 108', 'M60 82 L59 108 L49 108']
        : ['M55 82 L63 103 L74 103', 'M60 82 L70 103 L81 103']
    const legs = bridge
      ? ['M79 98 L105 83 L128 83', 'M79 98 L104 86 L127 86']
      : ['M107 83 L128 96 L145 96', 'M107 86 L127 100 L144 100']
    return (
      <div className={`exercise-pose-picture${bridge ? ' exercise-pose-picture--bridge' : ''}`}>
        <span>{label}</span>
        <svg viewBox="0 0 160 145" role="img" aria-label={`${exercise}: ${label.toLowerCase()}`}>
          <path className="exercise-pose-ground" d="M12 128 H148" />
          <circle className="exercise-pose-head" cx="27" cy="92" r="10" />
          <path className="exercise-pose-body" d={body} />
          {arms.map((path, index) => <path key={`arm-${index}`} className="exercise-pose-limb" d={path} />)}
          {legs.map((path, index) => <path key={`leg-${index}`} className="exercise-pose-limb" d={path} />)}
          {bridge && <path className="exercise-pose-accent" d={finish ? 'M63 85 Q76 69 91 77' : 'M63 101 Q76 93 91 99'} />}
        </svg>
      </div>
    )
  }

  if (kind === 'leg-curl') {
    return (
      <div className="exercise-pose-picture">
        <span>{label}</span>
        <svg viewBox="0 0 160 145" role="img" aria-label={`${exercise}: ${label.toLowerCase()}`}>
          <path className="exercise-pose-ground" d="M12 128 H148" />
          <path className="exercise-pose-accent" d="M47 89 H102 M50 92 V123 M100 92 V123" />
          <circle className="exercise-pose-head" cx="47" cy="37" r="10" />
          <path className="exercise-pose-body" d="M56 47 L68 82" />
          <path className="exercise-pose-limb" d="M59 57 L42 72 L40 87" />
          <path className="exercise-pose-limb" d="M64 59 L79 73 L84 86" />
          <path className="exercise-pose-limb" d="M68 82 L96 88 L120 91" />
          <path className="exercise-pose-limb" d={finish ? 'M120 91 L109 110 L90 115' : 'M120 91 L133 101 L139 119'} />
        </svg>
      </div>
    )
  }

  let head: [number, number] = [80, 22]
  let torso = 'M80 36 L80 82'
  let arms = ['M80 46 L60 66 L56 90', 'M80 46 L100 66 L104 90']
  let legs = ['M80 82 L68 108 L66 136', 'M80 82 L92 108 L94 136']

  if (kind === 'squat') {
    if (finish) {
      head = [80, 33]
      torso = 'M80 47 L80 88'
      arms = ['M80 56 L61 72 L53 77', 'M80 56 L99 72 L107 77']
      legs = ['M80 88 L61 105 L69 135', 'M80 88 L99 105 L91 135']
    }
  } else if (kind === 'lunge' || kind === 'stretch') {
    if (finish) {
      head = [78, 35]
      torso = kind === 'stretch' ? 'M78 49 L84 88' : 'M78 49 L78 88'
      arms = kind === 'stretch'
        ? ['M80 58 L62 77 L53 94', 'M80 58 L101 39 L109 21']
        : ['M78 57 L60 74 L52 80', 'M78 57 L101 76 L110 84']
      legs = ['M78 88 L57 108 L58 135', 'M78 88 L101 106 L116 122']
    }
  } else if (kind === 'hinge') {
    if (finish) {
      head = [100, 45]
      torso = 'M84 48 L99 79'
      arms = ['M87 53 L105 70 L111 91', 'M87 53 L111 66 L117 88']
      legs = ['M99 79 L78 104 L76 135', 'M99 79 L111 105 L112 135']
    }
  } else if (kind === 'calf') {
    if (finish) {
      legs = ['M80 82 L68 106 L66 130', 'M80 82 L92 106 L94 130']
    }
  } else if (kind === 'overhead-press') {
    arms = finish
      ? ['M80 46 L63 27 L62 8', 'M80 46 L97 27 L98 8']
      : ['M80 46 L62 58 L62 70', 'M80 46 L98 58 L98 70']
  } else if (kind === 'chest-press') {
    arms = finish
      ? ['M80 46 L58 61 L38 61', 'M80 46 L102 61 L122 61']
      : ['M80 46 L61 58 L72 70', 'M80 46 L99 58 L88 70']
  } else if (kind === 'fly') {
    arms = finish
      ? ['M80 46 L60 59 L72 66', 'M80 46 L100 59 L88 66']
      : ['M80 46 L58 58 L43 58', 'M80 46 L102 58 L117 58']
  } else if (kind === 'pulldown') {
    arms = finish
      ? ['M80 46 L64 59 L65 76', 'M80 46 L96 59 L95 76']
      : ['M80 46 L63 24 L62 7', 'M80 46 L97 24 L98 7']
  } else if (kind === 'row') {
    arms = finish
      ? ['M80 46 L65 61 L76 70', 'M80 46 L95 61 L84 70']
      : ['M80 46 L61 57 L47 57', 'M80 46 L99 57 L113 57']
  } else if (kind === 'curl') {
    arms = finish
      ? ['M80 46 L61 67 L69 48', 'M80 46 L99 67 L91 48']
      : ['M80 46 L61 67 L56 89', 'M80 46 L99 67 L104 89']
  } else if (kind === 'lateral-raise') {
    arms = finish
      ? ['M80 46 L61 60 L42 60', 'M80 46 L99 60 L118 60']
      : ['M80 46 L61 67 L56 89', 'M80 46 L99 67 L104 89']
  } else if (kind === 'triceps') {
    arms = finish
      ? ['M80 46 L62 62 L62 91', 'M80 46 L98 62 L98 91']
      : ['M80 46 L62 58 L62 74', 'M80 46 L98 58 L98 74']
  } else if (kind === 'march') {
    if (finish) legs = ['M80 82 L67 106 L64 136', 'M80 82 L101 98 L102 75']
  } else if (kind === 'skater') {
    if (finish) {
      head = [70, 32]
      torso = 'M78 46 L68 82'
      arms = ['M77 52 L55 67 L43 56', 'M77 52 L98 55 L113 43']
      legs = ['M68 82 L48 103 L54 130', 'M68 82 L98 98 L119 112']
    }
  }

  return (
    <div className="exercise-pose-picture">
      <span>{label}</span>
      <svg viewBox="0 0 160 145" role="img" aria-label={`${exercise}: ${label.toLowerCase()}`}>
        <path className="exercise-pose-ground" d="M12 138 H148" />
        <circle className="exercise-pose-head" cx={head[0]} cy={head[1]} r="10" />
        <path className="exercise-pose-body" d={torso} />
        {arms.map((path, index) => <path key={`arm-${index}`} className="exercise-pose-limb" d={path} />)}
        {legs.map((path, index) => <path key={`leg-${index}`} className="exercise-pose-limb" d={path} />)}
        {kind === 'skater' && finish && <path className="exercise-pose-accent" d="M34 123 H130" />}
      </svg>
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
