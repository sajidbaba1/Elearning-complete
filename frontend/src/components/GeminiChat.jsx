import { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Bot, Send, X, Sparkles, Mic, Volume2, VolumeX, Minus, GraduationCap, Zap, Paperclip, FileText, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const GeminiChat = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Greetings, Scholar! I am your E-LEARN Academic Advisor. Looking for course recommendations or help with your curriculum?' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [attachment, setAttachment] = useState(null);
    const [attachmentPreview, setAttachmentPreview] = useState(null);

    const chatContainerRef = useRef(null);
    const fileInputRef = useRef(null);

    const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    const speakText = (text) => {
        if (!isSpeaking) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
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

    async function fileToGenerativePart(file) {
        const base64EncodedDataPromise = new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result.split(',')[1]);
            reader.readAsDataURL(file);
        });
        return {
            inlineData: {
                data: await base64EncodedDataPromise,
                mimeType: file.type,
            },
        };
    }

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Speech recognition not supported.");
            return;
        }
        const recognition = new window.webkitSpeechRecognition();
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event) => setInput(event.results[0][0].transcript);
        recognition.start();
    };

    const handleSend = async () => {
        if (!input.trim() && !attachment) return;

        const currentInput = input;
        const currentAttachment = attachment;
        const currentPreview = attachmentPreview;

        const userMsg = {
            role: 'user',
            text: currentInput,
            attachment: currentPreview,
            attachmentType: currentAttachment?.type
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        clearAttachment();
        setIsTyping(true);

        try {
            const res = await axios.get('/api/v1/courses');
            const context = JSON.stringify(res.data.slice(0, 15));

            const prompt = `You are the E-LEARN AI Academic Advisor. Use this course catalog: ${context}. User query: ${currentInput}. Be intellectual, encouraging, and precise. Recommend specific courses from the data provided if relevant.`;

            let result;
            if (currentAttachment) {
                const imagePart = await fileToGenerativePart(currentAttachment);
                result = await model.generateContent([prompt, imagePart]);
            } else {
                result = await model.generateContent(prompt);
            }

            const botText = result.response.text();

            setMessages(prev => [...prev, { role: 'bot', text: botText }]);
            if (isSpeaking) speakText(botText);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'bot', text: "Neural link interrupted. Please recalibrate your query and try again." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.8, rotate: 5 }}
                        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, y: 50, scale: 0.8, rotate: 5 }}
                        className="w-[420px] h-[650px] bg-white dark:bg-slate-900 border-none shadow-2xl rounded-[3rem] overflow-hidden flex flex-col mb-4 relative ring-1 ring-black/5"
                    >
                        {/* Header */}
                        <div className="p-8 bg-primary relative overflow-hidden text-white flex justify-between items-center">
                            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                            <div className="flex items-center gap-4 relative z-10">
                                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 flex items-center justify-center">
                                    <Bot size={28} />
                                </div>
                                <div>
                                    <h4 className="font-black italic tracking-tighter text-lg leading-none">E-LEARN AI</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                        <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Online Hub</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 relative z-10">
                                <button onClick={() => setIsSpeaking(!isSpeaking)} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    {isSpeaking ? <Volume2 size={20} /> : <VolumeX size={20} />}
                                </button>
                                <button onClick={() => setIsOpen(false)} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
                                    <Minus size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50 dark:bg-slate-950/50 no-scrollbar relative">
                            {messages.map((m, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    key={i}
                                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] p-5 rounded-[2rem] text-sm font-medium shadow-xl relative ${m.role === 'user'
                                        ? 'bg-primary text-white rounded-br-none shadow-primary/20'
                                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-black/5'
                                        }`}>
                                        {m.attachment && (
                                            <div className="mb-3 rounded-xl overflow-hidden border border-white/20">
                                                {m.attachmentType?.startsWith('image/') ? (
                                                    <img src={m.attachment} alt="attachment" className="w-full max-h-48 object-cover" />
                                                ) : (
                                                    <div className="p-3 bg-white/10 flex items-center gap-2 text-xs">
                                                        <FileText size={16} />
                                                        <span>Document Attached</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {m.text}
                                    </div>
                                </motion.div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-[2rem] rounded-bl-none shadow-lg">
                                        <div className="flex gap-2">
                                            {[0, 1, 2].map(dot => (
                                                <motion.div
                                                    key={dot}
                                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                                    transition={{ repeat: Infinity, duration: 1, delay: dot * 0.2 }}
                                                    className="w-2 h-2 rounded-full bg-primary"
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Attachment Preview */}
                        <AnimatePresence>
                            {attachmentPreview && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="px-6 py-2 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-800 relative"
                                >
                                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-primary/20 group">
                                        {attachment?.type?.startsWith('image/') ? (
                                            <img src={attachmentPreview} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-slate-200 dark:bg-slate-700">
                                                <FileText size={24} className="text-primary" />
                                            </div>
                                        )}
                                        <button
                                            onClick={clearAttachment}
                                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full scale-0 group-hover:scale-100 transition-transform"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Input */}
                        <div className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-4 items-center">
                            <input
                                type="file"
                                hidden
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                accept="image/*,application/pdf,text/plain"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className={`p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-primary transition-all`}
                            >
                                <Paperclip size={20} />
                            </button>
                            <button onClick={startListening} className={`p-4 rounded-2xl transition-all ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-primary'}`}>
                                <Mic size={20} />
                            </button>
                            <div className="relative flex-1">
                                <input
                                    placeholder="Enter academic query..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    className="w-full py-4 px-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-primary/20 transition-all font-bold text-sm shadow-inner"
                                />
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() && !attachment}
                                className="p-4 rounded-2xl bg-primary text-white shadow-lg shadow-primary/30 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!isOpen && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.1, rotate: 10 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsOpen(true)}
                    className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center shadow-2xl shadow-primary/40 relative group overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/20 group-hover:scale-150 transition-transform duration-700 rounded-full -translate-x-full -translate-y-full" />
                    <Bot size={36} className="relative z-10" />
                    <div className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
                    </div>
                </motion.button>
            )}
        </div>
    );
};

export default GeminiChat;
