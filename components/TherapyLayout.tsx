'use client';
import { ReactNode } from 'react';
import { motion } from 'framer-motion';

export default function TherapyLayout({ children }: { children: ReactNode }) {
    return (
        <div className="relative min-h-screen text-slate-200 selection:bg-indigo-500/30">
            <div className="cinematic-bg" />

            {/* Subtle Noise Texture Overlay (Optional, using CSS pattern instead of image for simplicity) */}
            <div className="fixed inset-0 opacity-[0.03] pointer-events-none z-0"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
            />

            <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full max-w-2xl"
                >
                    {children}
                </motion.div>
            </main>
        </div>
    );
}
