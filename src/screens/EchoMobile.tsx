import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLanguage } from '../lib/LanguageContext';
import { Gemini } from '../services/GeminiService';
import { VoiceCoach } from '../services/VoiceCoach';
import { Mic, Play, Volume2, RefreshCw, BookOpen, Star, ChevronRight } from 'lucide-react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';

interface DailyWord {
  word: string;
  meaning: string;
  example: string;
}

export function EchoMobile() {
  const { t, isRTL, language } = useLanguage();
  const [dailyWord, setDailyWord] = useState<DailyWord | null>(null);
  const [isLoadingWord, setIsLoadingWord] = useState(true);
  const [learnedWords, setLearnedWords] = useState(0);

  // Load daily word from AI
  useEffect(() => {
    const loadDailyWord = async () => {
      setIsLoadingWord(true);
      Gemini.setLanguage(language);
      const word = await Gemini.getDailyWord();
      setDailyWord(word);
      setIsLoadingWord(false);
    };
    loadDailyWord();
  }, []);

  const speakWord = () => {
    if (dailyWord) {
      VoiceCoach.speak(dailyWord.word, 'en');
      setTimeout(() => {
        VoiceCoach.speak(dailyWord.example, 'en');
      }, 1500);
    }
  };

  const getNewWord = async () => {
    setIsLoadingWord(true);
    Gemini.clearHistory();
    const word = await Gemini.getDailyWord();
    setDailyWord(word);
    setIsLoadingWord(false);
    setLearnedWords(prev => prev + 1);
  };

  return (
    <View className="flex-1 bg-slate-950">
      <ScrollView className="flex-1 px-4 pt-6" showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View className={`flex-row justify-between items-center mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <View>
            <Text className="text-slate-500 text-sm">{language === 'ar' ? 'تعلم الإنجليزية' : 'Learn English'}</Text>
            <Text className="text-white text-2xl font-bold mt-1">صدى Echo</Text>
          </View>
          <View className="flex-row items-center gap-2 bg-amber-500/10 px-4 py-2 rounded-xl">
            <Star size={16} color="#f59e0b" />
            <Text className="text-amber-500 font-bold">{learnedWords} {language === 'ar' ? 'كلمة' : 'words'}</Text>
          </View>
        </View>

        {/* Daily Word Card */}
        <Animated.View entering={FadeIn} className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-3xl p-6 mb-6">
          <View className={`flex-row items-center justify-between mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Text className="text-indigo-400 text-sm font-medium">
              {language === 'ar' ? '📚 كلمة اليوم' : '📚 Word of the Day'}
            </Text>
            <Pressable onPress={getNewWord} className="w-8 h-8 bg-slate-800/50 rounded-lg items-center justify-center">
              <RefreshCw size={16} color="#818cf8" />
            </Pressable>
          </View>
          
          {isLoadingWord ? (
            <View className="py-8 items-center">
              <Text className="text-slate-400">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</Text>
            </View>
          ) : dailyWord && (
            <>
              <View className="items-center py-4">
                <Text className="text-white text-4xl font-bold mb-2">{dailyWord.word}</Text>
                <Text className="text-indigo-300 text-lg">{dailyWord.meaning}</Text>
              </View>
              
              <View className="bg-slate-800/50 rounded-2xl p-4 mt-4">
                <Text className="text-slate-400 text-xs mb-2">{language === 'ar' ? 'مثال:' : 'Example:'}</Text>
                <Text className="text-slate-200 leading-6 italic">"{dailyWord.example}"</Text>
              </View>
              
              <Pressable 
                onPress={speakWord}
                className="mt-4 flex-row items-center justify-center gap-2 bg-indigo-500 py-4 rounded-2xl"
              >
                <Volume2 size={20} color="#fff" />
                <Text className="text-white font-bold">{language === 'ar' ? 'استمع للنطق' : 'Listen'}</Text>
              </Pressable>
            </>
          )}
        </Animated.View>

        {/* Quick Actions */}
        <Text className={`text-white text-lg font-bold mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>
          {language === 'ar' ? 'تعلم المزيد' : 'Learn More'}
        </Text>
        
        <View className="gap-3 pb-6">
          {[
            { icon: Mic, title: language === 'ar' ? 'تدرب على النطق' : 'Speaking Practice', color: '#2dd4bf', bgColor: 'bg-teal-500/10' },
            { icon: BookOpen, title: language === 'ar' ? 'قواعد اللغة' : 'Grammar Tips', color: '#a855f7', bgColor: 'bg-purple-500/10' },
            { icon: Star, title: language === 'ar' ? 'كلماتي المحفوظة' : 'My Vocabulary', color: '#f59e0b', bgColor: 'bg-amber-500/10' },
          ].map((item, index) => (
            <Animated.View key={index} entering={FadeInUp.delay(index * 100)}>
              <Pressable className={`${item.bgColor} border border-slate-700/50 p-4 rounded-2xl flex-row items-center justify-between`}>
                <View className={`flex-row items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <View className="w-12 h-12 rounded-2xl bg-slate-800/50 items-center justify-center">
                    <item.icon size={24} color={item.color} />
                  </View>
                  <Text className="text-white font-medium text-base">{item.title}</Text>
                </View>
                <ChevronRight size={20} color="#64748b" style={{ transform: [{ scaleX: isRTL ? -1 : 1 }] }} />
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
