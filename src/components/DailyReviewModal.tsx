/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Check, Save, Sparkles, BookOpen, Star } from 'lucide-react';
import { DayHistoryRecord } from '../types';

interface DailyReviewModalProps {
  date: string;
  historyRecord: DayHistoryRecord | undefined;
  onSaveNote: (date: string, note: string) => void;
  onClose: () => void;
}

export default function DailyReviewModal({
  date,
  historyRecord,
  onSaveNote,
  onClose,
}: DailyReviewModalProps) {
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (historyRecord) {
      setNoteText(historyRecord.dayNote || '');
    } else {
      setNoteText('');
    }
  }, [historyRecord, date]);

  const handleSave = () => {
    onSaveNote(date, noteText);
  };

  const parsedDate = new Date(date);
  const weekDayStr = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][
    parsedDate.getDay()
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-rose-950/40 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="w-full max-w-lg bg-gradient-to-b from-white to-amber-50 rounded-3xl border-3 border-pink-200 outline-none p-6 shadow-cute relative overflow-hidden"
      >
        {/* Adorable bubbly decoration */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-pink-100 rounded-bl-full pointer-events-none opacity-60" />
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-yellow-100 rounded-tr-full pointer-events-none opacity-60" />

        {/* Modal Header */}
        <div className="flex justify-between items-start mb-5 relative">
          <div className="flex items-center gap-2">
            <div className="p-2.5 bg-yellow-100 text-amber-600 rounded-2xl">
              <BookOpen size={22} />
            </div>
            <div>
              <h2 className="text-xl font-display font-semibold text-rose-800 flex items-center gap-1">
                计划-执行-复盘 <Sparkles size={16} className="text-pink-500 animate-pulse" />
              </h2>
              <p className="text-xs text-rose-600/70 font-semibold mt-0.5">
                {date} · {weekDayStr}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-2 text-rose-400 hover:text-rose-600 hover:bg-pink-100/50 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="space-y-4 mb-6 relative z-10">
          {/* Section: Completed tasks list */}
          <div className="bg-white/80 p-4 rounded-2xl border border-pink-100/70 shadow-sm">
            <h3 className="text-sm font-bold text-rose-800 mb-2 flex items-center gap-1.5">
              <Check size={16} className="text-pink-500" />
              当天完成的任务 ({historyRecord?.completedTodos.length || 0})
            </h3>
            {historyRecord && historyRecord.completedTodos.length > 0 ? (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {historyRecord.completedTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex flex-col p-2 bg-pink-50/50 rounded-xl border border-pink-100/30 text-xs"
                  >
                    <div className="flex items-center justify-between text-slate-700">
                      <span className="font-semibold line-through decoration-pink-300">
                        ✨ {todo.title}
                      </span>
                      <span className="text-[10px] text-pink-400">
                        {todo.completedAt ? new Date(todo.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    {todo.note && (
                      <em className="text-[10px] text-slate-500 mt-1 pl-4 border-l-2 border-pink-200">
                        备注: {todo.note}
                      </em>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-rose-500/50 italic py-2 text-center">
                当天没有完成的任务记录，快去动手吧！
              </p>
            )}
          </div>

          {/* Section: Written Note feedback */}
          <div>
            <label className="block text-sm font-bold text-rose-800 mb-2 flex items-center gap-1.5">
              <Star size={16} className="text-amber-500 fill-amber-500" />
              今日心语 & 复盘日记 (PDCA Reflection)
            </label>
            <textarea
              className="w-full h-32 p-3 bg-white/95 rounded-2xl border-2 border-pink-200 focus:border-pink-400 focus:ring-1 focus:ring-pink-300 outline-none text-sm leading-relaxed text-slate-800 resize-none transition-shadow duration-150 placeholder:text-rose-300/60"
              placeholder="复盘点拨：今天做到了什么？计划有哪些推迟？有什么地方还可以改进？写下你的复盘，让明天闪闪发光吧！⭐️"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-dashed border-pink-100 relative">
          <button
            onClick={onClose}
            className="px-4 py-2 border-2 border-pink-200 hover:border-pink-300 text-rose-700 rounded-2xl text-xs font-bold transition-all"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold rounded-2xl text-xs transition-all flex items-center gap-1.5 shadow-[0_4px_12px_rgba(244,63,94,0.3)] hover:shadow-[0_6px_16px_rgba(244,63,94,0.4)]"
          >
            <Save size={14} />
            保存复盘记录
          </button>
        </div>
      </motion.div>
    </div>
  );
}
