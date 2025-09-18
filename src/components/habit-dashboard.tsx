"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { useHabitStore } from "~/lib/habit-store";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	ResponsiveContainer,
	PieChart,
	Pie,
	Cell,
} from "recharts";
import { Calendar, Target, TrendingUp, Flame } from "lucide-react";

export function HabitDashboard() {
	const { habits, getHabitStats } = useHabitStore();

	const dashboardData = useMemo(() => {
		const today = new Date().toISOString().slice(0, 10);
		const activeHabits = habits.filter((h) => h.isActive);

		let totalStreaks = 0;
		let totalCompletions = 0;
		let avgCompletionRate = 0;
		let habitsCompletedToday = 0;

		const habitStats = activeHabits.map((habit) => {
			const stats = getHabitStats(habit.id);
			totalStreaks += stats.currentStreak;
			totalCompletions += stats.totalCompletions;
			avgCompletionRate += stats.completionRate;

			// Check if completed today
			const entries = useHabitStore.getState().getHabitEntries(habit.id, 1);
			const firstEntry = entries[0];
			if (firstEntry && firstEntry.date === today && firstEntry.completed) {
				habitsCompletedToday++;
			}

			return {
				name: habit.name,
				completionRate: stats.completionRate,
				currentStreak: stats.currentStreak,
				color: habit.color,
			};
		});

		avgCompletionRate =
			activeHabits.length > 0
				? Math.round(avgCompletionRate / activeHabits.length)
				: 0;

		// Weekly completion data
		const weeklyData = [];
		for (let i = 6; i >= 0; i--) {
			const date = new Date();
			date.setDate(date.getDate() - i);
			const dateStr = date.toISOString().slice(0, 10);
			const dayName = date.toLocaleDateString("en-US", { weekday: "short" });

			let completedCount = 0;
			activeHabits.forEach((habit) => {
				const entries = useHabitStore.getState().getHabitEntries(habit.id, 30);
				const dayEntry = entries.find((e) => e.date === dateStr);
				if (dayEntry?.completed) completedCount++;
			});

			weeklyData.push({
				day: dayName,
				completed: completedCount,
				total: activeHabits.length,
			});
		}

		return {
			totalHabits: activeHabits.length,
			habitsCompletedToday,
			avgCompletionRate,
			totalCompletions,
			habitStats,
			weeklyData,
		};
	}, [habits, getHabitStats]);

	const COLORS = [
		"#8B5CF6",
		"#10B981",
		"#F59E0B",
		"#EF4444",
		"#3B82F6",
		"#F97316",
		"#EC4899",
		"#06B6D4",
	];

	return (
		<div className="space-y-6">
			{/* Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-muted-foreground">Active Habits</p>
								<p className="text-2xl font-bold">
									{dashboardData.totalHabits}
								</p>
							</div>
							<Target className="h-8 w-8 text-primary" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-muted-foreground">Completed Today</p>
								<p className="text-2xl font-bold">
									{dashboardData.habitsCompletedToday}/
									{dashboardData.totalHabits}
								</p>
							</div>
							<Calendar className="h-8 w-8 text-success" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-muted-foreground">Avg. Completion</p>
								<p className="text-2xl font-bold">
									{dashboardData.avgCompletionRate}%
								</p>
							</div>
							<TrendingUp className="h-8 w-8 text-chart-2" />
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-muted-foreground">
									Total Completions
								</p>
								<p className="text-2xl font-bold">
									{dashboardData.totalCompletions}
								</p>
							</div>
							<Flame className="h-8 w-8 text-warning" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Charts */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Weekly Progress */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Weekly Progress</CardTitle>
					</CardHeader>
					<CardContent>
						<ResponsiveContainer width="100%" height={200}>
							<BarChart data={dashboardData.weeklyData}>
								<XAxis dataKey="day" />
								<YAxis />
								<Bar dataKey="completed" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
							</BarChart>
						</ResponsiveContainer>
					</CardContent>
				</Card>

				{/* Completion Rates */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Completion Rates</CardTitle>
					</CardHeader>
					<CardContent>
						<ResponsiveContainer width="100%" height={200}>
							<PieChart>
								<Pie
									data={dashboardData.habitStats}
									cx="50%"
									cy="50%"
									innerRadius={40}
									outerRadius={80}
									dataKey="completionRate"
									nameKey="name"
								>
									{dashboardData.habitStats.map((entry, index) => (
										<Cell key={`cell-${index}`} fill={entry.color} />
									))}
								</Pie>
							</PieChart>
						</ResponsiveContainer>
					</CardContent>
				</Card>
			</div>

			{/* Habit Performance */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Habit Performance</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{dashboardData.habitStats.map((habit, index) => (
							<div
								key={habit.name}
								className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
							>
								<div className="flex items-center gap-3">
									<div
										className="w-3 h-3 rounded-full"
										style={{ backgroundColor: habit.color }}
									/>
									<span className="font-medium">{habit.name}</span>
								</div>
								<div className="flex items-center gap-4 text-sm">
									<span className="text-muted-foreground">
										{habit.completionRate}% completion
									</span>
									<span className="flex items-center gap-1">
										<Flame className="h-3 w-3 text-orange-500" />
										{habit.currentStreak}
									</span>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
