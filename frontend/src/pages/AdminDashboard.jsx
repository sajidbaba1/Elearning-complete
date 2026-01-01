import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import WelcomeCard from '../components/WelcomeCard';
import BroadcastModal from '../components/BroadcastModal';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Users, BookOpen, GraduationCap, CreditCard, CheckCircle, XCircle, Clock, Trash2, Edit3, Plus, TrendingUp, DollarSign, Send, Shield, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('analytics');
    const [pendingCourses, setPendingCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0, totalEnrollments: 0, totalRevenue: 0 });
    const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchStats = async () => {
        try { const res = await axios.get('/api/v1/admin/analytics/stats'); setStats(res.data); } catch (e) { }
    };
    const fetchUsers = async () => {
        try { const res = await axios.get('/api/v1/users'); setUsers(res.data); } catch (e) { }
    };
    const fetchPending = async () => {
        try { const res = await axios.get('/api/v1/courses/pending'); setPendingCourses(res.data); } catch (e) { }
    };
    const fetchTransactions = async () => {
        try { const res = await axios.get('/api/v1/admin/transactions'); setTransactions(res.data); } catch (e) { }
    };

    useEffect(() => {
        if (activeTab === 'analytics') fetchStats();
        if (activeTab === 'users') fetchUsers();
        if (activeTab === 'pending') fetchPending();
        if (activeTab === 'transactions') fetchTransactions();
    }, [activeTab]);

    const handleStatusUpdate = async (id, status) => {
        try {
            await axios.put(`/api/v1/courses/${id}/status?status=${status}`);
            fetchPending();
            toast.success(`Course ${status.toLowerCase()}!`);
        } catch (error) { toast.error("Update failed"); }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`/api/v1/users/${id}`);
                toast.success('User has been removed.');
                fetchUsers();
            } catch (e) { toast.error('Failed to delete user'); }
        }
    };

    const chartData = transactions.slice(0, 10).reverse().map(t => ({
        name: new Date(t.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
        amount: t.amount
    }));

    const filteredUsers = users.filter(u =>
        u.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="Management Console" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                <WelcomeCard
                    user={user}
                    roleSpecificMessage="Oversee the entire E-Learn ecosystem, monitor educational content quality, and authorize platform operations."
                    quickActions={[
                        { label: 'Broadcast Message', icon: Send, onClick: () => setIsBroadcastModalOpen(true) },
                        { label: 'Manage Admins', icon: Shield, onClick: () => navigate('/manage-admins') },
                        { label: 'Financial Reports', icon: DollarSign, onClick: () => navigate('/revenue') },
                        { label: 'System Analytics', icon: TrendingUp, onClick: () => setActiveTab('analytics') }
                    ]}
                />

                {/* Navigation Tabs */}
                <div className="flex gap-2 mb-10 overflow-x-auto no-scrollbar pb-2">
                    {[
                        { id: 'analytics', label: 'Overview', icon: TrendingUp },
                        { id: 'users', label: 'Verified Users', icon: Users },
                        { id: 'pending', label: 'Curriculum Review', icon: Clock, count: pendingCourses.length },
                        { id: 'transactions', label: 'Global Ledger', icon: CreditCard }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-bold transition-all border-2 whitespace-nowrap shadow-sm ${activeTab === tab.id
                                ? 'bg-primary border-primary text-white shadow-primary/30'
                                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-primary/20 hover:text-primary'
                                }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                            {tab.count > 0 && <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-lg pulse">{tab.count}</span>}
                        </button>
                    ))}
                </div>

                <div className="glass-card p-0 overflow-hidden min-h-[600px]">
                    {activeTab === 'analytics' && (
                        <div className="p-10">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                                {[
                                    { label: 'Total Learners', value: stats.totalUsers, icon: GraduationCap, color: 'rgb(59, 130, 246)' },
                                    { label: 'Curriculum', value: stats.totalCourses, icon: BookOpen, color: 'rgb(139, 92, 246)' },
                                    { label: 'Enrollments', value: stats.totalEnrollments, icon: Users, color: 'rgb(16, 185, 129)' },
                                    { label: 'Revenue Pool', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'rgb(245, 158, 11)' }
                                ].map((s, i) => (
                                    <div key={i} className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:scale-[1.02] transition-transform">
                                        <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 shadow-xl flex items-center justify-center mb-6" style={{ color: s.color }}>
                                            <s.icon size={24} />
                                        </div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">{s.label}</p>
                                        <h3 className="text-3xl font-black">{s.value}</h3>
                                    </div>
                                ))}
                            </div>

                            <div className="h-[350px] mt-16">
                                <div className="flex justify-between items-center mb-10">
                                    <h3 className="text-xl font-bold tracking-tight">Platform Transaction Velocity</h3>
                                    <button className="text-xs font-bold text-primary hover:underline">Download Detailed Report</button>
                                </div>
                                <ResponsiveContainer width="100%" height="80%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                            labelStyle={{ fontWeight: 800, color: '#8b5cf6' }}
                                        />
                                        <Area type="monotone" dataKey="amount" stroke="#8b5cf6" fill="url(#adminRev)" strokeWidth={4} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="flex flex-col">
                            <div className="p-8 border-b border-slate-100 dark:border-slate-800">
                                <div className="relative max-w-md group">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search by name or email..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="input-field pl-12 py-3.5 shadow-sm"
                                    />
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-800/50">
                                        <tr>
                                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Identity</th>
                                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Authority</th>
                                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Communication</th>
                                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Moderation</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {filteredUsers.map(u => (
                                            <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                                <td className="px-8 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary overflow-hidden">
                                                            {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : u.firstname[0]}
                                                        </div>
                                                        <span className="font-bold text-sm tracking-tight">{u.firstname} {u.lastname}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-5">
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-600' :
                                                        u.role === 'INSTRUCTOR' ? 'bg-blue-100 text-blue-600' :
                                                            'bg-emerald-100 text-emerald-600'
                                                        }`}>{u.role}</span>
                                                </td>
                                                <td className="px-8 py-5 text-sm font-medium text-slate-500">{u.email}</td>
                                                <td className="px-8 py-5 text-right">
                                                    <button onClick={() => handleDeleteUser(u.id)} className="p-2.5 rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'pending' && (
                        <div className="p-10 space-y-6">
                            {pendingCourses.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-32 text-center opacity-40">
                                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                                        <CheckCircle size={40} />
                                    </div>
                                    <h4 className="text-xl font-bold">Inbox is empty</h4>
                                    <p className="text-sm">No courses currently awaiting authorization.</p>
                                </div>
                            ) : (
                                pendingCourses.map(p => (
                                    <div key={p.id} className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-8 items-center">
                                        <div className="w-full md:w-[240px] aspect-video rounded-2xl overflow-hidden bg-slate-200 shadow-lg">
                                            {p.image ? (
                                                <img src={p.image} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center"><BookOpen size={32} className="text-slate-400" /></div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-xl font-black">{p.name}</h3>
                                                    <p className="text-xs font-bold text-primary uppercase tracking-widest mt-1">{p.category}</p>
                                                </div>
                                                <span className="text-2xl font-black text-slate-800 dark:text-white">₹{p.price}</span>
                                            </div>
                                            <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 italic">"{p.description}"</p>
                                            <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    <Users size={12} /> Instructor ID: {p.instructorId || 'SYSTEM'}
                                                </div>
                                                <div className="flex-1" />
                                                <button onClick={() => handleStatusUpdate(p.id, 'APPROVED')} className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform">Authorize</button>
                                                <button onClick={() => handleStatusUpdate(p.id, 'REJECTED')} className="px-6 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-500/30 hover:scale-105 transition-transform">Decline</button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'transactions' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 dark:bg-slate-800/50">
                                    <tr>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Descriptor</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Nature</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Magnitude</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Chronology</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {transactions.map(t => (
                                        <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                            <td className="px-8 py-5 font-mono text-xs text-slate-400">{t.transactionId || t.id}</td>
                                            <td className="px-8 py-5">
                                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-tighter uppercase border-2 ${t.type === 'REFUND' ? 'border-rose-200 text-rose-500' : 'border-primary/20 text-primary'
                                                    }`}>{t.type}</span>
                                            </td>
                                            <td className="px-8 py-5 font-black text-slate-800 dark:text-white">₹{t.amount.toLocaleString()}</td>
                                            <td className="px-8 py-5 text-right font-medium text-slate-400 text-xs">
                                                {new Date(t.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <BroadcastModal
                isOpen={isBroadcastModalOpen}
                onClose={() => setIsBroadcastModalOpen(false)}
            />
        </div>
    );
};

export default AdminDashboard;
