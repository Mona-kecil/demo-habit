"use client";

import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { HabitCard } from "~/components/habit-card";
import { HabitForm } from "~/components/habit-form";
import { HabitDashboard } from "~/components/habit-dashboard";
import { useHabitStore } from "~/lib/habit-store";
import type { Habit } from "~/lib/types";
import { Plus, BarChart3, Target, Calendar, FastForward } from "lucide-react";

export default function HabitTracker() {
	const [showForm, setShowForm] = useState(false);
	const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	const habits = useHabitStore((state) =>
		state.habits.filter((h) => h.isActive),
	);
	const simulateNextDay = useHabitStore((state) => state.simulateNextDay);
	const getCurrentDate = useHabitStore((state) => state.getCurrentDate);
	const currentDate = getCurrentDate();

	const handleEditHabit = (habit: Habit) => {
		setEditingHabit(habit);
		setShowForm(true);
	};

	const handleCloseForm = () => {
		setShowForm(false);
		setEditingHabit(null);
	};

	const formatDate = (date: Date) => {
		return date.toLocaleDateString("en-US", {
			weekday: "long",
			year: "numeric",
			month: "long",
			day: "numeric",
		});
	};

	if (!mounted) return null;

	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto px-4 py-8 max-w-7xl">
				{/* Header */}
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-3xl font-bold text-balance">Habit Tracker</h1>
						<p className="text-muted-foreground mt-1 text-pretty">
							Build better habits, track your progress, and achieve your goals
						</p>
						<p className="text-sm text-muted-foreground/80 mt-2">
							Today: {formatDate(currentDate)}
						</p>
					</div>
					<div className="flex gap-2">
						<Button
							onClick={simulateNextDay}
							variant="outline"
							className="gap-2 bg-transparent"
						>
							<FastForward className="h-4 w-4" />
							Next Day
						</Button>
						<Button onClick={() => setShowForm(true)} className="gap-2">
							<Plus className="h-4 w-4" />
							New Habit
						</Button>
					</div>
				</div>

				{/* Form Modal */}
				{showForm && (
					<div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
						<HabitForm onClose={handleCloseForm} editingHabit={editingHabit} />
					</div>
				)}

				{/* Main Content */}
				<Tabs defaultValue="habits" className="space-y-6">
					<TabsList className="grid w-full grid-cols-2 lg:w-auto lg:grid-cols-2">
						<TabsTrigger value="habits" className="gap-2">
							<Target className="h-4 w-4" />
							My Habits
						</TabsTrigger>
						<TabsTrigger value="dashboard" className="gap-2">
							<BarChart3 className="h-4 w-4" />
							Dashboard
						</TabsTrigger>
					</TabsList>

					<TabsContent value="habits" className="space-y-6">
						{habits.length === 0 ? (
							<Card className="text-center py-12">
								<CardContent>
									<Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
									<h3 className="text-lg font-semibold mb-2">No habits yet</h3>
									<p className="text-muted-foreground mb-4 text-pretty">
										Start building better habits by creating your first one
									</p>
									<Button onClick={() => setShowForm(true)} className="gap-2">
										<Plus className="h-4 w-4" />
										Create Your First Habit
									</Button>
								</CardContent>
							</Card>
						) : (
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
								{habits.map((habit) => (
									<HabitCard
										key={habit.id}
										habit={habit}
										onEdit={handleEditHabit}
									/>
								))}
							</div>
						)}
					</TabsContent>

					<TabsContent value="dashboard">
						<HabitDashboard />
					</TabsContent>
				</Tabs>
			</div>
		</div>
	);
}
