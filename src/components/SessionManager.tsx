import { useState } from 'react'

export interface Exercise {
  id: string
  name: string
  sets: number
  reps: number
  weight: number
}

export interface SessionState {
  exercises: Exercise[]
  currentSet: number
  completedSets: number
  totalVolume: number
  znsDrive: number // 0-100, Recovery Drive Level
  ssceTrigger: number // SSC Engine Trigger (Prilepin)
}

export function SessionManager() {
  const [session, setSession] = useState<SessionState>({
    exercises: [
      { id: 'planche', name: 'Planche Hold', sets: 5, reps: 5, weight: 0 },
      { id: 'fl', name: 'Front Lever Hold', sets: 5, reps: 5, weight: 0 },
      { id: 'dips', name: 'Weighted Dips', sets: 4, reps: 8, weight: 20 }
    ],
    currentSet: 0,
    completedSets: 0,
    totalVolume: 0,
    znsDrive: 50,
    ssceTrigger: 0
  })

  const logSet = (exerciseId: string, reps: number, weight: number) => {
    setSession(prev => {
      const exercise = prev.exercises.find(e => e.id === exerciseId)
      if (!exercise) return prev
      
      const newVolume = prev.totalVolume + (reps * (weight || 70))
      const newCompletedSets = prev.completedSets + 1
      
      // SSC Engine Trigger (Prilepin) - Volume > 80% max volume triggers intensity increase
      const totalPlanned = prev.exercises.reduce((acc, e) => acc + (e.sets * e.reps * (e.weight || 70)), 0)
      const ssceTrigger = totalPlanned > 0 ? (newVolume / totalPlanned) * 100 : 0
      
      return {
        ...prev,
        completedSets: newCompletedSets,
        totalVolume: newVolume,
        ssceTrigger: Math.min(ssceTrigger, 100)
      }
    })
  }

  const updateZnsDrive = (driveLevel: number) => {
    setSession(prev => ({ ...prev, znsDrive: driveLevel }))
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-4xl font-bold mb-8">ATLAS COACHING APP</h1>
      
      {/* ZNS Recovery Drive */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span>ZNS RECOVERY DRIVE: {session.znsDrive}%</span>
          <span>{session.completedSets} sets completed</span>
        </div>
        <div className="flex gap-4 items-center">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={session.znsDrive} 
            onChange={(e) => updateZnsDrive(parseInt(e.target.value))}
            className="flex-1 accent-green-500"
          />
          <span className="font-mono text-sm">{session.znsDrive}%</span>
        </div>
      </div>

      {/* SSC Engine Trigger */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span>SSC ENGINE (PRILEPIN): {session.ssceTrigger.toFixed(1)}%</span>
          <span>Total Volume: {session.totalVolume}</span>
        </div>
        <div className="w-full bg-gray-800 h-4 rounded">
          <div 
            className="bg-blue-500 h-4 rounded transition-all duration-300"
            style={{ width: `${session.ssceTrigger}%` }}
          />
        </div>
      </div>

      {/* Exercise List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {session.exercises.map(exercise => (
          <div key={exercise.id} className="border border-gray-700 p-4 rounded flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">{exercise.name}</h3>
              <p className="text-gray-400">Target: {exercise.sets} x {exercise.reps} @ {exercise.weight}kg</p>
            </div>
            <button 
              onClick={() => logSet(exercise.id, exercise.reps, exercise.weight)}
              className="mt-4 px-4 py-2 bg-yellow-500 text-black font-bold text-xs uppercase rounded hover:bg-yellow-400 transition-colors"
            >
              Log Set (+{exercise.reps * (exercise.weight || 70)} vol)
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
