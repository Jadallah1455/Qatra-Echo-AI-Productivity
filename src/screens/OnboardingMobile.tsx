import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Shield, Globe, Flame, Heart, Brain } from 'lucide-react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { Storage, AppSettings } from '../services/StorageService';

type Step = 'welcome' | 'language' | 'persona';
type Persona = 'gentle' | 'strict' | 'roast';

interface OnboardingProps {
  onComplete: () => void;
}

export function OnboardingMobile({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [persona, setPersona] = useState<Persona>('gentle');

  const handleComplete = async () => {
    // Save settings to storage
    const settings: AppSettings = {
      language,
      offlineModels: false,
      powerSaver: true,
      personaType: persona,
    };
    await Storage.saveSettings(settings);
    await Storage.setOnboardingComplete();
    onComplete();
  };

  const personas = [
    { id: 'gentle' as Persona, icon: Heart, label: 'لطيف', labelEn: 'Gentle', color: '#2dd4bf' },
    { id: 'strict' as Persona, icon: Brain, label: 'صارم', labelEn: 'Strict', color: '#f59e0b' },
    { id: 'roast' as Persona, icon: Flame, label: 'ناقد', labelEn: 'Roast', color: '#ef4444' },
  ];

  return (
    <View className="flex-1 bg-slate-950 px-6 pt-20 pb-10">
      {step === 'welcome' && (
        <Animated.View entering={FadeIn} className="flex-1 items-center justify-center">
          <View className="w-20 h-20 rounded-full bg-cyan-500/10 items-center justify-center border border-cyan-500/20 mb-8">
            <Shield size={40} color="#06b6d4" />
          </View>
          <Text className="text-white text-3xl font-bold text-center mb-6">مرحباً بك في قطرة وصدى</Text>
          <Text className="text-slate-200 text-center text-lg px-2 leading-7">
            قطرة وصدى هو تطبيقك لتطوير الإنتاجية وتعلم اللغة الإنجليزية.
            {'\n'}اختر لغتك الأساسية للمتابعة.
          </Text>
          <Pressable 
            onPress={() => setStep('language')}
            className="mt-12 bg-cyan-500 py-4 px-12 rounded-full"
          >
            <Text className="text-white font-bold text-lg">متابعة ✓</Text>
          </Pressable>
        </Animated.View>
      )}

      {step === 'language' && (
        <Animated.View entering={FadeInUp} className="flex-1">
          <Text className="text-white text-2xl font-bold text-center mb-8">اختر لغتك</Text>
          
          <View className="flex-row gap-4 justify-center mb-12">
            <Pressable 
              onPress={() => setLanguage('ar')}
              className={`flex-1 py-6 rounded-2xl border-2 items-center ${
                language === 'ar' ? 'bg-cyan-500/20 border-cyan-400' : 'border-slate-700 bg-slate-900/50'
              }`}
            >
              <Text className={`text-xl font-bold ${language === 'ar' ? 'text-white' : 'text-slate-300'}`}>العربية</Text>
            </Pressable>
            <Pressable 
              onPress={() => setLanguage('en')}
              className={`flex-1 py-6 rounded-2xl border-2 items-center ${
                language === 'en' ? 'bg-cyan-500/20 border-cyan-400' : 'border-slate-700 bg-slate-900/50'
              }`}
            >
              <Text className={`text-xl font-bold ${language === 'en' ? 'text-white' : 'text-slate-300'}`}>English</Text>
            </Pressable>
          </View>

          <Pressable 
            onPress={() => setStep('persona')}
            className="bg-cyan-500 py-4 rounded-full items-center"
          >
            <Text className="text-white font-bold text-lg">التالي →</Text>
          </Pressable>
        </Animated.View>
      )}

      {step === 'persona' && (
        <Animated.View entering={FadeInUp} className="flex-1">
          <Text className="text-white text-2xl font-bold text-center mb-2">اختر شخصية المساعد</Text>
          <Text className="text-slate-400 text-center mb-8">كيف تريد أن يتحدث معك قطرة؟</Text>
          
          <View className="gap-4 mb-12">
            {personas.map((p) => (
              <Pressable 
                key={p.id}
                onPress={() => setPersona(p.id)}
                className={`py-5 px-6 rounded-2xl border flex-row items-center gap-4 ${
                  persona === p.id ? 'border-2' : 'border-slate-700'
                }`}
                style={{ borderColor: persona === p.id ? p.color : undefined }}
              >
                <View 
                  className="w-12 h-12 rounded-full items-center justify-center"
                  style={{ backgroundColor: persona === p.id ? `${p.color}20` : '#1e293b' }}
                >
                  <p.icon size={24} color={persona === p.id ? p.color : '#64748b'} />
                </View>
                <View>
                  <Text className={`text-lg font-bold ${persona === p.id ? 'text-white' : 'text-slate-200'}`}>
                    {language === 'ar' ? p.label : p.labelEn}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Pressable 
            onPress={handleComplete}
            className="bg-cyan-500 py-4 rounded-full items-center"
          >
            <Text className="text-white font-bold text-lg">ابدأ الآن 🚀</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}
