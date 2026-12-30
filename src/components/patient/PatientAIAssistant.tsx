'use client';

import { useState } from 'react';
import { Bot, CalendarPlus, Loader2, Send, ShieldCheck, Sparkles } from 'lucide-react';
import type { AssistantMessage, Patient } from '@/types';

const QUICK_PROMPTS = [
  'My sinus congestion feels worse this morning — what can I safely do?',
  'When should I take my prescribed nasal spray and tablets?',
  'Is my CT Sinus lab report ready to review?',
  'I want to book a follow-up appointment with Dr. Mehta',
];

export function PatientAIAssistant({
  patient,
  onBookAppointment,
  compact = false,
}: {
  patient: Patient;
  onBookAppointment: () => void;
  compact?: boolean;
}) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'AST-0',
      role: 'assistant',
      content: `Hello ${patient.name}! I'm your MedPulse AI Care Assistant. When your doctor is unavailable, I can share safe precautionary guidance based on your active condition (${
        patient.conditions.find((c) => c.status === 'Active')?.name || 'your profile'
      }), explain medication timing, or help you book an appointment in one click.`,
      timestamp: 'Now',
      suggestBooking: false,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: AssistantMessage = {
      id: `AST-U-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          patientName: patient.name,
          activeConditions: patient.conditions
            .filter((c) => c.status === 'Active')
            .map((c) => c.name),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `AST-A-${Date.now()}`,
          role: 'assistant',
          content:
            data.reply ||
            'Please rest, stay hydrated, and consult Dr. Arjun Mehta if symptoms persist.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestBooking: Boolean(data.suggestBooking),
          suggestedDepartment: data.suggestedDepartment,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `AST-E-${Date.now()}`,
          role: 'assistant',
          content:
            'I could not connect right now. For urgent symptoms, please call our 24/7 desk or book an appointment directly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestBooking: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`clinical-card flex flex-col overflow-hidden ${
        compact ? 'h-[520px]' : 'h-[calc(100vh-11rem)] min-h-[540px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-teal-50 to-sky-50 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              MedPulse AI Care Assistant
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            </p>
            <p className="text-[11px] text-slate-500">
              Safe precautionary guidance • Doctor-backed triage
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBookAppointment}
          className="btn-primary py-1.5 text-xs"
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          Book Visit
        </button>
      </div>

      {/* Disclaimer */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-amber-50/70 px-5 py-2 text-[11px] text-amber-800">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        For informational precautions only — not a medical diagnosis. In emergencies call local emergency services immediately.
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5 bg-slate-50/40">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-teal-600 text-white rounded-br-sm'
                  : 'border border-slate-200 bg-white text-slate-800 rounded-bl-sm'
              }`}
            >
              <p className="whitespace-pre-line">{msg.content}</p>
              {msg.suggestBooking && (
                <button
                  type="button"
                  onClick={onBookAppointment}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 border border-teal-200 hover:bg-teal-100 transition"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  1-Click Book {msg.suggestedDepartment ? `${msg.suggestedDepartment} Visit` : 'Appointment'}
                </button>
              )}
              <p
                className={`mt-1.5 text-[10px] ${
                  msg.role === 'user' ? 'text-teal-100 text-right' : 'text-slate-400'
                }`}
              >
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
              Preparing safe guidance...
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 overflow-x-auto border-t border-slate-100 bg-white px-4 py-2.5">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-slate-100 bg-white p-3.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about sinus relief, medicines, lab reports, or booking..."
          className="clinical-input"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="btn-primary shrink-0 px-4"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
