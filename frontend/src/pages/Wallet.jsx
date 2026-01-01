import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, Plus, RefreshCw, CreditCard, DollarSign, ShieldCheck, History, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const Wallet = () => {
    const [wallet, setWallet] = useState({ balance: 0.0 });
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState('');

    const fetchWallet = async () => {
        try {
            const res = await axios.get('/api/v1/wallet');
            setWallet(res.data);
        } catch (error) { console.error(error); }
    };

    const fetchTransactions = async () => {
        try {
            const res = await axios.get('/api/v1/wallet/transactions');
            setTransactions(res.data);
        } catch (error) { console.error(error); }
    };

    useEffect(() => {
        fetchWallet();
        fetchTransactions();
    }, []);

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handleAddFunds = async () => {
        if (!amount || amount <= 0) {
            toast.error("Enter a valid amount");
            return;
        }

        const res = await loadRazorpay();
        if (!res) {
            toast.error('Razorpay failed to load');
            return;
        }

        const options = {
            key: "rzp_test_RCPVxYzrDXLFvl", // Demo Key
            amount: amount * 100,
            currency: "INR",
            name: "E-LEARN Platform",
            description: "Wallet Refill",
            handler: async function (response) {
                try {
                    await axios.post('/api/v1/wallet/add-funds', {
                        amount: parseFloat(amount),
                        gateway: 'RAZORPAY',
                        transactionId: response.razorpay_payment_id
                    });
                    toast.success("Wallet recharged! Keep learning. 🎉");
                    setAmount('');
                    fetchWallet();
                    fetchTransactions();
                } catch (error) {
                    toast.error("Transaction verification failed");
                }
            },
            theme: { color: "#8b5cf6" }
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.open();
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Navbar title="Financial Studio" />

            <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
                <div className="flex items-end justify-between mb-12">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight italic flex items-center gap-3">
                            <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/30">
                                <WalletIcon size={28} className="text-white" />
                            </div>
                            Vault
                        </h1>
                        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-3">Manage your educational credits</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-4 py-2 rounded-full border border-emerald-500/20">
                        <ShieldCheck size={14} />
                        Secured by end-to-end encryption
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-1 space-y-10">
                        {/* Balance Card */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="glass-card p-10 bg-gradient-to-br from-primary to-secondary text-white border-none shadow-2xl shadow-primary/30 relative overflow-hidden"
                        >
                            <div className="absolute -top-10 -right-10 opacity-10">
                                <WalletIcon size={200} />
                            </div>
                            <div className="relative z-10">
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Available Credits</span>
                                <h2 className="text-6xl font-black my-6 tracking-tighter">₹{wallet.balance.toLocaleString()}</h2>
                                <div className="p-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 inline-flex items-center gap-2">
                                    <Clock size={16} className="text-amber-300" />
                                    <span className="text-xs font-bold">Last update: Just now</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Top-up Selection */}
                        <div className="glass-card p-10">
                            <h3 className="text-xl font-bold mb-8 italic">Boost Balance</h3>
                            <div className="space-y-6">
                                <div className="relative group">
                                    <DollarSign size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        type="number"
                                        placeholder="Enter Amount"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="input-field pl-12 py-5 font-black text-xl shadow-inner bg-slate-100/50"
                                    />
                                </div>

                                <button
                                    onClick={async () => {
                                        if (!amount || amount <= 0) return toast.error("Enter valid amount");
                                        const tid = toast.loading("Processing...");
                                        try {
                                            await axios.post('/api/v1/wallet/add-funds', {
                                                amount: parseFloat(amount),
                                                gateway: 'SANDBOX',
                                                transactionId: 'SANDBOX_' + Date.now()
                                            });
                                            toast.success("Credits added successfully!", { id: tid });
                                            setAmount(''); fetchWallet(); fetchTransactions();
                                        } catch (e) { toast.error("Sandbox failure", { id: tid }); }
                                    }}
                                    className="w-full py-5 rounded-3xl bg-emerald-500 text-white font-black text-lg shadow-xl shadow-emerald-500/20 hover:scale-[1.02] transition-transform active:scale-95"
                                >
                                    Quick Deposit (Sandbox)
                                </button>

                                <button onClick={handleAddFunds} className="w-full py-5 rounded-3xl border-2 border-slate-100 dark:border-slate-800 font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all flex items-center justify-center gap-2">
                                    <CreditCard size={18} />
                                    Standard Gateway
                                </button>

                                <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Automated Receipt Generation</p>
                            </div>
                        </div>
                    </div>

                    {/* Transaction History */}
                    <div className="lg:col-span-2 glass-card p-0 overflow-hidden shadow-2xl">
                        <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                            <h3 className="text-xl font-black italic flex items-center gap-3">
                                <History className="text-primary" size={24} />
                                Transaction Log
                            </h3>
                            <button onClick={fetchTransactions} className="p-3 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-all text-primary">
                                <RefreshCw size={18} />
                            </button>
                        </div>
                        <div className="max-h-[700px] overflow-y-auto no-scrollbar">
                            {transactions.length === 0 ? (
                                <div className="py-24 flex flex-col items-center justify-center text-center opacity-30">
                                    <CreditCard size={80} className="mb-6 stroke-1" />
                                    <p className="text-xs font-black uppercase tracking-[0.3em]">No movements detected</p>
                                </div>
                            ) : (
                                transactions.map((t, idx) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={t.id}
                                        className="px-10 py-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center group hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                                    >
                                        <div className="flex gap-6 items-center">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:rotate-12 ${t.type === 'DEPOSIT' || t.type === 'REVENUE' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'
                                                }`}>
                                                {t.type === 'DEPOSIT' || t.type === 'REVENUE' ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
                                            </div>
                                            <div>
                                                <p className="font-black text-sm tracking-tight mb-1 uppercase tracking-widest">{t.type}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{new Date(t.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-xl font-black mb-1 ${t.type === 'DEPOSIT' || t.type === 'REVENUE' ? 'text-emerald-500' : 'text-slate-800 dark:text-white'
                                                }`}>
                                                {t.type === 'DEPOSIT' || t.type === 'REVENUE' ? '+' : '-'}₹{t.amount.toLocaleString()}
                                            </p>
                                            <div className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md inline-block ${t.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                                                }`}>
                                                {t.status}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Wallet;
