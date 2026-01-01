import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectCoverflow } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-coverflow';
import { Star, GraduationCap, DollarSign, Clock, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const CourseCarousel = ({ courses, onCourseClick }) => {
    if (!courses || courses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-100/50 dark:bg-slate-800/50 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
                <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-4xl mb-4 shadow-xl">🎓</div>
                <p className="text-slate-500 font-bold">No trending courses found</p>
            </div>
        );
    }

    return (
        <div className="py-4">
            <Swiper
                modules={[Navigation, Pagination, Autoplay, EffectCoverflow]}
                effect="coverflow"
                grabCursor={true}
                centeredSlides={true}
                slidesPerView="auto"
                coverflowEffect={{
                    rotate: 15,
                    stretch: 0,
                    depth: 100,
                    modifier: 1,
                    slideShadows: false,
                }}
                autoplay={{
                    delay: 5000,
                    disableOnInteraction: false,
                }}
                pagination={{ clickable: true, dynamicBullets: true }}
                breakpoints={{
                    320: { slidesPerView: 1.1, spaceBetween: 20 },
                    640: { slidesPerView: 2.1, spaceBetween: 30 },
                    1024: { slidesPerView: 3, spaceBetween: 40 },
                }}
                className="course-swiper pb-16"
            >
                {courses.map((course) => (
                    <SwiperSlide key={course.id} className="w-[340px] md:w-[400px]">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            onClick={() => onCourseClick?.(course)}
                            className="glass-card flex flex-col h-full overflow-hidden border-none shadow-2xl shadow-primary/10 select-none cursor-pointer"
                        >
                            <div className="relative h-48 overflow-hidden">
                                {course.image ? (
                                    <img src={course.image} alt={course.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-5xl">
                                        📘
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 rounded-lg bg-black/50 backdrop-blur-md text-[10px] font-bold uppercase tracking-widest text-white border border-white/20">
                                        {course.category}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-bold leading-tight line-clamp-2">{course.name}</h3>
                                    <div className="flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-lg">
                                        <Star size={14} className="text-primary fill-primary" />
                                        <span className="text-xs font-bold text-primary">{course.averageRating?.toFixed(1) || '0.0'}</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 mb-6 text-slate-500 dark:text-slate-400">
                                    <div className="flex items-center gap-1.5 text-xs font-bold">
                                        <Clock size={14} className="text-primary" />
                                        <span>{course.duration ? `${course.duration} Hours` : 'Self-paced'}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs font-bold">
                                        <Users size={14} className="text-primary" />
                                        <span>{course.enrollmentCount || 0} Students</span>
                                    </div>
                                </div>

                                <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">Course Fee</span>
                                        <span className="text-2xl font-black text-primary">₹{course.price}</span>
                                    </div>
                                    <button className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/30 hover:scale-105 transition-transform active:scale-95">
                                        Explore More
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </SwiperSlide>
                ))}
            </Swiper>

            <style>{`
                .course-swiper .swiper-pagination-bullet { width: 10px; height: 10px; background: #94a3b8; opacity: 0.5; }
                .course-swiper .swiper-pagination-bullet-active { width: 24px; border-radius: 5px; background: #8b5cf6; opacity: 1; transition: all 0.3s ease; }
            `}</style>
        </div>
    );
};

export default CourseCarousel;
