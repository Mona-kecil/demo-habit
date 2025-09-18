"use client"

import { create } from "zustand"
import type { Habit, HabitEntry, HabitStats } from "./types"

interface HabitStore {
  habits: Habit[]
  entries: HabitEntry[]
  currentDate: Date
  getCurrentDate: () => Date
  addHabit: (habit: Omit<Habit, "id" | "createdAt">) => void
  updateHabit: (id: string, updates: Partial<Habit>) => void
  deleteHabit: (id: string) => void
  toggleHabitEntry: (habitId: string, date?: string) => void
  updateHabitEntry: (habitId: string, date: string, count: number, notes?: string) => void
  getHabitStats: (habitId: string) => HabitStats
  getHabitEntries: (habitId: string, days?: number) => HabitEntry[]
  getMonthlyProgress: (habitId: string) => { boxes: boolean[]; completed: number; total: number }
  simulateNextDay: () => void
}

// Generate dummy data
const generateDummyData = () => {
  const habits: Habit[] = [
    {
      id: "1",
      name: "Morning Meditation",
      description: "Start the day with 10 minutes of mindfulness",
      interval: "daily",
      targetCount: 1,
      color: "#8B5CF6",
      createdAt: new Date("2024-01-01"),
      isActive: true,
    },
    {
      id: "2",
      name: "Read Books",
      description: "Read for at least 30 minutes",
      interval: "daily",
      targetCount: 1,
      color: "#10B981",
      createdAt: new Date("2024-01-05"),
      isActive: true,
    },
    {
      id: "3",
      name: "Exercise",
      description: "Workout or physical activity",
      interval: 3, // Added custom interval example (every 3 days)
      targetCount: 1,
      color: "#F59E0B",
      createdAt: new Date("2024-01-10"),
      isActive: true,
    },
    {
      id: "4",
      name: "Weekly Review",
      description: "Reflect on the week and plan ahead",
      interval: "weekly",
      targetCount: 1,
      color: "#EF4444",
      createdAt: new Date("2024-01-15"),
      isActive: true,
    },
    {
      id: "5",
      name: "Deep Clean",
      description: "Thorough cleaning of living space",
      interval: 10, // Every 10 days
      targetCount: 1,
      color: "#3B82F6",
      createdAt: new Date("2024-01-20"),
      isActive: true,
    },
  ]

  const entries: HabitEntry[] = []
  const today = new Date()

  // Generate entries for the last 30 days
  for (let i = 0; i < 30; i++) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = date.toISOString().slice(0, 10)

    // biome-ignore lint/complexity/noForEach: <explanation>
    habits.forEach((habit) => {
      // Simulate realistic completion rates
      const completionRate = habit.id === "1" ? 0.85 : habit.id === "2" ? 0.7 : habit.id === "3" ? 0.6 : 0.9
      const shouldComplete = Math.random() < completionRate

      if (
        habit.interval === "daily" ||
        (habit.interval === "weekly" && date.getDay() === 0) ||
        (typeof habit.interval === "number" && date.getDate() % habit.interval === 1)
      ) {
        entries.push({
          id: `${habit.id}-${dateStr}`,
          habitId: habit.id,
          date: dateStr,
          completed: shouldComplete,
          count: shouldComplete ? habit.targetCount : 0,
          notes: shouldComplete && Math.random() < 0.3 ? "Great session!" : undefined,
        })
      }
    })
  }

  return { habits, entries }
}

const { habits: initialHabits, entries: initialEntries } = generateDummyData()

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: initialHabits,
  entries: initialEntries,
  currentDate: new Date(),

  getCurrentDate: () => {
    return get().currentDate
  },

  addHabit: (habitData) => {
    const newHabit: Habit = {
      ...habitData,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    set((state) => ({
      habits: [...state.habits, newHabit],
    }))
  },

  updateHabit: (id, updates) => {
    set((state) => ({
      habits: state.habits.map((habit) => (habit.id === id ? { ...habit, ...updates } : habit)),
    }))
  },

  deleteHabit: (id) => {
    set((state) => ({
      habits: state.habits.filter((habit) => habit.id !== id),
      entries: state.entries.filter((entry) => entry.habitId !== id),
    }))
  },

  toggleHabitEntry: (habitId, date) => {
    const { entries, habits, currentDate } = get()
    const habit = habits.find((h) => h.id === habitId)
    if (!habit) return

    const today = currentDate.toISOString().slice(0, 10)
    const targetDate = date || today

    const existingEntry = entries.find((entry) => entry.habitId === habitId && entry.date === targetDate)

    if (existingEntry) {
      set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === existingEntry.id
            ? {
                ...entry,
                completed: !entry.completed,
                count: !entry.completed ? habit.targetCount : 0,
              }
            : entry,
        ),
      }))
    } else {
      const newEntry: HabitEntry = {
        id: `${habitId}-${targetDate}`,
        habitId,
        date: targetDate,
        completed: true,
        count: habit.targetCount,
      }
      set((state) => ({
        entries: [...state.entries, newEntry],
      }))
    }
  },

  updateHabitEntry: (habitId, date, count, notes) => {
    const { entries } = get()
    const existingEntry = entries.find((entry) => entry.habitId === habitId && entry.date === date)

    if (existingEntry) {
      set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === existingEntry.id
            ? {
                ...entry,
                count,
                completed: count > 0,
                notes,
              }
            : entry,
        ),
      }))
    } else {
      const newEntry: HabitEntry = {
        id: `${habitId}-${date}`,
        habitId,
        date,
        completed: count > 0,
        count,
        notes,
      }
      set((state) => ({
        entries: [...state.entries, newEntry],
      }))
    }
  },

  getHabitStats: (habitId) => {
    const { entries, habits, currentDate } = get()
    const habit = habits.find((h) => h.id === habitId)
    if (!habit)
      return { currentStreak: 0, longestStreak: 0, completionRate: 100, totalCompletions: 0, weeklyProgress: [] }

    const habitEntries = entries
      .filter((entry) => entry.habitId === habitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    let currentStreak = 0
    const checkDate = new Date(currentDate)
    const todayStr = currentDate.toISOString().slice(0, 10)

    // Go backwards from today to find the current streak
    for (let i = 0; i < 365; i++) {
      // Check up to a year back
      const dateStr = checkDate.toISOString().slice(0, 10)

      // Check if this habit should be done on this date
      let shouldBeDone = false
      if (habit.interval === "daily") {
        shouldBeDone = true
      } else if (habit.interval === "weekly") {
        shouldBeDone = checkDate.getDay() === 0 // Sundays
      } else if (habit.interval === "monthly") {
        shouldBeDone = checkDate.getDate() === 1 // First of month
      } else if (typeof habit.interval === "number") {
        const daysSinceCreation = Math.floor((checkDate.getTime() - habit.createdAt.getTime()) / (1000 * 60 * 60 * 24))
        shouldBeDone = daysSinceCreation >= 0 && daysSinceCreation % habit.interval === 0
      }

      if (shouldBeDone) {
        const entry = habitEntries.find((e) => e.date === dateStr)
        if (entry?.completed) {
          currentStreak++
        } else {
          // If it's today and not completed yet, don't break the streak; just ignore today
          if (dateStr !== todayStr) {
            // A past due day missed breaks the streak
            break
          }
        }
      }

      checkDate.setDate(checkDate.getDate() - 1)
    }

    // Calculate longest streak
    let longestStreak = 0
    let tempStreak = 0

    // Sort entries chronologically for streak calculation
    const chronologicalEntries = [...habitEntries].reverse()
    chronologicalEntries.forEach((entry) => {
      if (entry.completed) {
        tempStreak++
        longestStreak = Math.max(longestStreak, tempStreak)
      } else {
        tempStreak = 0
      }
    })

    // Make completion rate reactive: count today's completion without penalizing for not yet done
    const { completed, total } = get().getMonthlyProgress(habitId)
    const todayEntry = habitEntries.find((e) => e.date === todayStr && e.completed)
    const adjustedCompleted = completed + (todayEntry ? 1 : 0)
    const adjustedTotal = total + (todayEntry ? 1 : 0)
    const completionRate = adjustedTotal > 0 ? Math.round((adjustedCompleted / adjustedTotal) * 100) : 100

    // Calculate total completions
    const totalCompletions = habitEntries.filter((e) => e.completed).length

    // Calculate weekly progress (last 7 days)
    const weeklyProgress = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(currentDate)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().slice(0, 10)
      const entry = habitEntries.find((e) => e.habitId === habitId && e.date === dateStr)
      weeklyProgress.push(entry?.completed ? 1 : 0)
    }

    return {
      currentStreak,
      longestStreak,
      completionRate,
      totalCompletions,
      weeklyProgress,
    }
  },

  getHabitEntries: (habitId, days = 30) => {
    const { entries } = get()
    return entries
      .filter((entry) => entry.habitId === habitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, days)
  },

  getMonthlyProgress: (habitId) => {
    const { habits, entries, currentDate } = get()
    const habit = habits.find((h) => h.id === habitId)
    if (!habit) return { boxes: [], completed: 0, total: 0 }

    const now = currentDate
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
    const todayDayOfMonth = now.getDate()

    let boxes: boolean[] = []
    let completed = 0
    let total = 0

    if (habit.interval === "daily") {
      // Daily: 30 boxes (one for each day)
      boxes = Array(daysInMonth).fill(false)
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentYear, currentMonth, day).toISOString().slice(0, 10)
        const entry = entries.find((e) => e.habitId === habitId && e.date === date)
        if (entry?.completed) {
          boxes[day - 1] = true
          // Count towards completed only if this day is before today (elapsed interval)
          if (day < todayDayOfMonth) completed++
        }
        // Count towards total only if this day is before today (elapsed interval)
        if (day < todayDayOfMonth) total++
      }
    } else if (habit.interval === "weekly") {
      // Weekly: 4-5 boxes (one for each week)
      const weeksInMonth = Math.ceil(daysInMonth / 7)
      boxes = Array(weeksInMonth).fill(false)

      for (let week = 0; week < weeksInMonth; week++) {
        const startDay = week * 7 + 1
        const endDay = Math.min((week + 1) * 7, daysInMonth)
        let weekCompleted = false

        for (let day = startDay; day <= endDay; day++) {
          const date = new Date(currentYear, currentMonth, day).toISOString().slice(0, 10)
          const entry = entries.find((e) => e.habitId === habitId && e.date === date)
          if (entry?.completed) {
            weekCompleted = true
            break
          }
        }

        // An interval (this week) is considered due if the end of the week is before today
        const weekIsDue = endDay < todayDayOfMonth
        if (weekCompleted) {
          boxes[week] = true
          if (weekIsDue) completed++
        }
        if (weekIsDue) total++
      }
    } else if (habit.interval === "monthly") {
      // Monthly: 1 box (for current month)
      boxes = [false]
      const monthEntry = entries.find((e) => {
        const entryDate = new Date(e.date)
        return (
          e.habitId === habitId &&
          entryDate.getMonth() === currentMonth &&
          entryDate.getFullYear() === currentYear &&
          e.completed
        )
      })
      if (monthEntry) {
        boxes[0] = true
        // It's only due after the first day has passed
        if (todayDayOfMonth > 1) completed = 1
      }
      total = todayDayOfMonth > 1 ? 1 : 0
    } else if (typeof habit.interval === "number") {
      // Custom interval: calculate how many times it should occur this month
      const intervalDays = habit.interval
      const expectedOccurrences = Math.floor(daysInMonth / intervalDays)
      boxes = Array(expectedOccurrences).fill(false)

      for (let occurrence = 0; occurrence < expectedOccurrences; occurrence++) {
        const targetDay = occurrence * intervalDays + 1
        if (targetDay <= daysInMonth) {
          const date = new Date(currentYear, currentMonth, targetDay).toISOString().slice(0, 10)
          const entry = entries.find((e) => e.habitId === habitId && e.date === date)
          if (entry?.completed) {
            boxes[occurrence] = true
            // Count completion only if this occurrence is due
            if (targetDay < todayDayOfMonth) completed++
          }
          // Count towards total only if this occurrence is due
          if (targetDay < todayDayOfMonth) total++
        }
      }
    }

    return { boxes, completed, total }
  },

  simulateNextDay: () => {
    set((state) => {
      const newDate = new Date(state.currentDate)
      newDate.setDate(newDate.getDate() + 1)

      const updatedEntries = [...state.entries]
      const newDateStr = newDate.toISOString().slice(0, 10)

      state.habits.forEach((habit) => {
        // Check if this habit should be available on the new day
        let shouldReset = false

        if (habit.interval === "daily") {
          shouldReset = true
        } else if (habit.interval === "weekly" && newDate.getDay() === 0) {
          shouldReset = true
        } else if (habit.interval === "monthly" && newDate.getDate() === 1) {
          shouldReset = true
        } else if (typeof habit.interval === "number") {
          // For custom intervals, check if it's time for this habit
          const daysSinceCreation = Math.floor((newDate.getTime() - habit.createdAt.getTime()) / (1000 * 60 * 60 * 24))
          shouldReset = daysSinceCreation % habit.interval === 0
        }

        if (shouldReset) {
          // Remove any existing entry for this date to reset the habit
          const existingEntryIndex = updatedEntries.findIndex(
            (entry) => entry.habitId === habit.id && entry.date === newDateStr,
          )
          if (existingEntryIndex >= 0) {
            updatedEntries.splice(existingEntryIndex, 1)
          }
        }
      })

      return {
        currentDate: newDate,
        entries: updatedEntries,
      }
    })
  },
}))
