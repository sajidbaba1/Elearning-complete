import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Users, GraduationCap, School, Megaphone } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const BroadcastModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        targetAudience: 'ALL',
        message: '',
        title: ''
    });
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.message) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            setSending(true);
            await axios.post('/api/v1/notifications/broadcast', formData);
            toast.success('Broadcast sent successfully!');
            onClose();
            setFormData({ targetAudience: 'ALL', message: '', title: '' });
        } catch (error) {
            toast.error('Failed to send broadcast');
        } finally {
            setSending(false);
        }
    };

    const audiences = [
        { value: 'ALL', label: 'Ecosystem', icon: Users, desc: 'Entire platform' },
        { value: 'STUDENT', label: 'Scholars', icon: GraduationCap, desc: 'All students' },
        { value: 'INSTRUCTOR', label: 'Faculties', icon: School, desc: 'All instructors' }
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md" onClick={onClose}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-slate-900 w-full max-w-[650px] rounded-[3rem] p-10 md:p-14 shadow-2xl relative"
                    >
                        <div className="flex justify-between items-center mb-10">
                            <h2 className="text-3xl font-black flex items-center gap-3 italic">
                                <Megaphone size={32} className="text-primary" />
                                Station Broadcast
                            </h2>
                            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-10">
                            {/* Target Audience */}
                            <div className="space-y-4">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] px-1">Target Frequency</label>
                                <div className="grid grid-cols-3 gap-4">
                                    {audiences.map((audience) => (
                                        <button
                                            key={audience.value}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, targetAudience: audience.value })}
                                            className={`p-6 rounded-[2rem] text-center transition-all border-4 flex flex-col items-center gap-2 group ${formData.targetAudience === audience.value
                                                    ? 'bg-primary/5 border-primary shadow-lg shadow-primary/10'
                                                    : 'bg-slate-50 dark:bg-slate-800/50 border-transparent hover:bg-slate-100'
                                                }`}
                                        >
                                            <audience.icon
                                                size={32}
                                                className={`transition-colors ${formData.targetAudience === audience.value ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600'}`}
                                            />
                                            <p className={`text-xs font-black uppercase tracking-widest ${formData.targetAudience === audience.value ? 'text-primary' : 'text-slate-500'}`}>
                                                {audience.label}
                                            </p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] px-1">Announcement Title</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="e.g. Platform Maintenance Scheduled"
                                        required
                                        className="input-field py-4 font-bold"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] px-1">Detailed Transmission</label>
                                    <textarea
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="Type your official announcement here..."
                                        rows={5}
                                        required
                                        className="input-field min-h-[160px] pt-4 leading-relaxed font-medium"
                                    />
                                    <div className="flex justify-end pt-1">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{formData.message.length} CHARACTERS LOGGED</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={sending}
                                    className="flex-1 py-4 font-bold text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-50"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="flex-[2] btn-primary py-4 shadow-xl shadow-primary/30 flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                                >
                                    <Send size={20} className={sending ? 'animate-ping' : ''} />
                                    {sending ? 'TRANSMITTING...' : 'INITIATE BROADCAST'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default BroadcastModal;
