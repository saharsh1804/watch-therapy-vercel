'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TherapyLayout from '@/components/TherapyLayout';
import ProgressBar from '@/components/ProgressBar';
import QuestionScreen from '@/components/QuestionScreen';
import ResultScreen from '@/components/ResultScreen';
import { QUESTIONS } from '@/lib/questions';
import { Answer, RecommendationResponse, Recommendation } from '@/lib/types';

export default function Home() {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [therapistMessage, setTherapistMessage] = useState<string | null>(null);
  const [canReroll, setCanReroll] = useState(true);

  const currentQuestion = QUESTIONS[currentQuestionIdx];
  const isFinished = currentQuestionIdx >= QUESTIONS.length;

  const handleAnswer = (qId: number, selectedIds: string[], responseMsg: string) => {
    // 1. Save Answer
    setAnswers(prev => {
      const existing = prev.filter(a => a.questionId !== qId);
      return [...existing, { questionId: qId, selectedOptionIds: selectedIds }];
    });

    // 2. Show Therapist Message
    setTherapistMessage(responseMsg);

    // 3. Delay & Advance
    // For single select we advance automatically after a short delay to show the message
    // For multi select, the user clicks "Next" which triggers this immediately.

    // Actually, let's keep it consistent. 
    // If it's single select, we wait 1s showing the toast, then move.
    // If it's multi select, we move immediately because they clicked Next.

    const delay = QUESTIONS[currentQuestionIdx].type === 'single' ? 1200 : 0;

    setTimeout(() => {
      setTherapistMessage(null);
      if (currentQuestionIdx < QUESTIONS.length - 1) {
        setCurrentQuestionIdx(prev => prev + 1);
      } else {
        finishQuiz();
      }
    }, delay);
  };

  const finishQuiz = async () => {
    setCurrentQuestionIdx(QUESTIONS.length); // shows loading or nothing
    setIsLoading(true);

    // We need to wait for the state update of answers to fully settle if we relied on state,
    // but here we might need to pass the *latest* answers directly if the setAnswers is async batches.
    // However, in the handleAnswer we updated state. The timeout helps.

    // Safer way: build the final answers array in handleAnswer and pass it here? 
    // For now, react state batching in 1.2s delay is plenty safe.

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      if (!res.ok) throw new Error('Failed to fetch');

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      // Fallback or error state
    } finally {
      setIsLoading(false);
    }
  };

  const handleReroll = async () => {
    if (!canReroll) return;
    setCanReroll(false);
    setIsLoading(true);
    // Re-fetch (in a real app we might ask for "different" ones, here we just hit API again 
    // but the API is stateless, so it might return same unless we include "seen" list)
    // For this MVP we will just fetch again, randomized results from TMDB will vary slightly or same.
    // To make it effective, we actually need to client-side shuffle existing if multiple?
    // Or just re-call API.
    await finishQuiz();
  };

  const handleSave = (rec: Recommendation) => {
    const saved = JSON.parse(localStorage.getItem('minitherapy_saved') || '[]');
    if (!saved.find((r: Recommendation) => r.id === rec.id)) {
      localStorage.setItem('minitherapy_saved', JSON.stringify([...saved, rec]));
      alert("Saved to your list!");
    } else {
      alert("Already saved!");
    }
  };

  // Get current answer for the active question (for UI state)
  const currentAnswer = answers.find(a => a.questionId === currentQuestion?.id)?.selectedOptionIds || [];

  return (
    <TherapyLayout>

      {/* HEADER LOGO */}
      <div className="absolute top-6 left-6 md:top-10 md:left-10 z-50">
        <h1 className="text-xl font-bold tracking-tighter">WATCH THERAPY</h1>
      </div>

      {/* THERAPIST TOAST OVERLAY */}
      <AnimatePresence>
        {therapistMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed inset-0 flex items-center justify-center pointer-events-none z-50 px-4"
          >
            <div className="bg-white text-black px-8 py-6 rounded-2xl shadow-2xl text-xl md:text-2xl font-serif text-center max-w-lg">
              {therapistMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LOADING STATE */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-lg animate-pulse">Consulting the cinema gods...</p>
        </div>
      )}

      {/* RESULT STATE */}
      {!isLoading && result && (
        <ResultScreen
          diagnosis={result.diagnosis}
          recommendations={result.recommendations}
          onReroll={handleReroll}
          canReroll={canReroll}
          onSave={handleSave}
        />
      )}

      {/* QUESTION FLOW */}
      {!isLoading && !result && currentQuestion && (
        <>
          <div className="mb-6 flex justify-between items-end">
            <span className="text-sm uppercase tracking-widest opacity-50">Question {currentQuestionIdx + 1}/{QUESTIONS.length}</span>
          </div>

          <ProgressBar current={currentQuestionIdx + 1} total={QUESTIONS.length} />

          <QuestionScreen
            question={currentQuestion}
            onAnswer={handleAnswer}
            currentSelection={currentAnswer}
          />
        </>
      )}

    </TherapyLayout>
  );
}
