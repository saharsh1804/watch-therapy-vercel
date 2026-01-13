'use client';
import { motion } from 'framer-motion';
import { Recommendation, Diagnosis } from '@/lib/types';
import { Play, RotateCcw, Bookmark, ExternalLink, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Image from 'next/image';

interface ResultScreenProps {
    diagnosis: Diagnosis;
    recommendations: Recommendation[];
    onReroll: () => void;
    canReroll: boolean;
    onSave: (rec: Recommendation) => void;
}

export default function ResultScreen({ diagnosis, recommendations, onReroll, canReroll, onSave }: ResultScreenProps) {
    const [activeRecIndex, setActiveRecIndex] = useState(0);
    const activeRec = recommendations[activeRecIndex];
    const [imgSrc, setImgSrc] = useState(activeRec?.poster);

    useEffect(() => {
        setImgSrc(activeRec?.poster);
    }, [activeRec]);

    // If no recommendations, safe fallback (shouldn't happen with API fallback)
    if (!activeRec) return <div className="text-center p-10">Searching the archives...</div>;

    return (
        <div className="flex flex-col items-center w-full max-w-4xl mx-auto">

            {/* Header / Diagnosis */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center mb-10"
            >
                <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono tracking-widest uppercase mb-4 inline-block border border-white/10">Prescription Ready</span>
                <h2 className="text-2xl md:text-3xl font-light text-slate-300 italic">
                    &ldquo;{diagnosis.text}&rdquo;
                </h2>
            </motion.div>

            {/* Main Card */}
            <div className="w-full flex flex-col md:flex-row gap-8 items-start justify-center">

                {recommendations.length > 1 && (
                    <div className="flex md:flex-col gap-2 order-2 md:order-1 overflow-x-auto md:overflow-visible w-full md:w-auto pb-4 md:pb-0">
                        {recommendations.map((rec, idx) => (
                            <button
                                key={rec.id}
                                onClick={() => setActiveRecIndex(idx)}
                                className={`relative w-20 h-30 md:w-24 md:h-36 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${idx === activeRecIndex ? 'border-indigo-400 scale-105 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                            >
                                <Image
                                    src={rec.poster}
                                    alt={rec.title}
                                    fill
                                    className="object-cover"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.srcset = "/poster-placeholder.png";
                                        target.src = "/poster-placeholder.png";
                                    }}
                                />
                            </button>
                        ))}
                    </div>
                )}

                <motion.div
                    key={activeRec.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="glass-panel w-full md:flex-1 rounded-3xl p-1 flex flex-col md:flex-row gap-0 overflow-hidden order-1 md:order-2"
                >
                    <div className="relative w-full md:w-2/5 aspect-[2/3] md:aspect-auto">
                        <Image
                            src={imgSrc || '/poster-placeholder.png'}
                            alt={activeRec.title}
                            fill
                            className="object-cover"
                            onError={() => setImgSrc('/poster-placeholder.png')}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6 md:hidden">
                            <div>
                                <h1 className="text-3xl font-bold leading-none mb-1">{activeRec.title}</h1>
                                <p className="opacity-80 font-mono text-sm">{activeRec.year} • {activeRec.rating}/10</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-8 flex flex-col justify-between flex-1">
                        <div>
                            <div className="hidden md:block mb-4">
                                <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-2 bg-clip-text text-transparent bg-gradient-to-br from-white to-gray-400">{activeRec.title}</h1>
                                <div className="flex items-center gap-4 text-sm font-mono opacity-60">
                                    <span>{activeRec.year}</span>
                                    <span>•</span>
                                    <span>{activeRec.rating} ★</span>
                                    <span>•</span>
                                    <span className="uppercase">{activeRec.type}</span>
                                </div>
                            </div>

                            <p className="text-lg leading-relaxed text-slate-300 mb-6">
                                {activeRec.overview}
                            </p>

                            <div className="glass-panel inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500/10 border-indigo-500/30 text-indigo-300 text-sm mb-8">
                                <span>🧠</span>
                                <span>{activeRec.reason}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <a
                                href={`https://www.google.com/search?q=${encodeURIComponent(activeRec.title + " " + activeRec.year + " where to watch")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-4 bg-white text-black rounded-xl font-bold text-lg hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <Play fill="currentColor" size={20} /> Play this. I trust you.
                            </a>

                            <div className="grid grid-cols-2 gap-3">
                                {canReroll ? (
                                    <button onClick={onReroll} className="glass-button py-3 rounded-xl font-medium flex items-center justify-center gap-2 text-sm">
                                        <RotateCcw size={16} /> Give me ONE more
                                    </button>
                                ) : (
                                    <button disabled className="glass-button py-3 rounded-xl font-medium flex items-center justify-center gap-2 text-sm opacity-50 cursor-not-allowed">
                                        <RotateCcw size={16} /> No more rerolls
                                    </button>
                                )}

                                <button onClick={() => onSave(activeRec)} className="glass-button py-3 rounded-xl font-medium flex items-center justify-center gap-2 text-sm hover:text-indigo-300">
                                    <Bookmark size={16} /> Save for later
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

        </div>
    );
}
