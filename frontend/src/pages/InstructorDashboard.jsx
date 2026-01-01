import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import WelcomeCard from '../components/WelcomeCard';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Plus, BookOpen, DollarSign, Users, Clock, CheckCircle, XCircle, Trash2, Edit3, Image as ImageIcon, TrendingUp, BarChart3, ArrowUpRight, Play } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const InstructorDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', category: 'WEB_DEVELOPMENT', image: '', duration: '', lessons: '', highlights: ''
    });

    const fetchMyCourses = async () => {
        try {
            const response = await axios.get('/api/v1/courses/my');
            setCourses(response.data);
        } catch (error) { console.error(error); }
    };

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setFormData({ ...formData, image: reader.result });
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/v1/courses', formData);
            toast.success("Course submitted for review!");
            setIsModalOpen(false);
            fetchMyCourses();
            fetchMyCourses();
            setFormData({ name: '', description: '', price: '', category: 'WEB_DEVELOPMENT', image: '', duration: '', lessons: '', highlights: '' });
        } catch (error) { toast.error('Failed to add course'); }
    };

    const statsData = [
        { name: 'Mon', revenue: 400 },
        { name: 'Tue', revenue: 900 },
        { name: 'Wed', revenue: 600 },
        { name: 'Thu', revenue: 1400 },
        { name: 'Fri', revenue: 1100 },
        { name: 'Sat', revenue: 800 },
        { name: 'Sun', revenue: 1600 },
    ];

    const courseCategories = [
        "WEB_DEVELOPMENT", "DATA_SCIENCE", "UI_UX_DESIGN", "DIGITAL_MARKETING", "BUSINESS", "MOBILE_DEVELOPMENT", "CYBER_SECURITY", "ART_AND_DESIGN"
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="Instructor Studio" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <WelcomeCard
                    user={user}
                    roleSpecificMessage="Ready to share your knowledge? Create engaging courses, track your earnings, and inspire students worldwide."
                    quickActions={[
                        { label: 'Create Course', icon: Plus, onClick: () => setIsModalOpen(true) },
                        { label: 'Analytics', icon: BarChart3, onClick: () => navigate('/revenue') },
                        { label: 'My Students', icon: Users, onClick: () => { } },
                        { label: 'Wallet', icon: DollarSign, onClick: () => navigate('/wallet') }
                    ]}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <div className="lg:col-span-2 glass-card p-8">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight">Revenue Insights</h2>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Earnings this week</p>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 text-emerald-600 rounded-lg text-xs font-black">
                                <ArrowUpRight size={14} />
                                24% INCREASE
                            </div>
                        </div>
                        <div className="h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={statsData}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorRev)" strokeWidth={4} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="glass-card p-8 bg-gradient-to-br from-primary to-secondary text-white border-none shadow-xl shadow-primary/20">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Total Balance</p>
                            <h2 className="text-4xl font-black my-4">₹42,850.00</h2>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 backdrop-blur-md rounded-lg">
                                    <TrendingUp size={16} />
                                </div>
                                <p className="text-sm font-bold opacity-90">+₹5,200 today</p>
                            </div>
                        </div>

                        <div className="glass-card p-8">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Enrolled</p>
                                    <h2 className="text-2xl font-black mt-1">1,204</h2>
                                </div>
                                <div className="p-4 bg-primary/10 text-primary rounded-[1.5rem]">
                                    <Users size={24} />
                                </div>
                            </div>
                        </div>

                        <div className="glass-card p-8">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Active Courses</p>
                                    <h2 className="text-2xl font-black mt-1">{courses.filter(c => c.status === 'APPROVED').length}</h2>
                                </div>
                                <div className="p-4 bg-emerald-100 text-emerald-600 rounded-[1.5rem]">
                                    <Play size={24} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Maintained Courses</h2>
                        <p className="text-slate-400 text-sm font-medium">Manage your curriculum and content</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2 group">
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        Add New Course
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {courses.map(course => (
                        <motion.div key={course.id} whileHover={{ y: -5 }} className="glass-card overflow-hidden group">
                            <div className="relative h-48">
                                {course.image ? (
                                    <img src={course.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                        <BookOpen size={48} className="text-slate-300" />
                                    </div>
                                )}
                                <div className="absolute top-4 right-4">
                                    <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 backdrop-blur-md border ${course.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                        course.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                                            'bg-amber-500/10 text-amber-500 border-amber-500/20'
                                        }`}>
                                        {course.status === 'APPROVED' ? <CheckCircle size={12} /> : course.status === 'REJECTED' ? <XCircle size={12} /> : <Clock size={12} />}
                                        {course.status}
                                    </span>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-lg mb-1 line-clamp-1">{course.name}</h3>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{course.category}</span>
                                    </div>
                                    <p className="font-black text-primary text-xl">₹{course.price}</p>
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 line-clamp-2 italic">"{course.description}"</p>
                                <div className="flex gap-3">
                                    <button className="flex-1 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 font-bold text-sm tracking-tight flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors">
                                        <Edit3 size={16} /> Edit Details
                                    </button>
                                    <button className="p-3.5 rounded-2xl bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-[1000px] rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row"
                        >
                            <div className="flex-1 p-10 md:p-14 overflow-y-auto max-h-[90vh]">
                                <h2 className="text-3xl font-black mb-10 tracking-tight">Launch New Course</h2>
                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Course Title</label>
                                            <input name="name" onChange={handleChange} required placeholder="Ex: Master React.js 2024" className="input-field" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Course Fee (₹)</label>
                                            <input name="price" type="number" onChange={handleChange} required placeholder="499" className="input-field" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Duration (Hours)</label>
                                            <input name="duration" type="number" step="0.1" onChange={handleChange} required placeholder="12.5" className="input-field" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Total Lessons</label>
                                            <input name="lessons" type="number" onChange={handleChange} required placeholder="42" className="input-field" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Specialization</label>
                                        <select name="category" onChange={handleChange} className="input-field appearance-none">
                                            {courseCategories.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Curriculum Summary</label>
                                        <textarea name="description" onChange={handleChange} required className="input-field min-h-[100px] pt-4" placeholder="Briefly describe what students will master..." />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Key Highlights (One per line)</label>
                                        <textarea name="highlights" onChange={handleChange} className="input-field min-h-[100px] pt-4" placeholder="Full lifetime access&#10;Certificate of completion&#10;..." />
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500 hover:text-slate-700">Cancel</button>
                                        <button type="submit" className="flex-[2] btn-primary py-4 shadow-xl shadow-primary/30">Submit for Review</button>
                                    </div>
                                </form>
                            </div>

                            <div className="hidden md:flex w-[400px] bg-slate-50 dark:bg-slate-800/50 p-12 flex-col items-center justify-center border-l border-slate-100 dark:border-slate-800">
                                <div className="w-full aspect-[4/3] rounded-[2.5rem] bg-white dark:bg-slate-900 border-4 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center relative overflow-hidden group">
                                    {formData.image ? (
                                        <img src={formData.image} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-4 text-slate-400">
                                            <ImageIcon size={64} className="stroke-1" />
                                            <p className="text-xs font-bold uppercase tracking-widest">Preview Image</p>
                                        </div>
                                    )}
                                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <span className="px-6 py-3 bg-white text-black font-black text-xs rounded-full uppercase tracking-widest">Change Image</span>
                                        <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                                    </label>
                                </div>
                                <div className="mt-12 space-y-6 w-full">
                                    <h4 className="font-black text-sm uppercase tracking-widest text-primary italic">Quality Standards</h4>
                                    <ul className="space-y-4">
                                        {[
                                            "Clear and descriptive title",
                                            "High-resolution course cover",
                                            "Detailed syllabus overview",
                                            "Fair and competitive pricing"
                                        ].map((tip, i) => (
                                            <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-500">
                                                <CheckCircle size={16} className="text-emerald-500" />
                                                {tip}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InstructorDashboard;
