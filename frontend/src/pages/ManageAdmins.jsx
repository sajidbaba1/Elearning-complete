import { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Shield, ShieldOff, Trash2, Mail, Calendar, Search, X, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);

    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        role: 'ADMIN'
    });

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const res = await axios.get('/api/v1/users/admins');
            setAdmins(res.data);
        } catch (error) {
            toast.error("Failed to fetch administrative records");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await axios.patch(`/api/v1/users/${id}/toggle-status`);
            setAdmins(admins.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
            toast.success("Security status toggled");
        } catch (error) {
            toast.error("Toggle operation failed");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("FATAL: Revoke all access and delete user?")) return;
        try {
            await axios.delete(`/api/v1/users/${id}`);
            setAdmins(admins.filter(a => a.id !== id));
            toast.success("Identity purged");
        } catch (error) {
            toast.error("Deletion rejected");
        }
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/v1/users', formData);
            setAdmins([...admins, res.data]);
            setIsAddingModalOpen(false);
            setFormData({ firstname: '', lastname: '', email: '', password: '', role: 'ADMIN' });
            toast.success("New Administrative Node Created");
        } catch (error) {
            toast.error("Authorization flow failed");
        }
    };

    const filteredAdmins = admins.filter(a =>
        `${a.firstname} ${a.lastname}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="Governance Console" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter mb-4">Board of Directors</h1>
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-[0.2em]">Manage high-level platform authorities and access protocols</p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <div className="relative group flex-1 sm:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                placeholder="Scan Registry..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-field pl-12 py-3.5 shadow-sm text-sm"
                            />
                        </div>
                        <button
                            onClick={() => setIsAddingModalOpen(true)}
                            className="btn-primary px-8 py-3.5 flex items-center justify-center gap-3 shadow-xl shadow-primary/30 active:scale-95 transition-all"
                        >
                            <UserPlus size={20} /> Deploy New Admin
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AnimatePresence>
                        {loading ? (
                            [1, 2, 3].map(i => <div key={i} className="h-64 rounded-[3rem] bg-slate-100 dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800" />)
                        ) : filteredAdmins.map(admin => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                key={admin.id}
                                className="glass-card p-10 border-none group hover:shadow-2xl transition-all relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[4rem] flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                                    <Shield size={32} />
                                </div>

                                <div className="flex flex-col items-center text-center mb-8">
                                    <div className="w-24 h-24 rounded-[2rem] bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-xl mb-6 overflow-hidden flex items-center justify-center">
                                        {admin.avatar ? <img src={admin.avatar} className="w-full h-full object-cover" /> : <span className="text-3xl font-black text-primary">{admin.firstname[0]}</span>}
                                    </div>
                                    <h3 className="text-xl font-bold italic mb-1">{admin.firstname} {admin.lastname}</h3>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                        <Mail size={12} className="text-primary" /> {admin.email}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-8 border-t border-slate-100 dark:border-slate-800">
                                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest border-2 ${admin.enabled ? 'border-emerald-100 bg-emerald-50 text-emerald-600' : 'border-rose-100 bg-rose-50 text-rose-500'
                                        }`}>
                                        {admin.enabled ? 'AUTHORIZED' : 'ACCESS_REVOKED'}
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleToggleStatus(admin.id)}
                                            className={`p-3 rounded-xl transition-all active:scale-95 ${admin.enabled ? 'bg-slate-100 text-slate-600 hover:bg-amber-100 hover:text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}
                                            title={admin.enabled ? "Revoke Access" : "Grant Access"}
                                        >
                                            {admin.enabled ? <ShieldOff size={18} /> : <Shield size={18} />}
                                        </button>
                                        <button
                                            onClick={() => handleDelete(admin.id)}
                                            className="p-3 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all active:scale-95 shadow-sm"
                                            title="Purge Identity"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {isAddingModalOpen && (
                    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-[500px] rounded-[3rem] p-12 shadow-2xl relative border border-white/10"
                        >
                            <button onClick={() => setIsAddingModalOpen(false)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors">
                                <X size={28} />
                            </button>

                            <div className="mb-10">
                                <h2 className="text-3xl font-black italic mb-2 tracking-tighter">New Authority</h2>
                                <p className="text-[10px] font-black uppercase text-primary tracking-widest">Enrolling Administrative Staff</p>
                            </div>

                            <form onSubmit={handleCreateAdmin} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">GIVEN NAME</label>
                                        <input required value={formData.firstname} onChange={e => setFormData({ ...formData, firstname: e.target.value })} className="input-field py-4 font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">FAMILY NAME</label>
                                        <input required value={formData.lastname} onChange={e => setFormData({ ...formData, lastname: e.target.value })} className="input-field py-4 font-bold" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">OFFICIAL EMAIL</label>
                                    <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="input-field py-4 font-bold" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">SECURE ACCESS KEY</label>
                                    <input required type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} className="input-field py-4 font-bold" />
                                </div>

                                <div className="pt-6">
                                    <button type="submit" className="w-full btn-primary py-5 rounded-[2rem] text-lg font-black italic shadow-2xl shadow-primary/30 flex items-center justify-center gap-3">
                                        <CheckCircle size={24} />
                                        Initialize Protocol
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageAdmins;
