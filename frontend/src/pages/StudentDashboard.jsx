import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import WelcomeCard from '../components/WelcomeCard';
import CourseCarousel from '../components/CourseCarousel';
import CourseDetailModal from '../components/CourseDetailModal';
import ReviewModal from '../components/ReviewModal';
import LearningCalendar from '../components/LearningCalendar';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { usePayment } from '../context/PaymentContext';
import { Search, Heart, Calendar as CalendarIcon, Star, BookOpen, DollarSign, Plus, PlayCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('explore');
    const [courses, setCourses] = useState([]);
    const [myEnrollments, setMyEnrollments] = useState([]);
    const [favorites, setFavorites] = useState(new Set());
    const [search, setSearch] = useState('');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedEnrollment, setSelectedEnrollment] = useState(null);

    // Modal states
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);

    useEffect(() => {
        fetchCourses();
        fetchFavorites();
        if (activeTab === 'my-courses' || activeTab === 'calendar') {
            fetchMyEnrollments();
        }
    }, [activeTab]);

    const fetchCourses = async () => {
        try {
            const response = await axios.get('/api/v1/courses');
            setCourses(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchFavorites = async () => {
        try {
            const res = await axios.get('/api/v1/favorites');
            setFavorites(new Set(res.data.map(s => s.id)));
        } catch (error) {
            console.error(error);
        }
    };

    const fetchMyEnrollments = async () => {
        try {
            const response = await axios.get('/api/v1/enrollments/my');
            setMyEnrollments(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const toggleFavorite = async (e, id) => {
        e.stopPropagation();
        try {
            const res = await axios.post(`/api/v1/favorites/${id}`);
            if (res.data.status) {
                setFavorites(new Set([...favorites, id]));
                toast.success("Added to My List!");
            } else {
                const newFavorites = new Set(favorites);
                newFavorites.delete(id);
                setFavorites(newFavorites);
                toast.success("Removed from My List");
            }
        } catch (error) {
            toast.error("Action failed");
        }
    };

    const handleCourseClick = (course) => {
        setSelectedCourse(course);
        setIsDetailsModalOpen(true);
    };

    const handleEnrollNow = (course) => {
        setSelectedCourse(course);
        setIsEnrollmentModalOpen(true);
    };

    const handleEnrollmentSubmit = async (paymentId = 'WALLET') => {
        const toastId = toast.loading('Processing enrollment...');

        try {
            await axios.post('/api/v1/enrollments', {
                courseId: selectedCourse.id,
                totalAmount: selectedCourse.price
            });

            toast.success('Successfully Enrolled!', { id: toastId });
            setIsEnrollmentModalOpen(false);
            fetchMyEnrollments();
            setActiveTab('my-courses');
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Enrollment failed';
            if (msg.toLowerCase().includes('insufficient')) {
                toast.error('Insufficient Wallet Balance!', { id: toastId });
                setTimeout(() => navigate('/wallet'), 2000);
            } else {
                toast.error(msg, { id: toastId });
            }
        }
    };

    const filteredCourses = courses.filter(s =>
        (s.name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (s.category?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (s.instructorName?.toLowerCase() || '').includes(search.toLowerCase())
    );

    const quickActions = [
        { label: 'Explore', icon: Search, onClick: () => setActiveTab('explore') },
        { label: 'My Learning', icon: BookOpen, onClick: () => setActiveTab('my-courses') },
        { label: 'Wishlist', icon: Heart, onClick: () => navigate('/favorites') },
        { label: 'Wallet', icon: DollarSign, onClick: () => navigate('/wallet') }
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="E-Learn" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <WelcomeCard
                    user={user}
                    roleSpecificMessage="Ready to master a new skill? Browse our top courses and start learning today."
                    quickActions={quickActions}
                />

                {/* Tabs */}
                <div className="flex gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
                    {['explore', 'my-courses', 'calendar'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-8 py-4 text-sm font-bold capitalize transition-all border-b-2 whitespace-nowrap ${activeTab === tab
                                ? 'border-primary text-primary'
                                : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            {tab.replace('-', ' ')}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="pb-20">
                    {activeTab === 'explore' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                            {/* Search */}
                            <div className="relative max-w-2xl group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search for courses, categories, or instructors..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="input-field pl-12 py-4 shadow-sm"
                                />
                            </div>

                            {/* Featured */}
                            <section>
                                <div className="flex justify-between items-end mb-6">
                                    <h2 className="text-2xl font-bold tracking-tight">Trending Courses</h2>
                                    <button className="text-sm font-bold text-primary hover:underline">View All</button>
                                </div>
                                <CourseCarousel courses={courses.slice(0, 10)} onCourseClick={handleCourseClick} />
                            </section>

                            {/* All Courses Grid */}
                            <section>
                                <h2 className="text-2xl font-bold tracking-tight mb-6">All Courses</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {filteredCourses.map(course => (
                                        <motion.div
                                            key={course.id}
                                            whileHover={{ y: -8 }}
                                            onClick={() => handleCourseClick(course)}
                                            className="glass-card overflow-hidden group cursor-pointer"
                                        >
                                            <div className="relative h-48 overflow-hidden">
                                                {course.image ? (
                                                    <img src={course.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-5xl">
                                                        🎓
                                                    </div>
                                                )}
                                                <button
                                                    onClick={(e) => toggleFavorite(e, course.id)}
                                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
                                                >
                                                    <Heart size={18} fill={favorites.has(course.id) ? '#8b5cf6' : 'none'} className={favorites.has(course.id) ? 'text-primary' : 'text-slate-400'} />
                                                </button>
                                                <div className="absolute bottom-4 left-4">
                                                    <span className="px-3 py-1 rounded-lg bg-white/90 dark:bg-slate-800/90 text-[10px] font-bold uppercase tracking-widest text-primary shadow-sm border border-primary/20">
                                                        {course.category}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="p-6">
                                                <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">{course.name}</h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">By {course.instructorName}</p>

                                                <div className="flex items-center gap-1 mb-6">
                                                    <Star size={14} className="text-amber-400 fill-amber-400" />
                                                    <span className="text-sm font-bold">{course.averageRating?.toFixed(1) || '0.0'}</span>
                                                    <span className="text-xs text-slate-400 font-medium">({course.reviewCount || 0} reviews)</span>
                                                </div>

                                                <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800">
                                                    <div>
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Investment</span>
                                                        <span className="text-xl font-black text-primary">₹{course.price}</span>
                                                    </div>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleEnrollNow(course); }}
                                                        className="px-5 py-2.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white font-bold text-sm transition-all active:scale-95"
                                                    >
                                                        Enroll Now
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </section>
                        </motion.div>
                    )}

                    {activeTab === 'my-courses' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 className="text-2xl font-bold tracking-tight mb-8">My Learning Path</h2>
                            {myEnrollments.length === 0 ? (
                                <div className="glass-card p-20 text-center space-y-4">
                                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-4xl">📚</div>
                                    <p className="text-slate-500 font-medium text-lg">Your learning library is empty.</p>
                                    <button onClick={() => setActiveTab('explore')} className="btn-primary">Start Exploring</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {myEnrollments.map(enrollment => (
                                        <div key={enrollment.id} className="glass-card group hover:shadow-2xl transition-all border-l-4 border-primary">
                                            <div className="p-6">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div>
                                                        <h3 className="font-bold text-lg mb-1 leading-tight">{enrollment.courseTitle}</h3>
                                                        <p className="text-xs text-slate-400 font-medium">Joined {new Date(enrollment.enrollmentDate).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${enrollment.status === 'COMPLETED' ? 'bg-green-100 text-green-600' : 'bg-primary/10 text-primary animate-pulse'}`}>
                                                        {enrollment.status}
                                                    </span>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <div className="h-full bg-primary w-[45%]" />
                                                    </div>
                                                    <div className="flex justify-between text-xs font-bold text-slate-500">
                                                        <span>Progress: 45%</span>
                                                        <span>12/30 Lessons</span>
                                                    </div>
                                                </div>

                                                <div className="flex gap-4 mt-8">
                                                    <button className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 group">
                                                        <PlayCircle size={18} /> Continue
                                                    </button>
                                                    <button
                                                        onClick={() => { setSelectedEnrollment(enrollment); setIsReviewModalOpen(true); }}
                                                        className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 transition-colors"
                                                    >
                                                        <Star size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {activeTab === 'calendar' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 className="text-2xl font-bold tracking-tight mb-8">Learning Calendar</h2>
                            <div className="glass-card p-0 overflow-hidden">
                                <LearningCalendar />
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>

            <CourseDetailModal
                course={selectedCourse}
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
            />

            <ReviewModal
                item={selectedEnrollment}
                type="COURSE"
                isOpen={isReviewModalOpen}
                onClose={() => setIsReviewModalOpen(false)}
                onSuccess={() => {
                    fetchMyEnrollments();
                    setIsReviewModalOpen(false);
                }}
            />

            {/* Enrollment Confirmation Modal */}
            <AnimatePresence>
                {isEnrollmentModalOpen && selectedCourse && (
                    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md" onClick={() => setIsEnrollmentModalOpen(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-slate-900 w-full max-w-[450px] rounded-[2.5rem] overflow-hidden shadow-2xl"
                        >
                            <div className="bg-gradient-to-br from-primary to-secondary p-8 text-white relative">
                                <h3 className="text-2xl font-bold mb-2">Enrollment Confirmation</h3>
                                <p className="text-white/80 text-sm">You are about to join a great course!</p>
                            </div>
                            <div className="p-8">
                                <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl mb-8 border border-slate-100 dark:border-slate-700">
                                    <h4 className="font-bold text-lg mb-1">{selectedCourse.title}</h4>
                                    <span className="text-primary font-black text-2xl">₹{selectedCourse.price}</span>
                                </div>
                                <div className="flex gap-4">
                                    <button onClick={() => setIsEnrollmentModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500 hover:text-slate-700">Cancel</button>
                                    <button onClick={() => handleEnrollmentSubmit()} className="flex-[2] btn-primary py-4 shadow-lg shadow-primary/30">
                                        Confirm & Pay
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StudentDashboard;
