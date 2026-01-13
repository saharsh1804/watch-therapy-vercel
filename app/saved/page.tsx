'use client';

import { useState, useEffect } from 'react';
import TherapyLayout from '@/components/TherapyLayout';
import { Recommendation } from '@/lib/types';
import Link from 'next/link';
import { ArrowLeft, Trash2, Play } from 'lucide-react';
import Image from 'next/image';

export default function SavedPage() {
    const [savedItems, setSavedItems] = useState<Recommendation[]>([]);

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem('minitherapy_saved') || '[]');
        setSavedItems(saved);
    }, []);

    const remove = (id: number) => {
        const newVal = savedItems.filter(i => i.id !== id);
        setSavedItems(newVal);
        localStorage.setItem('minitherapy_saved', JSON.stringify(newVal));
    };

    return (
        <TherapyLayout>
            <div className="w-full max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/" className="p-2 glass-button rounded-full"><ArrowLeft /></Link>
                    <h1 className="text-3xl font-bold">Saved Prescriptions</h1>
                </div>

                {savedItems.length === 0 ? (
                    <div className="text-center py-20 opacity-50">
                        <p>No prescriptions saved yet.</p>
                        <Link href="/" className="text-indigo-400 mt-2 inline-block">Start a session</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {savedItems.map(item => (
                            <div key={item.id} className="glass-panel p-4 rounded-xl flex gap-4 items-center">
                                <div className="relative w-16 h-24 flex-shrink-0 bg-gray-800 rounded-md overflow-hidden">
                                    <Image
                                        src={item.poster}
                                        alt={item.title}
                                        fill
                                        className="object-cover"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.srcset = "/poster-placeholder.png";
                                            target.src = "/poster-placeholder.png";
                                        }}
                                    />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold">{item.title}</h3>
                                    <p className="text-sm opacity-60 mb-1">{item.year} • {item.rating} ★</p>
                                    <p className="text-xs opacity-50 line-clamp-1">{item.overview}</p>
                                </div>
                                <div className="flex gap-2">
                                    <a
                                        href={`https://www.google.com/search?q=${encodeURIComponent(item.title + " where to watch")}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-3 bg-white text-black rounded-lg hover:bg-gray-200"
                                    >
                                        <Play size={18} />
                                    </a>
                                    <button onClick={() => remove(item.id)} className="p-3 glass-button rounded-lg text-red-400 hover:bg-red-500/20">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </TherapyLayout>
    );
}
