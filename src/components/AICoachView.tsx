import React, { useState, useRef, useEffect } from 'react';
import { useFitness } from '../context/FitnessContext';
import {
  Sparkles,
  Send,
  Dumbbell,
  ShieldAlert,
  ArrowRight,
  Info,
  User,
  Bot,
  RefreshCw,
  BookOpen,
} from 'lucide-react';

export const AICoachView: React.FC = () => {
  const {
    chatMessages,
    sendChatMessage,
    isAiTyping,
    user,
    workouts,
    startWorkout,
    setCurrentTab,
  } = useFitness();

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isAiTyping]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isAiTyping) return;
    setInput('');
    await sendChatMessage(query);
  };

  const samplePrompts = [
    'What should I train today?',
    "I'm feeling fatigued today. What should I modify?",
    'I missed yesterday’s workout. What should I do?',
    'What should I eat post-workout for muscle protein synthesis?',
    'Explain how to perform the Romanian Deadlift safely',
    'How is my overall progress and consistency trending?',
  ];

  const todayWorkout = workouts[0] || null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800 shrink-0">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Strength &amp; Wellness Advisor</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">Gemini 3.8 Flash</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            FITAI Coaching Dialogue
          </h1>
        </div>

        {/* User Context Indicators */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCurrentTab('help')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 rounded-xl transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>How to Use FITAI</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800">
            <span className="text-neutral-200">Goal:</span> {user.goal.replace('_', ' ')}
            <span aria-hidden="true">·</span>
            <span className="text-neutral-200">Calories:</span> {user.targetDailyCalories} kcal
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400">Context Loaded</span>
          </div>
        </div>
      </div>

      {/* Chat Messages Stream */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {chatMessages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-neutral-800 border border-neutral-700 text-neutral-200'
                    : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`p-4 rounded-2xl max-w-xl text-xs leading-relaxed space-y-2 ${
                  isUser
                    ? 'bg-emerald-500 text-neutral-950 font-medium'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-200 shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {msg.quickAction && !isUser && (
                  <div className="pt-2 border-t border-neutral-800/80 mt-2">
                    <button
                      onClick={() => {
                        if (msg.quickAction?.actionType === 'start_workout' && todayWorkout) {
                          startWorkout(todayWorkout.id);
                        } else if (msg.quickAction?.actionType === 'view_nutrition') {
                          setCurrentTab('nutrition');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-[11px] shadow-sm transition-colors"
                    >
                      <span>{msg.quickAction.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div
                  className={`text-[10px] font-mono ${
                    isUser ? 'text-emerald-950/70' : 'text-neutral-500'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isAiTyping && (
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Analyzing physiology, training logs &amp; biomechanics...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="shrink-0 space-y-2 pt-2 border-t border-neutral-800/80">
        <span className="text-[11px] text-neutral-500 font-medium block">
          Suggested Consultation Questions:
        </span>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((promptText, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(promptText)}
              className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:border-emerald-500/50 hover:text-emerald-300 text-xs transition-colors"
            >
              {promptText}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="shrink-0 relative"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask FITAI about workouts, fatigue, meal timing, technique cues..."
          className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-4 pr-24 py-3 text-xs text-neutral-100 focus:border-emerald-500 focus:outline-none shadow-inner"
        />
        <button
          type="submit"
          disabled={!input.trim() || isAiTyping}
          className="absolute right-2 top-2 bottom-2 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-neutral-950 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <span>Send</span>
          <Send className="w-3 h-3" />
        </button>
      </form>

      {/* Medical Boundary Disclaimer */}
      <div className="shrink-0 text-center text-[10px] text-neutral-500">
        FITAI is an intelligent training &amp; wellness platform. It is not a licensed physician or medical facility and does not provide clinical diagnosis or injury treatment.
      </div>
    </div>
  );
};
