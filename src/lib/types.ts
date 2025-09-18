export type HabitInterval = "daily" | "weekly" | "monthly" | number // number represents custom days

export interface Habit {
  id: string
  name: string
  description?: string
  interval: HabitInterval
  targetCount: number
  color: string
  createdAt: Date
  isActive: boolean
}

export interface HabitEntry {
  id: string
  habitId: string
  date: string // YYYY-MM-DD format
  completed: boolean
  count: number
  notes?: string
}

export interface HabitStats {
  currentStreak: number
  longestStreak: number
  completionRate: number
  totalCompletions: number
  weeklyProgress: number[]
}
