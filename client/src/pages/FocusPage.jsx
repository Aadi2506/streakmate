import React, { useState, useEffect } from "react";
import { FocusTimerTab } from "@/components/FocusTimerTab";
import { useAppSession } from "@/context/AppContext";
import { StorageService } from "@/lib/storage";
export default function FocusPage() {
    const { user, streak } = useAppSession();
    const [habits, setHabits] = useState([]);
    useEffect(() => {
        setHabits(StorageService.getHabits());
    }, []);
    const handleToggleHabit = (habitId) => {
        const currentHabits = StorageService.getHabits();
        const target = currentHabits.find((x) => x.id === habitId);
        if (target) {
            target.completedCount += 1;
            StorageService.saveHabits(currentHabits);
            setHabits([...currentHabits]);
        }
    };
    const hoursPerDay = user.goal?.hoursPerDaySaved || 1.5;
    const totalSavedHours = (streak.totalCleanDays * hoursPerDay).toFixed(1);
    return (<FocusTimerTab totalSavedHours={totalSavedHours} habits={habits} onToggleHabit={handleToggleHabit}/>);
}
