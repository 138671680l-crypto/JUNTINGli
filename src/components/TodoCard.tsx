/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronUp, ChevronDown, CheckCircle2, Circle, Trash2, Edit3, Save, Palette, Eye, AlignLeft } from 'lucide-react';
import { TodoItem } from '../types';

interface TodoCardProps {
  key?: React.Key;
  todo: TodoItem;
  index: number;
  totalCount: number;
  isReadOnly: boolean;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<TodoItem>) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

// Available gorgeous pastel styles for dynamic selection
export const CAR_COLORS = [
  { id: 'pink', name: '🌸 粉嫩桃花', bg: 'from-rose-50/90 to-pink-100/70', border: 'border-pink-200', text: 'text-pink-700', activeBadge: 'bg-pink-100 text-pink-700', ring: 'ring-pink-300' },
  { id: 'yellow', name: '🍯 香蕉牛奶', bg: 'from-amber-50/90 to-yellow-100/70', border: 'border-yellow-200', text: 'text-amber-800', activeBadge: 'bg-yellow-100 text-amber-800', ring: 'ring-yellow-300' },
  { id: 'green', name: '🌿 茉莉清茶', bg: 'from-emerald-50/90 to-teal-100/70', border: 'border-emerald-200', text: 'text-emerald-800', activeBadge: 'bg-emerald-100 text-emerald-800', ring: 'ring-emerald-300' },
  { id: 'purple', name: '🔮 芋泥啵啵', bg: 'from-purple-50/90 to-indigo-100/70', border: 'border-purple-200', text: 'text-purple-800', activeBadge: 'bg-purple-100 text-purple-800', ring: 'ring-purple-300' },
  { id: 'blue', name: '💎 海盐汽水', bg: 'from-sky-50/90 to-blue-100/70', border: 'border-sky-200', text: 'text-sky-800', activeBadge: 'bg-blue-100 text-sky-800', ring: 'ring-blue-300' },
];

export default function TodoCard({
  todo,
  index,
  totalCount,
  isReadOnly,
  onToggleComplete,
  onDelete,
  onUpdate,
  onMoveUp,
  onMoveDown,
}: TodoCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editNote, setEditNote] = useState(todo.note || '');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);

  const matchedColor = CAR_COLORS.find((c) => c.id === todo.color) || CAR_COLORS[0];

  const handleSave = () => {
    if (!editTitle.trim()) return;
    onUpdate(todo.id, {
      title: editTitle,
      note: editNote || undefined,
    });
    setIsEditing(false);
    setShowNoteEditor(false);
  };

  const handleColorSelect = (colorId: string) => {
    onUpdate(todo.id, { color: colorId });
    setShowColorPicker(false);
  };

  return (
    <motion.div
      layoutId={`card-${todo.id}`}
      id={`todo-card-${todo.id}`}
      className={`relative rounded-3xl border-4 p-5 bg-gradient-to-br ${matchedColor.bg} ${matchedColor.border} shadow-warm-pink transition-all duration-300`}
      whileHover={isReadOnly ? {} : { y: -4, boxShadow: '0 15px 35px -5px rgba(255, 133, 162, 0.25)' }}
    >
      {/* Top Banner indicating read-only shared items */}
      {isReadOnly && (
        <span className="absolute -top-2.5 right-6 px-2.5 py-0.5 rounded-full text-[10px] bg-rose-200 text-rose-700 font-bold tracking-wider uppercase">
          只读共享
        </span>
      )}

      <div className="flex items-start gap-4">
        {/* Checkbox with thick border style matching theme guidelines */}
        <button
          onClick={() => !isReadOnly && onToggleComplete(todo.id)}
          disabled={isReadOnly}
          className={`h-8 w-8 mt-1 rounded-xl border-4 flex-shrink-0 transition-all flex items-center justify-center cursor-pointer disabled:cursor-not-allowed ${
            todo.completed 
              ? 'bg-pink-brand border-pink-brand text-white' 
              : 'border-pink-soft bg-white hover:border-pink-medium'
          }`}
        >
          {todo.completed && (
            <motion.span 
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              className="text-sm font-black"
            >
              ✔
            </motion.span>
          )}
        </button>

        {/* Content main */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-2 mt-1">
              <input
                type="text"
                className="w-full bg-white p-2.5 border-2 border-pink-soft rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-pink-medium text-[#6B5B5D]"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="事项名称..."
              />
              <textarea
                className="w-full bg-white p-2.5 border-2 border-pink-soft rounded-xl text-xs font-semibold resize-none h-16 focus:outline-none focus:ring-2 focus:ring-pink-medium text-[#6B5B5D]"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="添加任务备注 / 计划思路 / 复盘准备..."
              />
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleSave}
                  className="px-3 py-1.5 bg-pink-brand text-white text-xs font-black rounded-lg flex items-center gap-1 hover:bg-pink-brand/90 cursor-pointer"
                >
                  <Save size={12} />
                  保存
                </button>
                <button
                  onClick={() => {
                    setEditTitle(todo.title);
                    setEditNote(todo.note || '');
                    setIsEditing(false);
                  }}
                  className="px-2.5 py-1.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  取消
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {/* Title display */}
              <h4
                className={`font-display font-black text-lg break-words text-rose-900 ${
                  todo.completed ? 'line-through text-slate-400 decoration-pink-300/80 decoration-4' : ''
                }`}
              >
                {todo.title}
              </h4>

              {/* Note preview if exists, or simple placeholder button to add */}
              {todo.note ? (
                <div className="bg-white/60 p-3 rounded-2xl border-2 border-pink-soft/40 mt-2 flex gap-1.5 items-start">
                  <AlignLeft size={12} className="text-pink-brand mt-0.5 shrink-0" />
                  <p className="text-xs text-[#6B5B5D]/90 font-bold break-words whitespace-pre-wrap leading-relaxed italic">
                    {todo.note}
                  </p>
                </div>
              ) : (
                !isReadOnly && (
                  <button
                    onClick={() => {
                      setShowNoteEditor(!showNoteEditor);
                      setIsEditing(true);
                    }}
                    className="text-[11px] text-[#FF7EB3] hover:text-[#FF7EB3]/90 flex items-center gap-1 mt-1.5 font-black uppercase tracking-wider group cursor-pointer"
                  >
                    <AlignLeft size={11} className="group-hover:scale-110" />
                    + DETAILS / 添加备注
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {/* Right side operations */}
        {!isReadOnly && (
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {/* Quick sorting arrows for seamless layout transitions */}
            <div className="flex flex-col gap-0.5">
              <button
                disabled={index === 0}
                onClick={() => onMoveUp(index)}
                className={`p-1 rounded-lg hover:bg-white/60 text-slate-500 disabled:opacity-25 transition-all cursor-pointer`}
                title="向上移动"
              >
                <ChevronUp size={16} />
              </button>
              <button
                disabled={index === totalCount - 1}
                onClick={() => onMoveDown(index)}
                className={`p-1 rounded-lg hover:bg-white/60 text-slate-500 disabled:opacity-25 transition-all cursor-pointer`}
                title="向下移动"
              >
                <ChevronDown size={16} />
              </button>
            </div>

            {/* Change card color */}
            <div className="relative">
              <button
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="p-1.5 rounded-xl hover:bg-white/60 text-pink-500/85 hover:text-pink-600 cursor-pointer"
                title="选择卡片颜色"
              >
                <Palette size={16} />
              </button>
              
              {/* Color options dropdown popup */}
              <AnimatePresence>
                {showColorPicker && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowColorPicker(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 5 }}
                      className="absolute right-0 mt-1.5 z-20 bg-white p-2 rounded-2xl border border-pink-100 shadow-cute w-36 space-y-1"
                    >
                      {CAR_COLORS.map((color) => (
                        <button
                          key={color.id}
                          onClick={() => handleColorSelect(color.id)}
                          className={`w-full text-left px-2 py-1.5 rounded-xl hover:bg-pink-50/50 flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                            todo.color === color.id ? 'bg-pink-50' : ''
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border border-pink-200 inline-block bg-gradient-to-br ${color.bg}`}
                          />
                          <span className={color.text}>{color.name.split(' ')[1]}</span>
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Edit Title button */}
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-1.5 rounded-xl hover:bg-white/60 text-indigo-500/85 hover:text-indigo-600 cursor-pointer"
              title="编辑内容"
            >
              <Edit3 size={16} />
            </button>

            {/* Trash Delete */}
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1.5 rounded-xl hover:bg-rose-100/85 text-rose-500/85 hover:text-rose-600 cursor-pointer"
              title="删除任务"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
