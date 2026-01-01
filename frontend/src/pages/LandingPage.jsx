import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Users, GraduationCap, Shield, BookOpen, Sparkles, Code, Palette, Megaphone, Camera, Music, Globe } from 'lucide-react';
import { useState, useEffect } from 'react';

const LandingPage = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    const heroImages = [
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200',
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200',
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200'
    ];

    const popularCategories = [
        { icon: <Code />, name: 'Development', desc: 'Master coding in Python, JS, React and more' },
        { icon: <Palette />, name: 'Design', desc: 'Learn UI/UX, Graphic design and Illustration' },
        { icon: <Megaphone />, name: 'Marketing', desc: 'Digital marketing, SEO and social media' },
        { icon: <Camera />, name: 'Photography', desc: 'Professional editing and camera skills' },
        { icon: <Music />, name: 'Music', desc: 'Theory, Instruments and Production' },
        { icon: <Globe />, name: 'Languages', desc: 'Spanish, French, Japanese and more' }
    ];

    const testimonials = [
        { name: 'Sajid Baba', role: 'Software Engineer', text: 'This platform transformed my career. The project-based learning is exceptional.' },
        { name: 'Sarah Jenkins', role: 'UI Designer', text: 'The instructors here are top-tier. I learned more in 3 months than I did in 4 years of college.' },
        { name: 'David Chen', role: 'Marketing Specialist', text: 'Incredibly intuitive interface and high-quality content. Worth every penny.' }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroImages.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
            {/* Navigation (Transparent) */}
            <nav className="absolute top-0 left-0 right-0 z-50 flex justify-between items-center px-8 md:px-16 py-8">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
                        <GraduationCap className="text-primary" size={24} />
                    </div>
                    <span className="text-white text-2xl font-black italic tracking-tighter">E-LEARN</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="px-6 py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-sm hover:bg-white/20 transition-all">Sign In</Link>
                    <Link to="/register" className="px-6 py-2.5 rounded-xl bg-white text-primary font-bold text-sm shadow-xl shadow-black/10 hover:scale-105 transition-transform active:scale-95">Enroll Now</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative h-screen min-h-[700px] overflow-hidden">
                {heroImages.map((img, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ scale: 1.1 }}
                        animate={{
                            opacity: currentSlide === idx ? 1 : 0,
                            scale: currentSlide === idx ? 1 : 1.1
                        }}
                        transition={{ duration: 1.5 }}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${img})` }}
                    />
                ))}

                <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-secondary/80 backdrop-blur-[2px]" />

                <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-4xl"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white text-[10px] font-black uppercase tracking-[0.2em] mb-8">
                            <Sparkles size={14} className="text-amber-300" />
                            Accelerate Your Future
                        </div>
                        <h1 className="text-5xl md:text-8xl font-black text-white mb-6 tracking-tighter leading-[0.9]">
                            Master Skills that<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-white italic">Define Careers</span>
                        </h1>
                        <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 font-medium">
                            Gain access to over 5,000+ top-rated courses taught by world-class industry experts. Start your learning journey today.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link to="/register" className="w-full sm:w-auto px-10 py-5 rounded-2xl bg-white text-primary text-lg font-black shadow-2xl shadow-black/20 hover:scale-105 transition-transform active:scale-95 flex items-center justify-center gap-2">
                                Start Learning Now <ArrowRight size={22} />
                            </Link>
                            <button className="w-full sm:w-auto px-10 py-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white text-lg font-black hover:bg-white/20 transition-all">
                                Explore Categories
                            </button>
                        </div>
                    </motion.div>
                </div>

                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
                    {heroImages.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentSlide(idx)}
                            className={`h-1.5 transition-all duration-500 rounded-full ${currentSlide === idx ? 'w-12 bg-white' : 'w-3 bg-white/30'}`}
                        />
                    ))}
                </div>
            </section>

            {/* Stats Header */}
            <div className="relative z-10 -mt-20 max-w-6xl mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-[2.5rem] bg-white dark:bg-slate-900 shadow-2xl shadow-black/10 border border-slate-100 dark:border-slate-800">
                    {[
                        { label: 'Learners', val: '2.5M+', color: 'text-blue-500' },
                        { label: 'Courses', val: '500k+', color: 'text-purple-500' },
                        { label: 'Instructors', val: '12k+', color: 'text-emerald-500' },
                        { label: 'Reviews', val: '4.9/5', color: 'text-amber-500' }
                    ].map((stat, i) => (
                        <div key={i} className="text-center py-6 border-r last:border-0 border-slate-100 dark:border-slate-800">
                            <h4 className={`text-2xl md:text-3xl font-black ${stat.color}`}>{stat.val}</h4>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Categories Section */}
            <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight uppercase italic">Top Fields</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-[0.2em]">What do you want to master today?</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {popularCategories.map((cat, idx) => (
                        <motion.div
                            key={idx}
                            whileHover={{ y: -10 }}
                            className="p-10 rounded-[2.5rem] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 group hover:shadow-2xl hover:shadow-primary/10 transition-all"
                        >
                            <div className="w-16 h-16 rounded-[1.5rem] bg-white dark:bg-slate-800 flex items-center justify-center text-primary shadow-xl mb-8 group-hover:scale-110 transition-transform">
                                {cat.icon}
                            </div>
                            <h3 className="text-2xl font-black mb-4">{cat.name}</h3>
                            <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{cat.desc}</p>
                            <button className="mt-8 flex items-center gap-2 text-primary font-black uppercase text-xs tracking-widest hover:gap-4 transition-all opacity-0 group-hover:opacity-100">
                                Explore Skills <ArrowRight size={16} />
                            </button>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Feature Section */}
            <section className="py-24 bg-slate-950 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 blur-[150px] rounded-full" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/20 blur-[150px] rounded-full" />

                <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div>
                        <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">The E-LEARN Advantage</span>
                        <h2 className="text-4xl md:text-6xl font-black text-white mt-6 mb-10 leading-tight">Learn at your own pace,<br />anywhere in the world.</h2>

                        <div className="space-y-8">
                            {[
                                { icon: <Shield />, title: 'University Accredited', desc: 'Certificates recognized by top companies and global institutions.' },
                                { icon: <Users />, title: 'Global Community', desc: 'Interact with peers from over 190 countries in our active forums.' },
                                { icon: <BookOpen />, title: 'Lifetime Access', desc: 'Buy once, learn forever. Revisit content any time you need it.' }
                            ].map((f, i) => (
                                <div key={i} className="flex gap-6 group">
                                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-xl">
                                        {f.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-xl font-bold text-white mb-2">{f.title}</h4>
                                        <p className="text-slate-400 text-sm font-medium leading-relaxed">{f.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <img
                            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800"
                            className="rounded-[3rem] shadow-2xl relative z-10 border-8 border-white/5"
                            alt="Learning"
                        />
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/30 rounded-full blur-3xl" />
                        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-secondary/30 rounded-full blur-3xl" />
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight uppercase italic text-primary">Voices of Success</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-[0.2em]">Join millions of successful graduates</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((t, idx) => (
                        <div key={idx} className="p-12 rounded-[3rem] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 italic relative overflow-hidden group">
                            <Star className="text-amber-400 absolute top-8 right-8 opacity-20 group-hover:opacity-100 transition-opacity" size={40} fill="currentColor" />
                            <p className="text-lg text-slate-600 dark:text-slate-300 leading-chill mb-10 font-medium relative z-10">"{t.text}"</p>
                            <div className="flex items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-8">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black">{t.name[0]}</div>
                                <div>
                                    <h4 className="font-black text-sm">{t.name}</h4>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{t.role}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 px-4">
                <div className="max-w-5xl mx-auto p-12 md:p-20 rounded-[4rem] bg-gradient-to-br from-primary to-secondary text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="relative z-10"
                    >
                        <h2 className="text-4xl md:text-7xl font-black text-white mb-6 tracking-tighter italic">Ready to Level Up?</h2>
                        <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-10">
                            Join over 2,500,000 learners and start mastering the skills of tomorrow, today.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link to="/register" className="w-full sm:w-auto px-12 py-5 rounded-2xl bg-white text-primary text-xl font-black shadow-2xl hover:scale-105 transition-transform">Get Started Free</Link>
                            <Link to="/register" className="w-full sm:w-auto px-12 py-5 rounded-2xl bg-primary/20 backdrop-blur-md border border-white/30 text-white text-xl font-black hover:bg-white/10 transition-all">View Our Plans</Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-slate-100 dark:border-slate-800 text-center">
                <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg">
                        <GraduationCap className="text-white" size={18} />
                    </div>
                    <span className="text-slate-800 dark:text-white text-xl font-black italic tracking-tighter">E-LEARN</span>
                </div>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">© 2024 E-LEARNING INNOVATIONS. ALL RIGHTS RESERVED WORLDWIDE.</p>
                <div className="flex justify-center gap-8 mt-8 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                    <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
                    <a href="#" className="hover:text-primary transition-colors">Help Center</a>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
