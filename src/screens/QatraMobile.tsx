import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Modal } from 'react-native';
import { useLanguage } from '../lib/LanguageContext';
import { Storage, Task } from '../services/StorageService';
import { Gemini } from '../services/GeminiService';
import { DeepWorkGuard } from '../services/DeepWorkGuard';
import { SoundEffects } from '../services/SoundEffects';
import { 
  CheckCircle2, Circle, Clock, Target, Lock, Plus, X, 
  TrendingUp, Flame, Calendar, ChevronRight, Sparkles
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

export function QatraMobile() {
  const { t, isRTL, language } = useLanguage();
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('30 mins');
  const [streak, setStreak] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [aiTip, setAiTip] = useState('');

  // Load tasks and stats
  useEffect(() => {
    const loadData = async () => {
      const storedTasks = await Storage.getTasks();
      if (storedTasks.length === 0) {
        const defaults = [
          { title: language === 'ar' ? 'تأمل صباحي' : 'Morning Meditation', time: '10 mins', status: 'pending' as const, category: 'wellness' },
          { title: language === 'ar' ? 'جلسة عمل عميق' : 'Deep Work Session', time: '2 hours', status: 'pending' as const, category: 'work' },
          { title: language === 'ar' ? 'مراجعة الأهداف' : 'Review Goals', time: '15 mins', status: 'pending' as const, category: 'planning' },
        ];
        for (const task of defaults) {
          await Storage.addTask(task);
        }
        setTasks(await Storage.getTasks());
      } else {
        setTasks(storedTasks);
      }
      
      const stats = await Storage.getStats();
      setStreak(stats.streakDays);
      setCompletedToday(storedTasks.filter(t => t.status === 'done').length);
    };
    loadData();
  }, [language]);

  // Get AI tip
  useEffect(() => {
    const getAiTip = async () => {
      if (tasks.length > 0) {
        Gemini.setLanguage(language);
        const tip = await Gemini.getMotivation(completedToday, tasks.length, streak);
        setAiTip(tip);
      }
    };
    if (completedToday > 0 || streak > 0) {
      getAiTip();
    }
  }, [completedToday]);

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    await Storage.updateTaskStatus(taskId, newStatus as Task['status']);
    const updated = await Storage.getTasks();
    setTasks(updated);
    setCompletedToday(updated.filter(t => t.status === 'done').length);
    
    // Play sound effect
    if (newStatus === 'done') {
      SoundEffects.playTaskComplete();
      
      // Check for streak milestone
      if (completedToday + 1 === tasks.length) {
        setTimeout(() => SoundEffects.playCelebration(), 300);
      }
    }
  };

  const addNewTask = async () => {
    if (!newTaskTitle.trim()) return;
    await Storage.addTask({
      title: newTaskTitle,
      time: newTaskTime,
      status: 'pending',
      category: 'custom',
    });
    setTasks(await Storage.getTasks());
    setNewTaskTitle('');
    setShowAddTask(false);
    
    // Play sound effect
    SoundEffects.playTaskAdd();
  };

  const toggleFocusMode = () => {
    if (isFocusMode) {
      DeepWorkGuard.stopSession();
      setIsFocusMode(false);
      SoundEffects.playFocusEnd();
    } else {
      DeepWorkGuard.startSession(25);
      setIsFocusMode(true);
      SoundEffects.playFocusStart();
    }
  };

  const progress = tasks.length > 0 ? Math.round((completedToday / tasks.length) * 100) : 0;

  return (
    <View className={`flex-1 bg-slate-950 ${isFocusMode ? 'border-4 border-red-500/50 rounded-[32px]' : ''}`}>
      <ScrollView className="flex-1 px-4 pt-6" showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View className={`flex-row justify-between items-center mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <View>
            <Text className="text-slate-500 text-sm">{language === 'ar' ? 'مرحباً' : 'Hello'} 👋</Text>
            <Text className="text-white text-2xl font-bold mt-1">
              {new Date().toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long', day: 'numeric', month: 'short' })}
            </Text>
          </View>
          <Pressable 
            onPress={toggleFocusMode}
            className={`h-12 px-5 rounded-2xl flex-row items-center gap-2 border ${
              isFocusMode 
                ? 'bg-red-500/10 border-red-500' 
                : 'bg-cyan-500/10 border-cyan-500/30'
            }`}
          >
            {isFocusMode ? <Lock size={18} color="#ef4444" /> : <Target size={18} color="#06b6d4" />}
            <Text className={`font-bold ${isFocusMode ? 'text-red-500' : 'text-cyan-500'}`}>
              {isFocusMode ? (language === 'ar' ? 'صارم' : 'Strict') : (language === 'ar' ? 'تركيز' : 'Focus')}
            </Text>
          </Pressable>
        </View>

        {/* Progress Card */}
        <Animated.View entering={FadeIn} className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-3xl p-5 mb-6">
          <View className={`flex-row justify-between items-center mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <View className={`flex-row items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <View className="w-12 h-12 rounded-2xl bg-cyan-500/10 items-center justify-center">
                <TrendingUp size={24} color="#06b6d4" />
              </View>
              <View>
                <Text className="text-slate-400 text-sm">{language === 'ar' ? 'التقدم اليوم' : 'Today\'s Progress'}</Text>
                <Text className="text-white text-2xl font-bold">{progress}%</Text>
              </View>
            </View>
            <View className={`flex-row items-center gap-2 bg-orange-500/10 px-3 py-2 rounded-xl ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Flame size={16} color="#f97316" />
              <Text className="text-orange-500 font-bold">{streak} {language === 'ar' ? 'يوم' : 'days'}</Text>
            </View>
          </View>
          
          {/* Progress Bar */}
          <View className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <View 
              className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </View>
          
          <Text className="text-slate-500 text-sm mt-3 text-center">
            {completedToday}/{tasks.length} {language === 'ar' ? 'مهام مكتملة' : 'tasks completed'}
          </Text>
        </Animated.View>

        {/* AI Tip */}
        {aiTip && (
          <Animated.View entering={FadeInDown} className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-4 mb-6 flex-row items-start gap-3">
            <Sparkles size={20} color="#a855f7" />
            <Text className={`flex-1 text-purple-300 text-sm leading-6 ${isRTL ? 'text-right' : 'text-left'}`}>{aiTip}</Text>
          </Animated.View>
        )}

        {/* Task List Header */}
        <View className={`flex-row justify-between items-center mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <Text className="text-white text-lg font-bold">{language === 'ar' ? 'المهام' : 'Tasks'}</Text>
          <Pressable 
            onPress={() => setShowAddTask(true)}
            className="w-10 h-10 bg-cyan-500 rounded-xl items-center justify-center"
          >
            <Plus size={20} color="#fff" />
          </Pressable>
        </View>

        {/* Task List */}
        <View className="gap-3 pb-6">
          {tasks.map((task, index) => (
            <Animated.View 
              key={task.id} 
              entering={FadeInDown.delay(index * 50)}
              className={`bg-slate-800/50 border border-slate-700/50 p-4 rounded-2xl flex-row items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <View className={`flex-row items-center gap-4 flex-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Pressable 
                  onPress={() => toggleTaskStatus(task.id, task.status)}
                  className={`w-7 h-7 rounded-lg items-center justify-center ${
                    task.status === 'done' ? 'bg-teal-500' : 'border-2 border-slate-600'
                  }`}
                >
                  {task.status === 'done' && <CheckCircle2 size={16} color="#fff" />}
                </Pressable>
                <View className="flex-1">
                  <Text className={`text-base font-medium ${task.status === 'done' ? 'text-slate-500 line-through' : 'text-white'} ${isRTL ? 'text-right' : 'text-left'}`}>
                    {task.title}
                  </Text>
                  <View className={`flex-row items-center gap-1 mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <Clock size={12} color="#64748b" />
                    <Text className="text-slate-500 text-xs">{task.time}</Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>
      </ScrollView>

      {/* Add Task Modal */}
      <Modal visible={showAddTask} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-slate-900 rounded-t-3xl p-6 border-t border-slate-700">
            <View className={`flex-row justify-between items-center mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <Text className="text-white text-xl font-bold">{language === 'ar' ? 'مهمة جديدة' : 'New Task'}</Text>
              <Pressable onPress={() => setShowAddTask(false)}>
                <X size={24} color="#64748b" />
              </Pressable>
            </View>
            
            <TextInput
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              placeholder={language === 'ar' ? 'عنوان المهمة...' : 'Task title...'}
              placeholderTextColor="#475569"
              className="bg-slate-800 border border-slate-700 text-white p-4 rounded-2xl mb-4"
              style={{ textAlign: isRTL ? 'right' : 'left' }}
            />
            
            <View className="flex-row gap-3 mb-6">
              {['15 mins', '30 mins', '1 hour', '2 hours'].map(time => (
                <Pressable
                  key={time}
                  onPress={() => setNewTaskTime(time)}
                  className={`flex-1 py-3 rounded-xl items-center ${
                    newTaskTime === time ? 'bg-cyan-500' : 'bg-slate-800 border border-slate-700'
                  }`}
                >
                  <Text className={newTaskTime === time ? 'text-white font-bold' : 'text-slate-400'}>{time}</Text>
                </Pressable>
              ))}
            </View>
            
            <Pressable 
              onPress={addNewTask}
              className="bg-gradient-to-r from-cyan-500 to-teal-500 py-4 rounded-2xl items-center"
            >
              <Text className="text-white font-bold text-lg">{language === 'ar' ? 'إضافة' : 'Add Task'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
