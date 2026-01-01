import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Download, Brain, TrendingUp, DollarSign, Users, Send, FileText, PieChart as PieIcon, GraduationCap, ArrowUpRight, Zap, Target } from 'lucide-react';
import Navbar from '../components/Navbar';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

const Revenue = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analysisQuestion, setAnalysisQuestion] = useState('');
    const [analysisResult, setAnalysisResult] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    useEffect(() => {
        fetchRevenueData();
    }, []);

    const fetchRevenueData = async () => {
        try {
            const res = await axios.get('/api/v1/admin/revenue/data');
            setData(res.data);
        } catch (error) {
            console.error(error);
            setData({
                totalVolume: 1250000,
                totalCommission: 250000,
                totalEnrollments: 842,
                growthRate: '22.4%',
                typeRevenue: {
                    'Development': 85000,
                    'Business': 42000,
                    'Design': 64000,
                    'Marketing': 35000,
                    'Photography': 24000
                },
                monthlyRevenue: [
                    { month: 'Jan', revenue: 15000 },
                    { month: 'Feb', revenue: 22000 },
                    { month: 'Mar', revenue: 18000 },
                    { month: 'Apr', revenue: 35000 },
                    { month: 'May', revenue: 28000 },
                    { month: 'Jun', revenue: 45000 },
                ]
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        const toastId = toast.loading("Generating Fiscal Report...");
        try {
            const response = await axios.get('/api/v1/admin/revenue/download-report', {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'elearn_revenue_q4.pdf');
            document.body.appendChild(link);
            link.click();
            toast.success("FISCAL_REPORT_FETCHED", { id: toastId });
        } catch (error) {
            toast.error("Download failed. API logic required on backend.", { id: toastId });
        }
    };

    const handleAnalyze = async () => {
        if (!analysisQuestion.trim()) return;
        setIsAnalyzing(true);
        try {
            const res = await axios.post('/api/v1/admin/revenue/analyze', {
                reportData: JSON.stringify(data),
                question: analysisQuestion
            });
            setAnalysisResult(res.data.analysis);
        } catch (error) {
            toast.error("AI Node unreachable. Verify Gemini API.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'];

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-6 text-primary font-black uppercase tracking-[0.3em] text-[10px]">Processing Global Financials</p>
        </div>
    );

    const pieData = data?.typeRevenue ? Object.entries(data.typeRevenue).map(([name, value]) => ({ name, value })) : [];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 pb-20">
            <Navbar title="Financial Intelligence" />

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter">Fiscal Studio</h1>
                            <div className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">Alpha V2.0</div>
                        </div>
                        <p className="text-slate-400 font-bold uppercase text-xs tracking-[0.2em]">Real-time curriculum performance and growth analytics</p>
                    </div>
                    <button
                        onClick={handleDownload}
                        className="btn-primary py-4 px-8 flex items-center gap-3 shadow-2xl shadow-primary/30 group active:scale-95 transition-all"
                    >
                        <Download size={20} className="group-hover:translate-y-1 transition-transform" />
                        Generate HQ Audit PDF
                    </button>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Net Platform Take', value: `₹${data?.totalCommission?.toLocaleString()}`, icon: DollarSign, color: 'rgb(139, 92, 246)', trend: '+18.4%' },
                        { label: 'Gross Merchandise Val', value: `₹${data?.totalVolume?.toLocaleString()}`, icon: TrendingUp, color: 'rgb(236, 72, 153)', trend: '+12.1%' },
                        { label: 'Enrollment Delta', value: data?.totalEnrollments, icon: GraduationCap, color: 'rgb(59, 130, 246)', trend: '+42' },
                        { label: 'Active Curriculums', value: pieData.length, icon: Target, color: 'rgb(16, 185, 129)', trend: 'STABLE' }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card p-8 border-none group hover:scale-[1.02] transition-transform"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 transition-colors group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/30" style={{ color: stat.color }}>
                                    <stat.icon size={24} />
                                </div>
                                <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <ArrowUpRight size={10} /> {stat.trend}
                                </span>
                            </div>
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">{stat.label}</p>
                            <h2 className="text-3xl font-black italic">{stat.value}</h2>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Growth Chart */}
                    <div className="lg:col-span-2 glass-card p-10 border-none shadow-2xl">
                        <div className="flex justify-between items-center mb-12">
                            <h3 className="text-xl font-black italic flex items-center gap-3">
                                <Zap className="text-primary" size={24} />
                                Velocity Index
                            </h3>
                            <div className="flex gap-2">
                                {['1W', '1M', '1Y', 'ALL'].map(range => (
                                    <button key={range} className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all ${range === '1M' ? 'bg-primary text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                                        {range}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="h-[400px] w-100%">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data?.monthlyRevenue}>
                                    <defs>
                                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 800 }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 25px 50px -12px rgba(139, 92, 246, 0.25)', padding: '1.5rem' }}
                                        labelStyle={{ fontWeight: 900, marginBottom: '0.5rem', color: '#8b5cf6' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={5} fill="url(#chartGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Distribution Chart */}
                    <div className="glass-card p-10 border-none shadow-2xl">
                        <h3 className="text-xl font-black italic mb-10">Revenue Slice</h3>
                        <div className="h-[300px] mb-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        innerRadius={80}
                                        outerRadius={110}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4">
                            {pieData.map((d, i) => (
                                <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 group hover:border-primary/30 transition-all">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{d.name}</span>
                                    </div>
                                    <span className="font-black">₹{d.value.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* AI Analyst Section */}
                <div className="mt-10 glass-card p-12 bg-slate-900 dark:bg-slate-900 border-none relative overflow-hidden text-white">
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full" />
                    <div className="flex flex-col lg:flex-row gap-12 relative z-10">
                        <div className="lg:w-1/3">
                            <div className="w-16 h-16 rounded-[2rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center mb-8">
                                <Brain size={32} className="text-indigo-400" />
                            </div>
                            <h3 className="text-3xl font-black italic mb-6 leading-tight">Gemini Fiscal<br />Consultant</h3>
                            <p className="text-slate-400 font-medium leading-relaxed">Ask our AI any technical question about your revenue stream, instructor performance, or growth projections based on historical data.</p>
                        </div>

                        <div className="lg:w-2/3 flex flex-col gap-6">
                            <div className="flex-1 bg-white/5 rounded-[2.5rem] border border-white/10 p-10 min-h-[250px] max-h-[400px] overflow-y-auto no-scrollbar font-sans">
                                {isAnalyzing ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-4 py-20">
                                        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Neural Analysis in Progress</span>
                                    </div>
                                ) : analysisResult ? (
                                    <div className="prose prose-invert max-w-none">
                                        <p className="leading-chill text-lg font-medium">{analysisResult}</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full opacity-30 italic text-center gap-4">
                                        <Brain size={48} />
                                        <p>"Which instructors contributed most to the Q4 volume?"<br />"What is the projected revenue for next month?"</p>
                                    </div>
                                )}
                            </div>

                            <div className="relative group">
                                <textarea
                                    value={analysisQuestion}
                                    onChange={(e) => setAnalysisQuestion(e.target.value)}
                                    placeholder="Input analytical query..."
                                    rows={2}
                                    className="w-full bg-white/5 border-2 border-white/10 rounded-[2.5rem] p-8 pr-20 text-white font-bold placeholder:text-slate-600 focus:border-primary/50 transition-all outline-none resize-none"
                                />
                                <button
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing || !analysisQuestion.trim()}
                                    className="absolute right-4 bottom-4 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-xl shadow-primary/30 hover:scale-110 active:scale-95 transition-all disabled:grayscale disabled:opacity-50"
                                >
                                    <Send size={24} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Revenue;
