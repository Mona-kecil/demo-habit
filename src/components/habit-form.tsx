"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { useHabitStore } from "~/lib/habit-store";
import type { HabitInterval, Habit } from "~/lib/types";
import { X } from "lucide-react";

interface HabitFormProps {
	onClose: () => void;
	editingHabit?: Habit | null;
}

const HABIT_COLORS = [
	"#8B5CF6", // Purple
	"#10B981", // Green
	"#F59E0B", // Yellow
	"#EF4444", // Red
	"#3B82F6", // Blue
	"#F97316", // Orange
	"#EC4899", // Pink
	"#06B6D4", // Cyan
];

export function HabitForm({ onClose, editingHabit }: HabitFormProps) {
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [interval, setInterval] = useState<HabitInterval | "custom">("daily");
	const [customDays, setCustomDays] = useState(2);
	const [targetCount, setTargetCount] = useState(1);
	const [selectedColor, setSelectedColor] = useState<string>(
		HABIT_COLORS[0] ?? "#8B5CF6",
	);

	const addHabit = useHabitStore((state) => state.addHabit);
	const updateHabit = useHabitStore((state) => state.updateHabit);

	useEffect(() => {
		if (editingHabit) {
			setName(editingHabit.name);
			setDescription(editingHabit.description || "");
			setInterval(editingHabit.interval);
			if (typeof editingHabit.interval === "number") {
				setCustomDays(editingHabit.interval);
				setInterval("custom");
			}
			setTargetCount(editingHabit.targetCount);
			setSelectedColor(editingHabit.color);
		}
	}, [editingHabit]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!name.trim()) return;

		const finalInterval = interval === "custom" ? customDays : interval;

		if (editingHabit) {
			updateHabit(editingHabit.id, {
				name: name.trim(),
				description: description.trim() || undefined,
				interval: finalInterval,
				targetCount,
				color: selectedColor,
			});
		} else {
			addHabit({
				name: name.trim(),
				description: description.trim() || undefined,
				interval: finalInterval,
				targetCount,
				color: selectedColor,
				isActive: true,
			});
		}

		onClose();
	};

	return (
		<Card className="w-full max-w-md mx-auto">
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
				<CardTitle className="text-lg font-semibold">
					{editingHabit ? "Edit Habit" : "Create New Habit"}
				</CardTitle>
				<Button variant="ghost" size="sm" onClick={onClose}>
					<X className="h-4 w-4" />
				</Button>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="name">Habit Name</Label>
						<Input
							id="name"
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder="e.g., Morning Meditation"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">Description (Optional)</Label>
						<Textarea
							id="description"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Brief description of your habit..."
							rows={2}
						/>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="interval">Frequency</Label>
							<Select
								value={typeof interval === "string" ? interval : "custom"}
								onValueChange={(value: string) =>
									setInterval(
										value === "custom" ? "custom" : (value as HabitInterval),
									)
								}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="daily">Daily</SelectItem>
									<SelectItem value="weekly">Weekly</SelectItem>
									<SelectItem value="monthly">Monthly</SelectItem>
									<SelectItem value="custom">Custom Days</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{interval === "custom" && (
							<div className="space-y-2">
								<Label htmlFor="customDays">Every X Days</Label>
								<Input
									id="customDays"
									type="number"
									min="1"
									max="30"
									value={customDays}
									onChange={(e) =>
										setCustomDays(Number.parseInt(e.target.value) || 2)
									}
								/>
							</div>
						)}

						<div className="space-y-2">
							<Label htmlFor="target">Target Count</Label>
							<Input
								id="target"
								type="number"
								min="1"
								value={targetCount}
								onChange={(e) =>
									setTargetCount(Number.parseInt(e.target.value) || 1)
								}
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label>Color</Label>
						<div className="flex gap-2 flex-wrap">
							{HABIT_COLORS.map((color) => (
								<button
									key={color}
									type="button"
									className={`w-8 h-8 rounded-full border-2 transition-all ${
										selectedColor === color
											? "border-foreground scale-110"
											: "border-border"
									}`}
									style={{ backgroundColor: color }}
									onClick={() => setSelectedColor(color)}
								/>
							))}
						</div>
					</div>

					<div className="flex gap-2 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={onClose}
							className="flex-1 bg-transparent"
						>
							Cancel
						</Button>
						<Button type="submit" className="flex-1">
							{editingHabit ? "Update Habit" : "Create Habit"}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
