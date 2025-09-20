import React, { useState, useMemo } from 'react';
import type { User, PlannerTask } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface StudyPlannerPageProps {
  user: User;
  onUpdatePlanner: (newPlanner: { [date: string]: PlannerTask[] }) => void;
}

const getWeekDays = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        days.push({
            dateString: date.toISOString().split('T')[0],
            dayName: date.toLocaleDateString(undefined, { weekday: 'short' }),
            dateOfMonth: date.getDate(),
        });
    }
    return days;
};

const StudyPlannerPage: React.FC<StudyPlannerPageProps> = ({ user, onUpdatePlanner }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const weekDays = useMemo(() => getWeekDays(), []);
  
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: PlannerTask = {
        id: Date.now().toString(),
        title: newTaskTitle.trim(),
        completed: false,
    };
    
    const newPlanner = { ...user.planner };
    if (!newPlanner[selectedDate]) {
        newPlanner[selectedDate] = [];
    }
    newPlanner[selectedDate].push(newTask);
    
    onUpdatePlanner(newPlanner);
    setNewTaskTitle('');
  };
  
  const handleToggleTask = (date: string, taskId: string) => {
    const newPlanner = { ...user.planner };
    const dayTasks = newPlanner[date] || [];
    newPlanner[date] = dayTasks.map(task => 
        task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    onUpdatePlanner(newPlanner);
  };
  
  const handleDeleteTask = (date: string, taskId: string) => {
    const newPlanner = { ...user.planner };
    const dayTasks = newPlanner[date] || [];
    newPlanner[date] = dayTasks.filter(task => task.id !== taskId);
    onUpdatePlanner(newPlanner);
  };

  return (
    <div className="container mx-auto p-4 md:p-6 h-full">
        <div className="max-w-4xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Study Planner</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Organize your week and stay on top of your studies.</p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-md border border-slate-200 dark:border-gray-700 mb-6">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Add New Study Task</h3>
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="e.g., Review Chapter 4"
                    className="flex-grow px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <select 
                    value={selectedDate} 
                    onChange={e => setSelectedDate(e.target.value)}
                    className="px-3 py-2 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                    {weekDays.map(day => (
                        <option key={day.dateString} value={day.dateString}>
                            {day.dayName}, {day.dateOfMonth}
                        </option>
                    ))}
                </select>
                <button type="submit" className="py-2 px-4 font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-md transition-colors">
                    Add Task
                </button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {weekDays.map(day => {
              const tasksForDay = user.planner[day.dateString] || [];
              const isToday = day.dateString === new Date().toISOString().split('T')[0];
              return (
                <div key={day.dateString} className={`rounded-lg border ${isToday ? 'border-purple-300 dark:border-purple-600 bg-purple-50/50 dark:bg-purple-900/20' : 'border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900'}`}>
                    <div className={`p-3 border-b ${isToday ? 'border-purple-300 dark:border-purple-600' : 'border-slate-200 dark:border-gray-700'}`}>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{day.dayName}</h4>
                        <p className={`text-sm ${isToday ? 'text-purple-600 dark:text-purple-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>{day.dateOfMonth}</p>
                    </div>
                    <div className="p-3 space-y-2 min-h-[100px]">
                        {tasksForDay.length > 0 ? tasksForDay.map(task => (
                            <div key={task.id} className="flex items-center gap-2 group">
                                <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => handleToggleTask(day.dateString, task.id)}
                                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-500 text-purple-600 focus:ring-purple-500 dark:bg-gray-800 dark:checked:bg-purple-500"
                                />
                                <span className={`flex-grow text-sm ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>
                                    {task.title}
                                </span>
                                <button onClick={() => handleDeleteTask(day.dateString, task.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        )) : (
                            <p className="text-xs text-slate-400 dark:text-slate-500 italic pt-4 text-center">No tasks for this day.</p>
                        )}
                    </div>
                </div>
              );
            })}
          </div>
        </div>
    </div>
  );
};

export default StudyPlannerPage;