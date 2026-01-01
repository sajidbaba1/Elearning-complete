import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Clock, DollarSign, Star, User, BookOpen, GraduationCap, PlayCircle, Users, CheckCircle2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

const CourseDetailModal = ({ course, isOpen, onClose }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && course) {
            fetchReviews();
        }
    }, [isOpen, course]);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`/api/v1/reviews/course/${course.id}`);
            setReviews(res.data);
        } catch (error) {
            console.error('Failed to fetch reviews', error);
        } finally {
            setLoading(false);
        }
    };

    if (!course) return null;

    const averageRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;

    const highlights = course.highlights ? course.highlights.split('\n') : [
        "Full lifetime access",
        "Certificate of completion"
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-md overflow-y-auto p-4 py-8"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 30 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-slate-900 w-full max-w-[900px] max-h-[90vh] overflow-y-auto rounded-[2.5rem] shadow-2xl relative no-scrollbar my-auto"
                    >
                        {/* Header Image Section */}
                        <div className="relative h-[250px] md:h-[350px] overflow-hidden">
                            {course.image ? (
                                <img src={course.image} alt={course.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-7xl">
                                    🎓
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white transition-all z-20"
                            >
                                <X size={24} />
                            </button>

                            <div className="absolute bottom-8 left-8 right-8 text-white">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="px-3 py-1 rounded-lg bg-primary text-[10px] font-bold uppercase tracking-widest">{course.category}</span>
                                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 backdrop-blur-md">
                                        <Star size={12} className="fill-amber-400 text-amber-400" />
                                        <span className="text-xs font-bold">{averageRating}</span>
                                    </div>
                                </div>
                                <h2 className="text-2xl md:text-4xl font-black mb-2 line-clamp-2 leading-tight">{course.name}</h2>
                                <p className="text-white/80 font-medium">By {course.instructorName}</p>
                            </div>
                        </div>

                        <div className="p-8 md:p-12">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                {/* Main Content */}
                                <div className="lg:col-span-2 space-y-10">
                                    <section>
                                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                            <BookOpen className="text-primary" size={24} />
                                            Course Overview
                                        </h3>
                                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                            {course.description || "In this course, you will learn the fundamental principles and advanced techniques. Designed for both beginners and experts, it provides hands-on projects and deep theoretical insights to help you master the subject."}
                                        </p>
                                    </section>

                                    <section>
                                        <h3 className="text-xl font-bold mb-6 italic">What you'll learn</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {highlights.map((item, i) => (
                                                <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                                                    <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>

                                    <section>
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="text-xl font-bold italic">Student Feedbacks</h3>
                                            <span className="text-xs font-bold text-primary uppercase tracking-widest">{reviews.length} Reviews</span>
                                        </div>

                                        {loading ? (
                                            <div className="p-10 text-center animate-pulse text-slate-400 font-bold uppercase tracking-widest">Loading...</div>
                                        ) : reviews.length > 0 ? (
                                            <div className="space-y-4">
                                                {reviews.map((review) => (
                                                    <div key={review.id} className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                                                        <div className="flex justify-between items-center mb-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-primary font-bold">
                                                                    {review.studentName?.charAt(0) || <User size={18} />}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-sm">{review.studentName}</p>
                                                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Verified Learner</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex gap-0.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star key={i} size={10} fill={i < review.rating ? '#8b5cf6' : 'none'} className={i < review.rating ? 'text-primary' : 'text-slate-300'} />
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed italic">"{review.comment}"</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-12 text-center bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
                                                <p className="text-slate-400 font-medium">No reviews yet for this course.</p>
                                            </div>
                                        )}
                                    </section>
                                </div>

                                {/* Sidebar / Action Card */}
                                <div className="space-y-6">
                                    <div className="p-8 sticky top-0 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
                                        <div className="mb-6">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Lifetime Access</span>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-4xl font-black text-primary">₹{course.price}</span>
                                                <span className="text-slate-400 line-through text-sm font-bold">₹{Math.round(course.price * 1.5)}</span>
                                            </div>
                                        </div>

                                        <div className="space-y-3 mb-8">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 font-medium">Duration</span>
                                                <span className="font-bold">{course.duration ? `${course.duration} Hours` : 'Self-paced'}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 font-medium">Lessons</span>
                                                <span className="font-bold">{course.lessons ? `${course.lessons} Modules` : 'TBD'}</span>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-500 font-medium">Students</span>
                                                <span className="font-bold">{course.enrollmentCount || 102} Enrolled</span>
                                            </div>
                                        </div>

                                        <button className="w-full py-4 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform active:scale-95 mb-4">
                                            Enroll Now
                                        </button>
                                        <button className="w-full py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                            Add to Wishlist
                                        </button>

                                        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-6">30-Day Money-Back Guarantee</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default CourseDetailModal;
