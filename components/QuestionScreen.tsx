'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { QUESTIONS } from '@/lib/questions';
import { Question } from '@/lib/types';
import { clsx } from 'clsx';
import { Check, ArrowRight } from 'lucide-react';

interface QuestionScreenProps {
    question: Question;
    onAnswer: (questionId: number, selectedIds: string[], displayResponse: string) => void;
    currentSelection: string[];
}

export default function QuestionScreen({ question, onAnswer, currentSelection }: QuestionScreenProps) {

    const handleSelect = (optionId: string, response: string) => {
        if (question.type === 'single') {
            onAnswer(question.id, [optionId], response);
        } else {
            // Multi select logic
            const newSelection = currentSelection.includes(optionId)
                ? currentSelection.filter(id => id !== optionId)
                : [...currentSelection, optionId];

            if (question.maxSelections && newSelection.length > question.maxSelections) return;

            // For multi-select we don't trigger "onAnswer" completion immediately, just update local state logic 
            // But to keep it simple for the parent, we'll let parent handle "next" if it's single, 
            // for multi we might need a "Next" button.
            // Actually, the parent `page.tsx` will handle the state, `onAnswer` here just updates it.
            // Wait, for this specific flow "One question per screen", usually single select auto-advances, multi-select needs "Done".

            onAnswer(question.id, newSelection, response);
        }
    };

    const isMulti = question.type === 'multi';

    return (
        <div className="flex flex-col gap-6">
            <motion.h2
                key={question.text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 pb-2"
            >
                {question.text}
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <AnimatePresence mode='wait'>
                    {question.options.map((option: any, idx: number) => {
                        const isSelected = currentSelection.includes(option.id);
                        return (
                            <motion.button
                                key={option.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => handleSelect(option.id, option.response)}
                                className={clsx(
                                    "glass-button flex items-center justify-between p-6 rounded-2xl text-left hover:scale-[1.02] active:scale-[0.98]",
                                    isSelected && "glass-button-active shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                                )}
                            >
                                <span className="text-lg font-medium">{option.text}</span>
                                {isSelected && <Check className="w-5 h-5" />}
                            </motion.button>
                        );
                    })}
                </AnimatePresence>
            </div>

            {isMulti && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex justify-end mt-4"
                >
                    <button
                        onClick={() => onAnswer(question.id, currentSelection, "Locked in.")} // Trigger advancement
                        disabled={currentSelection.length === 0}
                        className="px-8 py-3 bg-white text-black font-bold rounded-full flex items-center gap-2 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Next <ArrowRight size={20} />
                    </button>
                </motion.div>
            )}
        </div>
    );
}
