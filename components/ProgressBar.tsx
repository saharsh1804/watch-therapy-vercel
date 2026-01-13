'use client';
import { motion } from 'framer-motion';

export default function ProgressBar({ current, total }: { current: number; total: number }) {
    const progress = Math.min(100, (current / total) * 100);

    return (
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mb-8">
            <motion.div
                className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
            />
        </div>
    );
}
