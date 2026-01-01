import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, BookOpen, ChevronLeft, ChevronRight, Video } from 'lucide-react';
import axios from 'axios';

const LearningCalendar = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchEnrollments();
    }, []);

    const fetchEnrollments = async () => {
        try {
            const res = await axios.get('/api/v1/enrollments/my');
            setEnrollments(res.data);
        } catch (error) {
            console.error('Failed to fetch enrollments', error);
        } finally {
            setLoading(false);
        }
    };

    const getEnrollmentsForDate = (date) => {
        return enrollments.filter(enrollment => {
            const enrollmentDate = new Date(enrollment.enrollmentDate);
            return enrollmentDate.toDateString() === date.toDateString();
        });
    };

    const hasActivityOnDate = (date) => {
        return enrollments.some(enrollment => {
            const enrollmentDate = new Date(enrollment.enrollmentDate);
            return enrollmentDate.toDateString() === date.toDateString();
        });
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        return { daysInMonth: lastDay.getDate(), startingDayOfWeek: firstDay.getDay() };
    };

    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(selectedDate);
    const dateActivities = getEnrollmentsForDate(selectedDate);

    const changeMonth = (direction) => {
        const newDate = new Date(selectedDate);
        newDate.setMonth(newDate.getMonth() + direction);
        setSelectedDate(newDate);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Calendar */}
            <div className="lg:col-span-2 glass-card p-8">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                        <div className="p-2.5 bg-primary/10 rounded-xl">
                            <CalendarIcon size={20} className="text-primary" />
                        </div>
                        Study Schedule
                    </h3>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                        <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all"><ChevronLeft size={18} /></button>
                        <span className="px-4 text-xs font-black uppercase tracking-widest">
                            {selectedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </span>
                        <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-all"><ChevronRight size={18} /></button>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest pb-4">{day}</div>
                    ))}

                    {[...Array(startingDayOfWeek)].map((_, i) => <div key={`empty-${i}`} />)}

                    {[...Array(daysInMonth)].map((_, i) => {
                        const day = i + 1;
                        const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
                        const hasActivity = hasActivityOnDate(date);
                        const isToday = date.toDateString() === new Date().toDateString();
                        const isSelected = date.toDateString() === selectedDate.toDateString();

                        return (
                            <button
                                key={day}
                                onClick={() => setSelectedDate(date)}
                                className={`aspect-square flex flex-col items-center justify-center rounded-2xl text-sm font-bold relative transition-all group ${isSelected ? 'bg-primary text-white shadow-lg shadow-primary/30' :
                                        hasActivity ? 'bg-primary/5 text-primary' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    } ${isToday && !isSelected ? 'border-2 border-primary/20' : ''}`}
                            >
                                {day}
                                {hasActivity && !isSelected && (
                                    <div className="absolute bottom-2 w-1 h-1 rounded-full bg-primary" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Activities */}
            <div className="glass-card p-8">
                <div className="flex justify-between items-center mb-8">
                    <h4 className="font-bold text-slate-500 uppercase text-xs tracking-widest">
                        {selectedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
                    </h4>
                    {dateActivities.length > 0 && (
                        <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-600 text-[10px] font-black uppercase tracking-tighter">
                            {dateActivities.length} Events
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="animate-pulse space-y-4">
                        {[1, 2].map(i => <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800 rounded-2xl" />)}
                    </div>
                ) : dateActivities.length > 0 ? (
                    <div className="space-y-4">
                        {dateActivities.map(activity => (
                            <div key={activity.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 group hover:border-primary/30 transition-all">
                                <p className="font-bold text-sm mb-3 line-clamp-2 leading-snug">{activity.courseTitle}</p>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                        <Clock size={12} className="text-primary" />
                                        <span>ENROLLED ON THIS DAY</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-primary">
                                        <Video size={12} />
                                        <span>NEW CONTENT AVAILABLE</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                            <BookOpen size={24} className="text-slate-300" />
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No milestones yet</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LearningCalendar;
