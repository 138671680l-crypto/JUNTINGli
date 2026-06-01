/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Heart, Flame, Sparkles, MessageCircle } from 'lucide-react';
import { generateHeatmapDays, formatDate, getMondayIndexedDay } from '../utils/dateHelper';
import { CompletionHistory } from '../types';

interface HeatmapProps {
  history: CompletionHistory;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  todayCompletionsCount: number;
}

export default function Heatmap({
  history,
  selectedDate,
  onSelectDate,
  todayCompletionsCount,
}: HeatmapProps) {
  // Generate the 12-week layout (84 days)
  const heatmapDays = generateHeatmapDays(new Date());
  
  // Group days into 12 columns of 7 days (Monday to Sunday)
  const columns: Date[][] = [];
  for (let i = 0; i < 12; i++) {
    columns.push(heatmapDays.slice(i * 7, (i + 1) * 7));
  }

  // Active hover date for custom tooltips
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);

  const getDayCompletions = (dateStr: string) => {
    const todayStr = formatDate(new Date());
    if (dateStr === todayStr) {
      return todayCompletionsCount;
    }
    
    const record = history[dateStr];
    return record ? record.completedTodos.length : 0;
  };

  const getCellColorClass = (count: number) => {
    if (count === 0) return 'bg-amber-50/50 hover:bg-amber-100/50 border border-amber-100/30';
    if (count === 1) return 'bg-pink-100 border border-pink-200 text-pink-700 shadow-[0_2px_8px_rgba(255,182,193,0.3)]';
    if (count === 2) return 'bg-pink-200 border border-pink-300 text-pink-800 shadow-[0_3px_10px_rgba(255,133,162,0.4)]';
    if (count === 3) return 'bg-pink-300 border border-pink-400 text-white shadow-[0_4px_12px_rgba(255,105,180,0.5)]';
    return 'bg-pink-400 border border-pink-500 text-white font-bold shadow-[0_5px_15px_rgba(247,37,133,0.6)] animate-pulse-slow';
  };

  const handleMouseEnter = (e: React.MouseEvent, dateStr: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = e.currentTarget.parentElement?.parentElement?.getBoundingClientRect();
    
    if (parentRect) {
      // Calculate relative position to containing grid
      setTooltipPosition({
        x: rect.left - parentRect.left + rect.width / 2,
        y: rect.top - parentRect.top - 8,
      });
    }
    setHoveredDate(dateStr);
  };

  const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];

  // Calculate stats
  const totalCompleted = Object.values(history).reduce(
    (acc, cur) => acc + cur.completedTodos.length,
    0
  ) + todayCompletionsCount;

  const currentStreak = () => {
    let streak = 0;
    const today = new Date();
    // Start searching from today backwards
    for (let i = 0; i < 90; i++) {
      const checkDate = new Date();
      checkDate.setDate(today.getDate() - i);
      const dateStr = formatDate(checkDate);
      const count = getDayCompletions(dateStr);
      if (count > 0) {
        streak++;
      } else if (i === 0) {
        // If today has 0 completions, we check if yesterday had completions to preserve streak
        continue;
      } else {
        break;
      }
    }
    return streak;
  };

  const streak = currentStreak();

  return (
    <div id="heatmap-container" className="bg-white p-6 rounded-3xl border-4 border-[#FFDEE9] shadow-sm relative overflow-visible">
      {/* Heatmap header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-pink-100 rounded-xl text-pink-500">
            <Calendar size={22} id="calendar-icon" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-lg text-rose-800 flex items-center gap-1.5">
              复盘能量热力图 <Sparkles size={16} className="text-amber-400 animate-spin-slow" />
            </h3>
            <p className="text-xs text-rose-600/70 font-medium">按周一至周日格对齐 · 记录你闪闪发光的每一天</p>
          </div>
        </div>

        {/* Stats markers */}
        <div className="flex items-center gap-3">
          <div className="bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-pink-100 flex items-center gap-1.5 text-xs font-semibold text-pink-600">
            <Heart size={14} className="fill-pink-500 text-pink-500" />
            累计完成: <span className="font-bold text-sm text-pink-700">{totalCompleted}</span> 个
          </div>
          <div className="bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-yellow-200 flex items-center gap-1.5 text-xs font-semibold text-amber-600">
            <Flame size={14} className="fill-amber-500 text-amber-500 animate-bounce" />
            连续坚持: <span className="font-bold text-sm text-amber-700">{streak}</span> 天
          </div>
        </div>
      </div>

      {/* Grid Container */}
      <div className="relative overflow-visible pb-1">
        <div className="flex select-none overflow-x-auto py-2 scrollbar-none">
          {/* Day of Week Labels */}
          <div className="grid grid-rows-7 gap-1.5 pr-2 pt-1 text-[11px] font-bold text-rose-700/60 justify-items-center">
            {dayLabels.map((lbl, idx) => (
              <div key={idx} className="h-6 w-5 flex items-center justify-center">
                {lbl}
              </div>
            ))}
          </div>

          {/* Core Grid Matrix (columns of weeks) */}
          <div className="flex gap-1.5 min-w-max relative overflow-visible flex-1 justify-between">
            {columns.map((columnDays, colIdx) => {
              // Format month text overlays
              const firstDayOfCol = columnDays[0];
              const isFirstOfColMonth = firstDayOfCol.getDate() <= 7;
              const monthLabel = isFirstOfColMonth
                ? `${firstDayOfCol.getMonth() + 1}月`
                : '';

              return (
                <div key={colIdx} className="flex flex-col gap-1.5 relative">
                  {/* Optional Month indicators on top */}
                  {monthLabel && (
                    <span className="absolute -top-5 left-0 text-[10px] font-bold text-rose-700/55 whitespace-nowrap">
                      {monthLabel}
                    </span>
                  )}
                  {columnDays.map((gameDay) => {
                    const dateStr = formatDate(gameDay);
                    const count = getDayCompletions(dateStr);
                    const isSelected = selectedDate === dateStr;

                    return (
                      <motion.button
                        key={dateStr}
                        id={`heatmap-cell-${dateStr}`}
                        whileHover={{ scale: 1.25, zIndex: 30 }}
                        onClick={() => onSelectDate(dateStr)}
                        onMouseEnter={(e) => handleMouseEnter(e, dateStr)}
                        onMouseLeave={() => setHoveredDate(null)}
                        className={`h-6 w-6 rounded-md cursor-pointer transition-all duration-150 relative ${getCellColorClass(
                          count
                        )} ${
                          isSelected
                            ? 'ring-2 ring-rose-400 ring-offset-2 scale-110 z-10'
                            : ''
                        }`}
                        title={dateStr}
                      >
                        {/* Little indicator if daily journal exists */}
                        {history[dateStr]?.dayNote && (
                          <div className="absolute top-0.5 right-0.5 h-1.5 w-1.5 bg-yellow-400 rounded-full border-[0.5px] border-white" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Tooltip on Hover */}
        <AnimatePresence>
          {hoveredDate && tooltipPosition && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              style={{
                position: 'absolute',
                left: `${tooltipPosition.x}px`,
                top: `${tooltipPosition.y}px`,
                transform: 'translateX(-50%) translateY(-100%)',
              }}
              className="z-40 w-56 p-3 bg-white/95 backdrop-blur-md rounded-2xl border-2 border-pink-100 shadow-cute text-xs text-slate-800 pointer-events-none"
            >
              <div className="font-bold text-rose-800 border-b border-pink-100 pb-1 mb-1.5 flex justify-between items-center">
                <span>{hoveredDate}</span>
                <span className="font-display font-medium text-[10px] bg-yellow-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                  周{['日', '一', '二', '三', '四', '五', '六'][new Date(hoveredDate).getDay()]}
                </span>
              </div>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">当日完成次数:</span>
                  <span className="font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded-md">
                    {getDayCompletions(hoveredDate)} 次
                  </span>
                </div>

                {/* List completed plans for that day */}
                {history[hoveredDate] && history[hoveredDate].completedTodos.length > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-dashed border-pink-100">
                    <p className="text-[10px] font-bold text-pink-500/80 mb-1">🎯 已完成的任务:</p>
                    <ul className="space-y-1 pl-1 line-clamp-3">
                      {history[hoveredDate].completedTodos.map((todo, tIdx) => (
                        <li key={tIdx} className="text-[10px] text-slate-600 truncate flex items-center gap-1">
                          <span className="text-pink-400">❤</span> {todo.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Snippet of daily journal note */}
                {history[hoveredDate]?.dayNote && (
                  <div className="mt-2 pt-1.5 border-t border-dashed border-amber-200 bg-yellow-50/50 p-1.5 rounded-lg flex gap-1 items-start">
                    <MessageCircle size={10} className="text-amber-500 mt-0.5 shrink-0" />
                    <p className="text-[10px] text-amber-800 italic line-clamp-2">
                       &ldquo;{history[hoveredDate].dayNote}&rdquo;
                    </p>
                  </div>
                )}
              </div>
              
              {/* Cute arrow indicator */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[8px] w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-white/95" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions / Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-dashed border-pink-100 text-[11px] text-rose-800/60 font-semibold">
        <span className="flex items-center gap-1 animate-pulse">
          ✨ 点击格子可以进行「计划-执行-复盘」每日日记填写喔！
        </span>
        <div className="flex items-center gap-1">
          <span>加油度:</span>
          <span>少</span>
          <div className="h-3 w-3 rounded-sm bg-amber-50/50 border border-amber-100/30" />
          <div className="h-3 w-3 rounded-sm bg-pink-100" />
          <div className="h-3 w-3 rounded-sm bg-pink-200" />
          <div className="h-3 w-3 rounded-sm bg-pink-300" />
          <div className="h-3 w-3 rounded-sm bg-pink-400" />
          <span>满</span>
        </div>
      </div>
    </div>
  );
}
