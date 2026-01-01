import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Send, User as UserIcon, MessageCircle, MoreVertical, Search, CheckCheck, Smile, Paperclip, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chat = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [attachmentPreview, setAttachmentPreview] = useState(null);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/v1/chat/users');
            setUsers(res.data.filter(u => u.id !== user.id));
        } catch (error) { console.error(error); }
    };

    const fetchMessages = async (contactId) => {
        if (!contactId) return;
        try {
            const res = await axios.get(`/api/v1/chat/messages/${contactId}`);
            setMessages(res.data);
            scrollToBottom();
        } catch (error) { console.error(error); }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAttachment(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAttachmentPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearAttachment = () => {
        setAttachment(null);
        setAttachmentPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !attachment) || !selectedUser) return;
        try {
            await axios.post('/api/v1/chat/send', {
                receiverId: selectedUser.id,
                content: newMessage,
                attachment: attachmentPreview
            });
            setNewMessage('');
            clearAttachment();
            fetchMessages(selectedUser.id);
        } catch (error) { console.error(error); }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        let interval;
        if (selectedUser) {
            fetchMessages(selectedUser.id);
            interval = setInterval(() => fetchMessages(selectedUser.id), 3000);
        }
        return () => clearInterval(interval);
    }, [selectedUser]);

    return (
        <div className="h-screen bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden transition-colors duration-300">
            <Navbar title="Academic Network" />

            <div className="flex-1 flex px-4 md:px-10 py-6 md:py-10 gap-6 md:gap-10 max-w-[1600px] mx-auto w-full overflow-hidden">

                {/* Left Panel: Contact Directory */}
                <div className="glass-card w-[380px] hidden md:flex flex-col p-0 border-none shadow-2xl overflow-hidden">
                    <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                        <h2 className="text-2xl font-black italic mb-6 tracking-tighter">Directory</h2>
                        <div className="relative group">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
                            <input
                                placeholder="Scan for contacts..."
                                className="input-field pl-12 py-3 shadow-none bg-white dark:bg-slate-800 text-sm font-bold"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        {users.map(u => (
                            <div
                                key={u.id}
                                onClick={() => setSelectedUser(u)}
                                className={`px-8 py-5 border-b border-slate-50 dark:border-slate-800 cursor-pointer transition-all duration-300 flex items-center gap-4 group ${selectedUser?.id === u.id
                                    ? 'bg-primary/5 border-l-8 border-l-primary'
                                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 border-l-8 border-l-transparent'
                                    }`}
                            >
                                <div className="relative">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-primary shadow-lg overflow-hidden group-hover:scale-105 transition-transform">
                                        {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : (u.firstname ? u.firstname[0] : '?')}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className={`font-bold transition-colors ${selectedUser?.id === u.id ? 'text-primary' : ''}`}>{u.firstname} {u.lastname}</p>
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{u.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Panel: Active Communication Node */}
                <div className="glass-card flex-1 p-0 border-none shadow-2xl overflow-hidden flex flex-col">
                    {selectedUser ? (
                        <>
                            {/* Chat Header */}
                            <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xl">
                                        {selectedUser.firstname ? selectedUser.firstname[0] : '?'}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">{selectedUser.firstname} {selectedUser.lastname}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active Connection</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <button className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-400">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Message Ledger */}
                            <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-slate-50 dark:bg-slate-900/30 no-scrollbar">
                                {messages.map(msg => (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        key={msg.id}
                                        className={`flex flex-col max-w-[75%] ${msg.senderId === user.id ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                                    >
                                        <div className={`p-5 rounded-[2rem] text-sm font-medium shadow-xl relative ${msg.senderId === user.id
                                            ? 'bg-primary text-white rounded-br-none shadow-primary/20'
                                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-black/5'
                                            }`}>
                                            {msg.attachment && (
                                                <div className="mb-3 rounded-2xl overflow-hidden border border-white/20">
                                                    {msg.attachment.startsWith('data:image') ? (
                                                        <img src={msg.attachment} alt="attachment" className="w-full max-h-[300px] object-cover cursor-pointer hover:opacity-90 transition-opacity" onClick={() => window.open(msg.attachment)} />
                                                    ) : (
                                                        <a href={msg.attachment} target="_blank" rel="noopener noreferrer" className="p-4 bg-white/10 flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                                                            <FileText size={20} />
                                                            <span>View Attachment</span>
                                                        </a>
                                                    )}
                                                </div>
                                            )}
                                            {msg.content ? (
                                                <p className="leading-relaxed">{msg.content}</p>
                                            ) : !msg.attachment && (
                                                <p className="italic text-xs opacity-50">Empty transmission</p>
                                            )}
                                        </div>
                                        <div className="mt-2 flex items-center gap-2 px-2">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {msg.senderId === user.id && <CheckCheck size={12} className="text-secondary" />}
                                        </div>
                                    </motion.div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Attachment Preview UI */}
                            <AnimatePresence>
                                {attachmentPreview && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="px-8 py-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800"
                                    >
                                        <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-primary/20 group">
                                            {attachment?.type?.startsWith('image/') ? (
                                                <img src={attachmentPreview} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                                                    <FileText size={32} className="text-primary" />
                                                </div>
                                            )}
                                            <button
                                                onClick={clearAttachment}
                                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full transition-transform hover:scale-110"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Input Signal */}
                            <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
                                <form onSubmit={sendMessage} className="flex gap-4 items-center">
                                    <input
                                        type="file"
                                        hidden
                                        ref={fileInputRef}
                                        onChange={handleFileSelect}
                                        accept="image/*,application/pdf,text/plain"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`p-4 rounded-2xl transition-all ${attachment ? 'bg-primary text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400'}`}
                                    >
                                        <Paperclip size={20} />
                                    </button>
                                    <div className="relative flex-1">
                                        <input
                                            placeholder="Transmit message..."
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            className="w-full py-5 px-8 rounded-3xl bg-slate-100 dark:bg-slate-800 border-transparent focus:border-primary/30 focus:bg-white dark:focus:bg-slate-900 transition-all font-bold shadow-inner"
                                        />
                                        <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-primary transition-colors">
                                            <Smile size={20} />
                                        </button>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim() && !attachment}
                                        className="p-5 rounded-2xl bg-primary text-white shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                                    >
                                        <Send size={24} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-20 opacity-30">
                            <div className="w-32 h-32 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-10 shadow-inner">
                                <MessageCircle size={64} className="stroke-1" />
                            </div>
                            <h3 className="text-3xl font-black italic mb-4">Frequency Standby</h3>
                            <p className="max-w-xs text-sm font-bold uppercase tracking-widest">Select a peer or instructor from the directory to initiate secure transmission.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Chat;
