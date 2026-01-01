import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const ReviewModal = ({ item, type = "COURSE", isOpen, onClose, onSuccess }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        try {
            setSubmitting(true);
            const id = type === "COURSE" ? item.courseId : item.id;
            await axios.post(`/api/v1/reviews/${id}`, {
                rating,
                comment
            });
            toast.success('Review submitted successfully!');
            onSuccess?.();
            onClose();
            setRating(0);
            setComment('');
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || 'Failed to submit review';
            toast.error(msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (!item) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-md overflow-y-auto p-4 py-8"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white dark:bg-slate-900 w-full max-w-[500px] rounded-[2.5rem] p-8 shadow-2xl relative my-auto"
                    >
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-bold">Share Your Experience</h2>
                            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl mb-8 border border-slate-100 dark:border-slate-700">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Reviewing</span>
                            <p className="font-bold text-lg leading-tight">{type === "COURSE" ? item.courseTitle : item.name}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="flex flex-col items-center gap-4">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            onMouseEnter={() => setHoverRating(star)}
                                            onMouseLeave={() => setHoverRating(0)}
                                            className="transition-all active:scale-90 hover:scale-110"
                                        >
                                            <Star
                                                size={42}
                                                fill={(hoverRating >= star || rating >= star) ? '#8b5cf6' : 'none'}
                                                className={(hoverRating >= star || rating >= star) ? 'text-primary' : 'text-slate-300'}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <span className="text-sm font-bold text-primary min-h-[1.25rem]">
                                    {rating === 1 && 'Needs Improvement'}
                                    {rating === 2 && 'Fair'}
                                    {rating === 3 && 'Good'}
                                    {rating === 4 && 'Very Good'}
                                    {rating === 5 && 'Outstanding!'}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest px-1">Write your thoughts</label>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="What did you like about this course?"
                                    rows={4}
                                    className="input-field min-h-[120px] resize-none pt-3"
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={submitting}
                                    className="flex-1 py-4 font-bold text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting || rating === 0}
                                    className="flex-[2] btn-primary py-4 shadow-xl shadow-primary/30 disabled:opacity-50 disabled:grayscale transition-all"
                                >
                                    {submitting ? 'Submitting...' : 'Post Review'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ReviewModal;
