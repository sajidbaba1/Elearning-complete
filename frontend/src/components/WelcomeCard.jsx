import { motion } from 'framer-motion';
import { Sparkles, GraduationCap, School, ShieldCheck } from 'lucide-react';

const WelcomeCard = ({ user, roleSpecificMessage, quickActions }) => {
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const getRoleTitle = () => {
        switch (user?.role) {
            case 'SUPER_ADMIN':
                return 'Platform Director';
            case 'ADMIN':
                return 'Administrator';
            case 'INSTRUCTOR':
                return 'Expert Instructor';
            case 'STUDENT':
                return 'Aspiring Scholar';
            default:
                return 'Member';
        }
    };

    const getRoleIcon = () => {
        switch (user?.role) {
            case 'INSTRUCTOR': return <School size={20} />;
            case 'STUDENT': return <GraduationCap size={20} />;
            default: return <ShieldCheck size={20} />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden p-8 md:p-12 bg-gradient-to-br from-primary to-secondary rounded-[2.5rem] text-white shadow-2xl shadow-primary/30 mb-10"
        >
            {/* Abstract background shapes */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-8 text-center lg:text-left">
                <div className="flex-1 space-y-4">
                    <div className="flex items-center justify-center lg:justify-start gap-2.5 opacity-90">
                        <Sparkles size={20} className="text-amber-300" />
                        <span className="text-sm font-bold tracking-widest uppercase">{getGreeting()},</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
                        {user?.fullName || (user?.firstname + ' ' + user?.lastname)}
                    </h1>

                    <div className="flex items-center justify-center lg:justify-start gap-2 py-1 px-4 bg-white/10 backdrop-blur-md rounded-full border border-white/20 w-fit mx-auto lg:mx-0">
                        {getRoleIcon()}
                        <span className="text-xs font-bold uppercase tracking-widest">{getRoleTitle()}</span>
                    </div>

                    {roleSpecificMessage && (
                        <p className="text-lg opacity-90 leading-relaxed max-w-xl">
                            {roleSpecificMessage}
                        </p>
                    )}
                </div>

                {quickActions && quickActions.length > 0 && (
                    <div className="flex flex-wrap justify-center lg:justify-end gap-3 max-w-sm">
                        {quickActions.map((action, idx) => (
                            <button
                                key={idx}
                                onClick={action.onClick}
                                className="flex items-center gap-3 px-6 py-3.5 bg-white/15 backdrop-blur-xl border border-white/20 text-white rounded-2xl font-bold text-sm hover:bg-white hover:text-primary transition-all duration-300 group active:scale-95"
                            >
                                {action.icon && <action.icon size={18} className="group-hover:rotate-12 transition-transform" />}
                                {action.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default WelcomeCard;
