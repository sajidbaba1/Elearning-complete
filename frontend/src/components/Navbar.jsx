import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Heart, MessageSquare, Wallet, User, LogOut, Settings, Sun, Moon, Home, Sparkles, Shield, Menu, X, BookOpen, GraduationCap } from 'lucide-react';
import axios from 'axios';
import SettingsModal from './SettingsModal';

const Navbar = ({ title = "E-Learn" }) => {
    const { user, logout } = useAuth();
    const { darkMode, toggleDarkMode } = useTheme();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('/api/v1/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await axios.put(`/api/v1/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 10000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const navItems = [
        { to: "/student-dashboard", label: "Courses", icon: BookOpen },
        user?.role === 'STUDENT' && { to: "/favorites", label: "My List", icon: Heart },
        (user?.role === 'STUDENT' || user?.role === 'INSTRUCTOR') && { to: "/chat", label: "Messages", icon: MessageSquare },
        (user?.role === 'STUDENT' || user?.role === 'INSTRUCTOR') && { to: "/wallet", label: "Wallet", icon: Wallet },
        (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && { to: "/admin-dashboard", label: "Admin", icon: Settings },
        user?.role === 'SUPER_ADMIN' && { to: "/manage-admins", label: "Staff", icon: Shield }
    ].filter(Boolean);

    return (
        <>
            <nav className="glass sticky top-0 z-[100] h-[72px] flex items-center px-4 md:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70">
                <div className="flex items-center gap-3 mr-auto">
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 text-slate-700 dark:text-slate-200"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
                            <GraduationCap size={24} />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hidden sm:block">
                            {title}
                        </h1>
                    </Link>
                </div>

                <div className="hidden md:flex items-center gap-2 mx-6">
                    {navItems.map(item => (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${location.pathname === item.to
                                ? 'bg-primary text-white shadow-md'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                        >
                            <item.icon size={18} />
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                    <button
                        onClick={toggleDarkMode}
                        className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:scale-110 transition-transform"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setIsNotifOpen(!isNotifOpen)}
                            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 relative group"
                        >
                            <Bell size={20} className="group-hover:rotate-12 transition-transform" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold border-2 border-white dark:border-slate-900">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        <AnimatePresence>
                            {isNotifOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-0 top-full mt-3 w-80 max-h-[450px] overflow-y-auto z-[110] glass-card p-4 space-y-3"
                                >
                                    <h3 className="text-sm font-bold border-b border-slate-100 dark:border-slate-800 pb-2">Notifications</h3>
                                    {notifications.length === 0 ? (
                                        <p className="text-sm text-center py-4 text-slate-400">No new notifications</p>
                                    ) : (
                                        notifications.map(n => (
                                            <div
                                                key={n.id}
                                                onClick={() => markAsRead(n.id)}
                                                className={`p-3 rounded-xl cursor-pointer transition-colors ${n.read ? 'opacity-60' : 'bg-primary/10 dark:bg-primary/20 border border-primary/20'}`}
                                            >
                                                <p className="text-sm font-medium">{n.message}</p>
                                                <span className="text-[10px] text-slate-400 mt-1 block uppercase">
                                                    {new Date(n.createdAt).toLocaleTimeString()}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="relative">
                        <div
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                        >
                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-primary/30">
                                {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <User size={24} />}
                            </div>
                        </div>

                        <AnimatePresence>
                            {isMenuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="absolute right-0 top-full mt-3 w-64 glass-card p-2 z-[110]"
                                >
                                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 mb-2">
                                        <p className="font-bold text-sm truncate">{user?.firstname} {user?.lastname}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                                        <span className="mt-2 inline-block px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">
                                            {user?.role}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => { setIsSettingsOpen(true); setIsMenuOpen(false); }}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm font-medium"
                                    >
                                        <Settings size={18} /> Settings
                                    </button>
                                    <button
                                        onClick={() => logout()}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors text-sm font-bold"
                                    >
                                        <LogOut size={18} /> Logout
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </nav>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

            {/* Mobile Sidebar */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <div className="fixed inset-0 z-[1000] flex md:hidden">
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="w-[280px] h-full bg-white dark:bg-slate-900 shadow-2xl relative z-[1001] flex flex-col p-6"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                                        <GraduationCap size={24} />
                                    </div>
                                    <span className="font-bold text-xl">{title}</span>
                                </div>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-2 flex-grow">
                                {navItems.map(item => (
                                    <Link
                                        key={item.to}
                                        to={item.to}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${location.pathname === item.to
                                            ? 'bg-primary text-white font-bold'
                                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                            }`}
                                    >
                                        <item.icon size={22} />
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                                <button
                                    onClick={() => logout()}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl bg-red-50 text-red-600 dark:bg-red-900/20 font-bold"
                                >
                                    <LogOut size={22} /> Logout
                                </button>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm z-[1000]"
                        />
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
