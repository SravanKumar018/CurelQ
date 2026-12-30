'use client';

import { useState } from 'react';
import { AlertCircle, Hash, Send } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import type { ChatMessage } from '@/types';

const CHANNELS: { id: ChatMessage['channel']; label: string; desc: string }[] = [
  { id: 'ent-ward', label: 'ent-ward', desc: 'Dr. Mehta & ENT Ward A nurses' },
  { id: 'emergency-ops', label: 'emergency-ops', desc: 'ER & ICU rapid alerts' },
  { id: 'general', label: 'general', desc: 'Hospital-wide announcements' },
];

export function InternalStaffChat() {
  const { chatMessages, addChatMessage, currentUser } = useHospital();
  const [channel, setChannel] = useState<ChatMessage['channel']>('ent-ward');
  const [text, setText] = useState('');
  const [priority, setPriority] = useState(false);

  const visibleMessages = chatMessages.filter((m) => m.channel === channel);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addChatMessage({ channel, content: text.trim(), priority });
    setText('');
    setPriority(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Internal Staff Chat</h1>
        <p className="text-sm text-slate-500">
          Real-time messaging between doctors, nurses, and hospital ops.
        </p>
      </div>

      <div className="clinical-card grid h-[calc(100vh-14rem)] min-h-[500px] grid-cols-1 overflow-hidden md:grid-cols-12">
        {/* Channels */}
        <div className="border-b border-slate-100 bg-slate-50/70 p-3 md:col-span-3 md:border-b-0 md:border-r">
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Channels
          </p>
          <div className="space-y-1">
            {CHANNELS.map((ch) => {
              const count = chatMessages.filter((m) => m.channel === ch.id).length;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`flex w-full items-start justify-between rounded-xl px-3 py-2.5 text-left transition ${
                    channel === ch.id
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-1 text-xs font-semibold">
                      <Hash className="h-3.5 w-3.5" />
                      {ch.label}
                    </p>
                    <p
                      className={`mt-0.5 text-[10px] ${
                        channel === ch.id ? 'text-teal-100' : 'text-slate-400'
                      }`}
                    >
                      {ch.desc}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      channel === ch.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thread */}
        <div className="flex flex-col md:col-span-9 min-h-0">
          <div className="border-b border-slate-100 px-5 py-3">
            <p className="text-sm font-semibold text-slate-900">#{channel}</p>
            <p className="text-xs text-slate-500">
              Signed in as {currentUser.name} ({currentUser.role})
            </p>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5 bg-slate-50/30">
            {visibleMessages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[11px] font-bold text-teal-800">
                    {msg.senderInitials}
                  </div>
                  <div
                    className={`max-w-[75%] rounded-2xl border p-3 ${
                      msg.priority
                        ? 'border-rose-200 bg-rose-50 text-rose-950'
                        : isMe
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] opacity-85">
                      <span className="font-semibold">{msg.senderName}</span>
                      <span className="uppercase text-[9px]">{msg.senderRole}</span>
                      <span>• {msg.timestamp}</span>
                    </div>
                    {msg.priority && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase text-rose-700">
                        <AlertCircle className="h-3 w-3" /> Priority Alert
                      </span>
                    )}
                    <p className="mt-1 text-sm leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSend} className="border-t border-slate-100 bg-white p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Message #${channel}...`}
                className="clinical-input"
              />
              <button
                type="button"
                onClick={() => setPriority((p) => !p)}
                className={`shrink-0 rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                  priority
                    ? 'border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                }`}
                title="Mark as priority clinical alert"
              >
                <AlertCircle className="h-4 w-4" />
              </button>
              <button type="submit" disabled={!text.trim()} className="btn-primary shrink-0">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
