"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { useHabitStore } from "~/lib/habit-store";
import type { Habit } from "~/lib/types";
import { Check, Edit, Trash2, Target, Flame, TrendingUp } from "lucide-react";

interface HabitCardProps {
	habit: Habit;
	onEdit: (habit: Habit) => void;
}

export function HabitCard({ habit, onEdit }: HabitCardProps) {
	const {
		toggleHabitEntry,
		deleteHabit,
		getHabitStats,
		getMonthlyProgress,
		getCurrentDate,
	} = useHabitStore();
	const [isDeleting, setIsDeleting] = useState(false);

	const today = getCurrentDate().toISOString().slice(0, 10);
	const stats = getHabitStats(habit.id);
	const monthlyProgress = getMonthlyProgress(habit.id);
	const entries = useHabitStore((state) => state.getHabitEntries(habit.id, 7));
	const todayEntry = entries.find((entry) => entry.date === today);
	const isCompletedToday = todayEntry?.completed || false;

	const formatInterval = (interval: typeof habit.interval) => {
		if (typeof interval === "number") {
			return `Every ${interval} days`;
		}
		return interval.charAt(0).toUpperCase() + interval.slice(1);
	};

	const handleToggle = () => {
		toggleHabitEntry(habit.id, today);
	};

	const handleDelete = () => {
		if (isDeleting) {
			deleteHabit(habit.id);
		} else {
			setIsDeleting(true);
			setTimeout(() => setIsDeleting(false), 3000);
		}
	};

	return (
		<Card
			className={`relative overflow-hidden transition-all hover:shadow-lg ${
				isCompletedToday ? "opacity-75 scale-[0.98]" : ""
			}`}
		>
			<div
				className="absolute top-0 left-0 w-1 h-full"
				style={{ backgroundColor: habit.color }}
			/>

			<CardHeader className="pb-3">
				<div className="flex items-start justify-between">
					<div className="flex-1">
						<h3
							className={`font-semibold text-lg text-balance ${
								isCompletedToday ? "line-through text-muted-foreground" : ""
							}`}
						>
							{habit.name}
						</h3>
						{habit.description && (
							<p
								className={`text-sm mt-1 text-pretty ${
									isCompletedToday
										? "text-muted-foreground/70"
										: "text-muted-foreground"
								}`}
							>
								{habit.description}
							</p>
						)}
					</div>
					<div className="flex gap-1 ml-2">
						<Button
							variant="ghost"
							size="sm"
							onClick={() => onEdit(habit)}
							className="h-8 w-8 p-0"
						>
							<Edit className="h-3 w-3" />
						</Button>
						<Button
							variant="ghost"
							size="sm"
							onClick={handleDelete}
							className={`h-8 w-8 p-0 ${isDeleting ? "text-destructive" : ""}`}
						>
							<Trash2 className="h-3 w-3" />
						</Button>
					</div>
				</div>
			</CardHeader>

			<CardContent className="space-y-4">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<Badge variant="secondary" className="text-xs">
							{formatInterval(habit.interval)}
						</Badge>
						<span className="text-sm text-muted-foreground">
							Target: {habit.targetCount}
						</span>
					</div>
					<Button
						onClick={handleToggle}
						size="default"
						variant={isCompletedToday ? "secondary" : "default"}
						className={`gap-2 font-medium ${
							isCompletedToday
								? "bg-green-500/20 text-green-700 dark:text-green-400 hover:bg-green-500/30"
								: "bg-primary hover:bg-primary/90 shadow-md"
						}`}
					>
						<Check className="h-4 w-4" />
						{isCompletedToday ? "Completed!" : "Mark Done"}
					</Button>
				</div>

				<div className="grid grid-cols-3 gap-4 text-center">
					<div className="space-y-1">
						<div className="flex items-center justify-center gap-1">
							<Flame className="h-3 w-3 text-orange-500" />
							<span className="text-lg font-semibold">
								{stats.currentStreak}
							</span>
						</div>
						<p className="text-xs text-muted-foreground">Current Streak</p>
					</div>
					<div className="space-y-1">
						<div className="flex items-center justify-center gap-1">
							<Target className="h-3 w-3 text-blue-500" />
							<span className="text-lg font-semibold">
								{stats.completionRate}%
							</span>
						</div>
						<p className="text-xs text-muted-foreground">Completion Rate</p>
					</div>
					<div className="space-y-1">
						<div className="flex items-center justify-center gap-1">
							<TrendingUp className="h-3 w-3 text-green-500" />
							<span className="text-lg font-semibold">
								{stats.totalCompletions}
							</span>
						</div>
						<p className="text-xs text-muted-foreground">Total Done</p>
					</div>
				</div>

				<div className="space-y-2">
					<div className="flex justify-between items-center">
						<span className="text-sm text-muted-foreground">This Month</span>
						<span className="text-sm font-medium">
							{monthlyProgress.completed}/{monthlyProgress.total}
						</span>
					</div>
					<div className="flex gap-1">
						{monthlyProgress.boxes.map((completed, index) => (
							<div
								key={index}
								className={`flex-1 h-2 rounded-sm ${completed ? "bg-primary" : "bg-muted"}`}
							/>
						))}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
