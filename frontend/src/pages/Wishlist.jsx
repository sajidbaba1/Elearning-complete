import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Heart, BookOpen, Star, Trash2, ArrowRight, Sparkles, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Wishlist = () => {
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWishlist = async () => {
        try {
            const res = await axios.get('/api/v1/favorites');
            setWishlist(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const handleRemove = async (courseId) => {
        try {
            await axios.post(`/api/v1/favorites/${courseId}`);
            setWishlist(wishlist.filter(c => c.id !== courseId));
            toast.success("Removed from wishlist");
        } catch (error) {
            toast.error("Process failed");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="My Collection" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                <header className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
                    <div>
                        <h1 className="text-4xl font-black italic tracking-tighter mb-2">My Wishlist</h1>
                        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">The knowledge path you've architected</p>
                    </div>
                    <div className="px-6 py-2 rounded-2xl bg-primary text-white font-black text-xs tracking-widest shadow-xl shadow-primary/20">
                        {wishlist.length} {wishlist.length === 1 ? 'COURSE' : 'COURSES'} SAVED
                    </div>
                </header>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => <div key={i} className="h-[450px] rounded-[3rem] bg-slate-100 dark:bg-slate-900 animate-pulse" />)}
                    </div>
                ) : wishlist.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-24 text-center glass-card border-none shadow-2xl shadow-black/5 flex flex-col items-center"
                    >
                        <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-10 text-slate-300">
                            <Heart size={48} className="stroke-1" />
                        </div>
                        <h2 className="text-3xl font-black mb-4">Your bookshelf is empty</h2>
                        <p className="text-slate-400 font-medium mb-12 max-w-sm">Star the courses that inspire you and build your perfect learning roadmap.</p>
                        <Link to="/student-dashboard" className="btn-primary py-4 px-10 flex items-center gap-2 group">
                            Start Exploring <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        <AnimatePresence>
                            {wishlist.map(course => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    key={course.id}
                                    className="glass-card p-0 overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all"
                                >
                                    <div className="h-[240px] relative overflow-hidden">
                                        {course.image ? (
                                            <img src={course.image} alt={course.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-7xl italic font-black text-primary/30">
                                                {course.name?.[0] || '?'}
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <button
                                            onClick={() => handleRemove(course.id)}
                                            className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/90 backdrop-blur-md shadow-xl flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all transform hover:rotate-12 active:scale-90 z-20"
                                        >
                                            <Trash2 size={24} className="stroke-[2.5]" />
                                        </button>

                                        <div className="absolute bottom-6 left-6">
                                            <span className="px-3 py-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/20 text-[10px] font-black uppercase text-white tracking-widest">
                                                {course.category}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-8">
                                        <div className="flex justify-between items-start mb-6">
                                            <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2">{course.name}</h3>
                                            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 text-primary">
                                                <Star size={12} className="fill-current" />
                                                <span className="text-[10px] font-black">4.9</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 mb-10 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                                            <div className="flex items-center gap-2">
                                                <Clock size={14} className="text-primary" />
                                                <span>12.5h Content</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Users size={14} className="text-primary" />
                                                <span>{course.enrollmentCount || 0} Students</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-8 border-t border-slate-100 dark:border-slate-800">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tuition Fee</p>
                                                <p className="text-2xl font-black text-primary italic">₹{course.price.toLocaleString()}</p>
                                            </div>
                                            <Link to="/student-dashboard" className="px-8 py-3.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black text-xs uppercase tracking-widest shadow-xl shadow-black/10 hover:scale-[1.05] transition-transform">
                                                Enroll
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;
