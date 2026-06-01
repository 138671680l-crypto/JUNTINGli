/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { 
  Plus, 
  Sparkles, 
  Share2, 
  Coffee, 
  Smile, 
  RefreshCw, 
  Copy, 
  Check, 
  CheckSquare, 
  Calendar, 
  BookOpen, 
  Info,
  Trash2,
  Heart
} from 'lucide-react';

import { TodoItem, CompletionHistory, ShareDataPayload, DayHistoryRecord } from './types';
import { formatDate, safeEncodeBase64, safeDecodeBase64, getRandomDisclaimer } from './utils/dateHelper';
import Heatmap from './components/Heatmap';
import TodoCard from './components/TodoCard';
import DailyReviewModal from './components/DailyReviewModal';

// Initial decorative cute todos if storage is empty
const DEFAULT_TODOS: TodoItem[] = [
  {
    id: 'default-1',
    title: '🌸 给自己倒一杯暖洋洋的茉莉清茶',
    note: '保持水分，心情才会变好喔~ (计划-计划完成)',
    completed: false,
    createdAt: new Date().toISOString(),
    color: 'pink',
  },
  {
    id: 'default-2',
    title: '🎯 体验「计划—执行—复盘」日常跟进',
    note: '把当天的任务全部完成后，点击下方的热力图小格子写今日复盘日记吧！',
    completed: false,
    createdAt: new Date().toISOString(),
    color: 'yellow',
  },
  {
    id: 'default-3',
    title: '🧁 每一个完成的任务, 都是送给未来的小礼物~',
    note: '你可以修改、排序，甚至点击右上角的调色盘来更改卡片颜色喔。保持元气！☕',
    completed: true,
    completedAt: formatDate(new Date()),
    createdAt: new Date().toISOString(),
    color: 'green',
  }
];

export default function App() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [history, setHistory] = useState<CompletionHistory>({});
  
  // Input fields for creating new items
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newColor, setNewColor] = useState('pink');

  // Interactive configurations
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [motivationQuote, setMotivationQuote] = useState('');
  
  // Sharing States
  const [sharedPayload, setSharedPayload] = useState<ShareDataPayload | null>(null);
  const [isSharedMode, setIsSharedMode] = useState(false);
  
  // Decorative Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize data on core mount
  useEffect(() => {
    setMotivationQuote(getRandomDisclaimer());

    // 1. Check URL parameters for potential shared payloads
    const queryParams = new URLSearchParams(window.location.search);
    const dataParam = queryParams.get('data');

    if (dataParam) {
      try {
        const decodedStr = safeDecodeBase64(dataParam);
        const parsed: ShareDataPayload = JSON.parse(decodedStr);
        if (parsed && Array.isArray(parsed.todos)) {
          setSharedPayload(parsed);
          setIsSharedMode(true);
          setTodos(parsed.todos);
          setHistory(parsed.history || {});
          showToast('🌸 成功加载共享的任务数据！已进入共享浏览模式。');
          return;
        }
      } catch (e) {
        console.error('Failed to parse share parameter', e);
        showToast('⚠️ 解析共享数据失败，正在加载你自己的本地看板。');
      }
    }

    // 2. Load standard local values from localStorage
    const localTodosStr = localStorage.getItem('cute_todo_items');
    const localHistoryStr = localStorage.getItem('cute_todo_history');

    if (localTodosStr) {
      try {
        setTodos(JSON.parse(localTodosStr));
      } catch {
        setTodos(DEFAULT_TODOS);
      }
    } else {
      setTodos(DEFAULT_TODOS);
      localStorage.setItem('cute_todo_items', JSON.stringify(DEFAULT_TODOS));
    }

    if (localHistoryStr) {
      try {
        setHistory(JSON.parse(localHistoryStr));
      } catch {
        setHistory({});
      }
    } else {
      // Build first pre-completed element in default history to show off heatmap instantly
      const todayStr = formatDate(new Date());
      const initialHistory: CompletionHistory = {
        [todayStr]: {
          date: todayStr,
          completedTodos: [
            {
              id: 'default-3',
              title: '🧁 每一个完成的任务, 都是送给未来的小礼物~',
              note: '你可以修改、排序，甚至点击右上角的调色盘来更改卡片颜色喔。保持元气！☕',
              completedAt: new Date().toISOString()
            }
          ],
          dayNote: '今天试用了这款粉黄搭配的待办工具，色彩超级暖心！完成了茉莉清茶和初体验，复盘真好玩！🧸'
        }
      };
      setHistory(initialHistory);
      localStorage.setItem('cute_todo_history', JSON.stringify(initialHistory));
    }
  }, []);

  // Soft toast trigger
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  // Synchronize dynamic updates back to localStorage on normal updates
  const syncToDisk = (updatedTodos: TodoItem[], updatedHistory: CompletionHistory) => {
    if (isSharedMode) return; // Prevent overwriting their own disk while in preview mode
    localStorage.setItem('cute_todo_items', JSON.stringify(updatedTodos));
    localStorage.setItem('cute_todo_history', JSON.stringify(updatedHistory));
  };

  // Check state toggling helper
  const handleToggleComplete = (id: string) => {
    const todayStr = formatDate(new Date());
    
    const updatedTodos = todos.map((t) => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? todayStr : undefined,
        };
      }
      return t;
    });

    setTodos(updatedTodos);

    // Sync corresponding items with CompletionHistory
    const updatedHistory = { ...history };
    const targetCompleted = updatedTodos.filter((t) => t.completed && t.completedAt === todayStr);

    if (!updatedHistory[todayStr]) {
      updatedHistory[todayStr] = {
        date: todayStr,
        completedTodos: [],
      };
    }

    updatedHistory[todayStr].completedTodos = targetCompleted.map((t) => ({
      id: t.id,
      title: t.title,
      note: t.note,
      completedAt: new Date().toISOString(),
    }));

    setHistory(updatedHistory);
    syncToDisk(updatedTodos, updatedHistory);
    
    // Play motivational nudge
    if (updatedTodos.find((t) => t.id === id)?.completed) {
      showToast('✨ 哇！顺利完成一个计划，获得了小红花奖励！🌸');
    }
  };

  // Add a brand-new custom Todo card
  const handleAddTodo = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTodo: TodoItem = {
      id: `todo-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: newTitle.trim(),
      note: newNote.trim() ? newNote.trim() : undefined,
      completed: false,
      createdAt: new Date().toISOString(),
      color: newColor,
    };

    const updated = [newTodo, ...todos];
    setTodos(updated);
    syncToDisk(updated, history);

    // Reset inputs
    setNewTitle('');
    setNewNote('');
    showToast('✨ 成功将新计划记入了清单，加油！🚀');
  };

  const handleDeleteTodo = (id: string) => {
    const updated = todos.filter((t) => t.id !== id);
    setTodos(updated);
    
    // Also remove from today's history completed list if it was checked
    const todayStr = formatDate(new Date());
    const updatedHistory = { ...history };
    if (updatedHistory[todayStr]) {
      updatedHistory[todayStr].completedTodos = updatedHistory[todayStr].completedTodos.filter(
        (t) => t.id !== id
      );
    }

    setHistory(updatedHistory);
    syncToDisk(updated, updatedHistory);
    showToast('🍯 任务已移出当前看板~');
  };

  const handleUpdateTodo = (id: string, updates: Partial<TodoItem>) => {
    const updated = todos.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setTodos(updated);

    // If notes updated, sync today's completed item history as well
    const todayStr = formatDate(new Date());
    const updatedHistory = { ...history };
    if (updatedHistory[todayStr]) {
      updatedHistory[todayStr].completedTodos = updatedHistory[todayStr].completedTodos.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            title: updates.title || c.title,
            note: updates.note !== undefined ? updates.note : c.note,
          };
        }
        return c;
      });
    }

    setHistory(updatedHistory);
    syncToDisk(updated, updatedHistory);
  };

  // Sorting list logic
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const nextList = [...todos];
    const prevItem = nextList[index - 1];
    nextList[index - 1] = nextList[index];
    nextList[index] = prevItem;
    setTodos(nextList);
    syncToDisk(nextList, history);
  };

  const handleMoveDown = (index: number) => {
    if (index === todos.length - 1) return;
    const nextList = [...todos];
    const nextItem = nextList[index + 1];
    nextList[index + 1] = nextList[index];
    nextList[index] = nextItem;
    setTodos(nextList);
    syncToDisk(nextList, history);
  };

  // Save overall reflection memo for a calendar date
  const handleSaveDayNote = (date: string, noteText: string) => {
    const updatedHistory = { ...history };
    if (!updatedHistory[date]) {
      updatedHistory[date] = {
        date,
        completedTodos: [],
      };
    }
    updatedHistory[date].dayNote = noteText;
    setHistory(updatedHistory);
    syncToDisk(todos, updatedHistory);
    setShowReviewModal(false);
    showToast(`📝 成功保存 ${date} 的复盘日志，每天前行一步！`);
  };

  // "生成共享链接" - Copy base64 parameters to clipboard
  const handleGenerateShareLink = () => {
    const payload: ShareDataPayload = {
      todos,
      history,
    };
    
    const serialized = JSON.stringify(payload);
    const base64Str = safeEncodeBase64(serialized);
    
    // Construct absolute URL mapping
    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = `${baseUrl}?data=${base64Str}`;

    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        showToast('🔗 共享链接已复制到剪贴板！快发给你的小伙伴或保存起来吧 💗');
      })
      .catch((err) => {
        console.error('Copy failure', err);
        showToast('⚠️ 自动复制失败，请手动记录本页面的完整 URL。');
      });
  };

  // Clone/Import Shared Todos back into local storage to claim ownership
  const handleCloneSharedData = () => {
    if (window.confirm('确认要将这段共享的待办及历史复盘数据克隆到你的浏览器本地吗？此操作将替代你现有的本地记录。')) {
      localStorage.setItem('cute_todo_items', JSON.stringify(todos));
      localStorage.setItem('cute_todo_history', JSON.stringify(history));
      setIsSharedMode(false);
      setSharedPayload(null);
      // Clean query params
      window.history.replaceState({}, document.title, window.location.pathname);
      showToast('🌸 太棒啦！已成功克隆数据。你现在拥有对该看板的编辑操作权！');
    }
  };

  // Go back to the user's secure normal list
  const handleReturnToUserDashboard = () => {
    setIsSharedMode(false);
    setSharedPayload(null);
    window.history.replaceState({}, document.title, window.location.pathname);
    
    // Reload local original lists
    const localTodosStr = localStorage.getItem('cute_todo_items');
    const localHistoryStr = localStorage.getItem('cute_todo_history');
    if (localTodosStr) {
      setTodos(JSON.parse(localTodosStr));
    }
    if (localHistoryStr) {
      setHistory(JSON.parse(localHistoryStr));
    } else {
      setHistory({});
    }
    showToast('✨ 已成功返回个人私有待办面板。');
  };

  // Clear all storage for a total reset
  const handleResetAll = () => {
    if (window.confirm('🐱 确认要清空所有待办数据和历史复盘图表吗？这将恢复初始预设。')) {
      localStorage.removeItem('cute_todo_items');
      localStorage.removeItem('cute_todo_history');
      setTodos(DEFAULT_TODOS);
      setHistory({});
      showToast('🌸 清理完毕，已重置到最初的温暖小画卷！');
    }
  };

  const todayStr = formatDate(new Date());
  
  // Completed items count today
  const todayCompletionsCount = todos.filter((t) => t.completed).length;
  // Total active items today
  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFDEE9] to-[#FFE29F] py-10 px-4 sm:px-6 md:px-8 flex items-center justify-center selection:bg-pink-100">
      
      {/* Toast Notification bubble */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-none"
          >
            <div className="bg-white/95 backdrop-blur-md border-4 border-[#FFDEE9] p-4 rounded-2xl shadow-cute flex items-center justify-center text-center gap-2 pointer-events-auto">
              <span className="text-sm font-black text-rose-700">{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-5xl bg-white/75 backdrop-blur-xl rounded-[2.5rem] shadow-cute border-[10px] border-white/60 p-6 sm:p-8 md:p-10 space-y-8">
        
        {/* Banner if Shared Mode */}
        <AnimatePresence>
          {isSharedMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-gradient-to-r from-pink-100 to-yellow-101 p-4 rounded-3xl border-4 border-pink-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pink-100 text-pink-700 rounded-2xl">
                  <Info size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-rose-800">🌸 您正在浏览他人分享的待办卡片！</h4>
                  <p className="text-xs text-rose-700/80">你可以浏览、查看他的历史复盘。克隆到你的本地即可进行个性化编辑与保存。</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 w-full md:w-auto justify-end">
                <button
                  onClick={handleCloneSharedData}
                  className="w-full md:w-auto px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  📥 克隆到我的本地
                </button>
                <button
                  onClick={handleReturnToUserDashboard}
                  className="w-full md:w-auto px-4 py-2 bg-white/80 hover:bg-white text-rose-700 rounded-xl text-xs font-bold border border-pink-200 transition-all cursor-pointer"
                >
                  返回我的看板
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic header row matching Bold Typography theme */}
        <header className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 border-b-4 border-dashed border-[#FFDEE9] pb-8 relative z-10">
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tighter text-[#FF7EB3] leading-none uppercase">
              MY PLANS<span className="text-[#FFCC33]">.</span>
            </h1>
            <p className="text-[#D4848F] font-bold tracking-widest uppercase text-xs sm:text-sm">
              {motivationQuote}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={handleGenerateShareLink}
              className="bg-white hover:bg-pink-50 px-5 py-3 rounded-full text-[#FF7EB3] font-black text-xs shadow-lg shadow-pink-200/40 transition-all scale-100 hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer border border-pink-200"
            >
              <Share2 size={13} />
              SHARE LINK
            </button>
            <div className="bg-[#FFCC33] px-5 py-3 rounded-full text-white font-black text-xs shadow-lg shadow-yellow-200/40 flex items-center gap-2">
              <span className="bg-white/30 text-white px-2 py-0.5 rounded-full text-[10px] tracking-normal font-sans">
                {activeCount}
              </span>
              REMAINING
            </div>
            
            <button
              onClick={() => setMotivationQuote(getRandomDisclaimer())}
              className="p-3 bg-[#FFCC33] hover:bg-[#FFCC33]/90 text-white rounded-full shadow-lg hover:rotate-12 transition-all cursor-pointer"
              title="更换元气心语"
            >
              <Smile size={16} />
            </button>

            {!isSharedMode && (
              <button
                onClick={handleResetAll}
                className="p-3 bg-red-100 hover:bg-red-200 text-rose-600 rounded-full shadow-lg transition-all cursor-pointer"
                title="清空当前所有卡片及历史"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </header>

        {/* Core panel block */}
        <section className="grid grid-cols-1 md:grid-cols-5 gap-6">
          
          {/* Form input + checklist area on Left (3 columns on md) */}
          <div className="md:col-span-3 space-y-6">
            
            {/* Input Form card styled with Bold Typography theme rules */}
            {!isSharedMode && (
              <form onSubmit={handleAddTodo} className="bg-white p-6 rounded-3xl border-4 border-[#FFDEE9] shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b-2 border-[#FFDEE9]">
                  <div className="h-3 w-3 rounded-full bg-[#FF7EB3]" />
                  <h3 className="font-display font-black text-sm text-[#6B5B5D] uppercase tracking-wider">
                    WRITE A NEW PLAN / 今日计划 <Sparkles size={14} className="text-[#FFCC33] inline-block ml-0.5" />
                  </h3>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Write a new task / 例如：清晨瑜伽练习 🧘‍♀️..."
                    className="w-full bg-[#FFF5F7] border-4 border-transparent focus:border-[#FFDEE9] rounded-2xl px-5 py-4 text-sm sm:text-base font-bold text-[#6B5B5D] placeholder:text-[#FFDEE9] shadow-inner outline-none transition-all pr-14"
                  />
                  <button
                    type="submit"
                    className="absolute right-2.5 top-2.5 h-11 w-11 bg-[#FFCC33] hover:bg-[#FFCC33]/90 text-white rounded-xl flex items-center justify-center text-xl font-black shadow-md transition-all cursor-pointer active:scale-95"
                  >
                    +
                  </button>
                </div>
                
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="ADD DETAILS OR REFLECTION IDEAS / 添加更多计划要点与备注特点（选填）☕"
                  className="w-full px-4 py-3 bg-[#FFF5F7] rounded-2xl border-2 border-[#FFDEE9] focus:border-[#FFB3C1] focus:bg-white outline-none text-xs text-[#6B5B5D] leading-relaxed transition-all placeholder:text-[#D4848F]/50 h-16 resize-none font-medium"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[#6B5B5D] font-black uppercase tracking-wider">
                      CARD COLOR / 配色:
                    </span>
                    <div className="flex items-center gap-1">
                      {['pink', 'yellow', 'green', 'purple', 'blue'].map((colorId) => {
                        const styleMap: { [key: string]: string } = {
                          pink: 'bg-[#FFDEE9] border-pink-300',
                          yellow: 'bg-[#FFE29F] border-yellow-300',
                          green: 'bg-emerald-200 border-emerald-300',
                          purple: 'bg-purple-200 border-purple-300',
                          blue: 'bg-sky-200 border-sky-300',
                        };
                        return (
                          <button
                            type="button"
                            key={colorId}
                            onClick={() => setNewColor(colorId)}
                            className={`h-5 w-5 rounded-full border-2 cursor-pointer transition-all ${styleMap[colorId]} ${
                              newColor === colorId ? 'ring-2 ring-[#FF7EB3] ring-offset-1 scale-125' : 'hover:scale-110'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <span className="text-[10px] text-[#D4848F] font-bold tracking-widest uppercase">
                    ⭐️ BOLD ENERGY
                  </span>
                </div>
              </form>
            )}

            {/* Core Card List Block */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="font-display font-bold text-sm text-rose-800 flex items-center gap-1.5">
                  <CheckSquare size={16} className="text-pink-500" />
                  我的日常待办清单 ({todos.length})
                </h3>
                
                {/* Stats overview banner */}
                <div className="text-xs font-semibold text-rose-700/70 bg-white/70 p-1 px-3 rounded-full border border-pink-100">
                  待执行: <span className="text-rose-600 font-bold">{activeCount}</span> / 已完成:{' '}
                  <span className="text-pink-600 font-bold">{todayCompletionsCount}</span>
                </div>
              </div>

              {/* Todo Cards container */}
              {todos.length > 0 ? (
                <LayoutGroup>
                  <motion.div layout className="space-y-3.5">
                    {todos.map((todo, idx) => (
                      <TodoCard
                        key={todo.id}
                        todo={todo}
                        index={idx}
                        totalCount={todos.length}
                        isReadOnly={isSharedMode}
                        onToggleComplete={handleToggleComplete}
                        onDelete={handleDeleteTodo}
                        onUpdate={handleUpdateTodo}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                      />
                    ))}
                  </motion.div>
                </LayoutGroup>
              ) : (
                <div className="bg-white/50 border border-pink-100 rounded-3xl p-12 text-center space-y-3">
                  <span className="text-4xl block animate-bounce">🍦</span>
                  <h4 className="text-sm font-bold text-rose-800/80">今天的清单已经干干净净啦！</h4>
                  <p className="text-xs text-rose-700/60 max-w-sm mx-auto">
                    添加一个新小任务，或者在右侧的热力图上补充复盘日记吧。每天进步一点点！⭐
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Heatmap & Review Details on Right (2 columns on md) */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Guide to PDCA Card */}
            <div className="bg-gradient-to-br from-yellow-100/60 to-orange-100/30 p-5 rounded-3xl border-2 border-yellow-200/60 shadow-sm space-y-3 text-xs text-amber-900">
              <h4 className="font-bold text-rose-800 flex items-center gap-1">
                <BookOpen size={14} className="text-amber-600" />
                什么是「计划—执行—复盘」呢？
              </h4>
              <p className="leading-relaxed">
                这是最经典的高效个人管理习惯（PDCA）：
              </p>
              <ul className="space-y-1.5 list-disc pl-4 font-medium">
                <li>
                  <strong className="text-rose-700">计划 (Plan)：</strong>
                  在卡片上预设今日核心清单，并写下计划要点备注。
                </li>
                <li>
                  <strong className="text-rose-700">执行 (Do)：</strong>
                  全力以赴执行它！完成后勾选并收集每天的小红花。
                </li>
                <li>
                  <strong className="text-rose-700">复盘 (Check-Act)：</strong>
                  在热力图对应日子下，回顾本日反思：有什么突发状况？收获和不足是什么？
                </li>
              </ul>
              <div className="pt-1.5 border-t border-yellow-200/50 flex justify-between items-center text-[11px] text-amber-800">
                <span>🌸 每天一次，生活将变得无比明晰。</span>
              </div>
            </div>

            {/* Active/Selected Daily Reflection card */}
            <div className="bg-white p-5 rounded-3xl border-2 border-pink-200 shadow-warm-pink space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-pink-100">
                <div className="flex items-center gap-1.5">
                  <Calendar size={15} className="text-pink-500" />
                  <span className="font-bold text-xs text-rose-800">
                    复盘手帐：{selectedDate}
                  </span>
                </div>
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="px-3 py-1 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-xl text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  📝 打开复盘本
                </button>
              </div>

              {/* Status information of selected day */}
              {history[selectedDate] ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>本日已完成:</span>
                    <span className="font-bold text-pink-600">
                      {history[selectedDate]?.completedTodos.length || 0} 个任务
                    </span>
                  </div>

                  {history[selectedDate]?.dayNote ? (
                    <div className="p-3 bg-pink-50/50 rounded-2xl border border-pink-100/50 italic text-[11px] text-rose-800 leading-relaxed break-words">
                      &ldquo; {history[selectedDate].dayNote} &rdquo;
                    </div>
                  ) : (
                    <div className="p-3 py-4 text-center bg-amber-50/30 rounded-2xl border border-amber-100 text-[11px] text-amber-800/60">
                      你今天还没有写复盘笔记喔，点击上方“打开复盘本”写下总结吧 ✨
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4 bg-amber-50/20 rounded-2xl border border-dashed border-amber-200 text-[11px] text-amber-800/60">
                  {selectedDate === todayStr ? (
                    <p>今天还没有开始完成任务哦，快去列个计划打个勾吧！🌻</p>
                  ) : (
                    <p>该日期还没有任何历史归档。点击上方“打开复盘本”补齐当时的日志吧 🌱</p>
                  )}
                </div>
              )}
            </div>

          </div>
        </section>

        {/* Heatmap Section spanning full width under content layout */}
        <footer className="w-full relative z-0">
          <Heatmap
            history={history}
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              setSelectedDate(date);
              setShowReviewModal(true);
            }}
            todayCompletionsCount={todayCompletionsCount}
          />
        </footer>
      </div>

      {/* Review Modal Popovers */}
      <AnimatePresence>
        {showReviewModal && (
          <DailyReviewModal
            date={selectedDate}
            historyRecord={history[selectedDate]}
            onSaveNote={handleSaveDayNote}
            onClose={() => setShowReviewModal(false)}
          />
        )}
      </AnimatePresence>

      <div className="text-center text-[10px] text-rose-700/40 mt-12 flex flex-col items-center justify-center gap-1 font-semibold pb-8">
        <p className="flex items-center gap-1">
          Made with <Heart size={10} className="fill-pink-400 text-pink-400 animate-pulse" /> • 你的私人温暖手账
        </p>
        <p>© 2026 元气粉黄待办日记. 你的数据均保存在本地浏览器，请放心记录。</p>
      </div>
    </div>
  );
}
