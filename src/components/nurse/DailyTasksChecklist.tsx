'use client';

import { useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import type { NurseTask } from '@/types';

export function DailyTasksChecklist() {
  const { nurseTasks, toggleNurseTask, addNurseTask, patients } = useHospital();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NurseTask['category']>('Medication');
  const [patientId, setPatientId] = useState(patients[0]?.id || 'PAT-1001');
  const [dueTime, setDueTime] = useState('14:00');
  const [priority, setPriority] = useState<NurseTask['priority']>('Medium');

  const completedCount = nurseTasks.filter((t) => t.completed).length;
  const pct = nurseTasks.length ? Math.round((completedCount / nurseTasks.length) * 100) : 0;

  const visible = nurseTasks.filter((t) => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId);
    addNurseTask({
      title: title.trim(),
      category,
      patientId: pat?.id,
      patientName: pat?.name,
      roomNumber: pat?.roomNumber,
      assignedNurseId: 'NUR-1',
      dueTime,
      priority,
    });
    setTitle('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Daily Tasks Checklist</h1>
          <p className="text-sm text-slate-500">
            Track medication rounds, vitals checks, and ward documentation with timestamps.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      {/* Progress bar */}
      <div className="clinical-card p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-900">Shift Completion Progress</span>
          <span className="font-bold text-teal-700">
            {completedCount} / {nurseTasks.length} completed ({pct}%)
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-4 flex gap-2">
          {(['all', 'pending', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition ${
                filter === tab
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="clinical-card divide-y divide-slate-100 overflow-hidden">
        {visible.map((task) => (
          <button
            key={task.id}
            type="button"
            onClick={() => toggleNurseTask(task.id)}
            className="flex w-full items-start gap-3.5 p-4 text-left transition hover:bg-slate-50/70"
          >
            {task.completed ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {task.category}
                  </span>
                  <StatusBadge status={task.priority} />
                </div>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>
                  {task.patientName} {task.roomNumber ? `• Room ${task.roomNumber}` : ''}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Due {task.dueTime}
                </span>
                {task.completedAt && (
                  <span className="text-emerald-700 font-medium">
                    Done at {task.completedAt}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Nursing Task" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Evening nebulization check"
              className="clinical-input"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NurseTask['category'])}
                className="clinical-input"
              >
                <option>Medication</option>
                <option>Vitals</option>
                <option>Rounds</option>
                <option>Documentation</option>
                <option>Hygiene</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as NurseTask['priority'])}
                className="clinical-input"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Patient</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="clinical-input"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Due Time</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="clinical-input"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
