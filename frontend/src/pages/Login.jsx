import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Mail, Lock, Sparkles, GraduationCap, ArrowRight } from 'lucide-react';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isOtpMode, setIsOtpMode] = useState(false);
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { login, loginWithOtp } = useAuth();
    const { darkMode, toggleDarkMode } = useTheme();
    const navigate = useNavigate();

    const handleRedirect = () => {
        const role = localStorage.getItem('role');
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') navigate('/admin-dashboard');
        else if (role === 'INSTRUCTOR') navigate('/instructor-dashboard');
        else navigate('/student-dashboard');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (isOtpMode) {
                if (!otpSent) {
                    await axios.post('/api/v1/auth/send-otp', { email });
                    setOtpSent(true);
                } else {
                    await loginWithOtp(email, otp);
                    handleRedirect();
                }
            } else {
                await login(email, password);
                handleRedirect();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px]"></div>
            </div>

            <button
                onClick={toggleDarkMode}
                className="absolute top-8 right-8 p-3 rounded-2xl glass hover:scale-110 transition-transform active:scale-95 z-20"
            >
                {darkMode ? <Sun size={24} className="text-amber-400" /> : <Moon size={24} className="text-primary" />}
            </button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-[440px] glass-card p-10 z-10 relative"
            >
                <div className="text-center mb-10">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="inline-flex p-4 bg-gradient-to-br from-primary to-secondary rounded-[1.5rem] mb-6 shadow-xl shadow-primary/20 text-white"
                    >
                        <GraduationCap size={40} />
                    </motion.div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">Welcome Back</h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Continue your learning journey today</p>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl mb-8">
                    <button
                        onClick={() => { setIsOtpMode(false); setOtpSent(false); }}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${!isOtpMode ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        Password
                    </button>
                    <button
                        onClick={() => setIsOtpMode(true)}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${isOtpMode ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        Secure OTP
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                        <div className="relative group">
                            <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                            <input
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field pl-12"
                                required
                            />
                        </div>
                    </div>

                    {!isOtpMode ? (
                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Password</label>
                                <a href="#" className="text-xs font-bold text-primary hover:underline">Forgot?</a>
                            </div>
                            <div className="relative group">
                                <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field pl-12"
                                    required
                                />
                            </div>
                        </div>
                    ) : (
                        otpSent && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="space-y-2"
                            >
                                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest px-1">Verification Code</label>
                                <input
                                    type="text"
                                    placeholder="000000"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    className="w-full text-3xl font-black text-center tracking-[1rem] py-4 rounded-2xl border-2 border-primary/20 focus:border-primary outline-none bg-primary/5 text-primary placeholder:text-slate-300 transition-all"
                                    maxLength={6}
                                    required
                                />
                                <p className="text-center text-xs text-slate-400">Code sent to your email</p>
                            </motion.div>
                        )
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn-primary w-full py-4 mt-4 flex items-center justify-center gap-2 group shadow-xl shadow-primary/25"
                    >
                        {isLoading ? (
                            <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <span>{isOtpMode ? (otpSent ? 'Verify & Login' : 'Get Magic Code') : 'Sign In to Account'}</span>
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center pt-8 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                        New to E-Learn? <Link to="/register" className="text-primary font-bold hover:underline">Create an account</Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
