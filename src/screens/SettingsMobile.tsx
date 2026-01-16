import React, { useState, useEffect } from 'react';
import { View, Text, Switch, Pressable, ScrollView } from 'react-native';
import { useLanguage } from '../lib/LanguageContext';
import { useTheme } from '../lib/ThemeContext';
import { Storage, AppSettings } from '../services/StorageService';
import { Moon, Smartphone, Globe, Download, Zap, RotateCcw } from 'lucide-react-native';

export function SettingsMobile() {
  const { t, isRTL, setLanguage, language } = useLanguage();
  const [settings, setSettings] = useState<AppSettings>({
    language: 'ar',
    offlineModels: false,
    powerSaver: true,
    personaType: 'gentle',
  });

  useEffect(() => {
    const loadSettings = async () => {
      const saved = await Storage.getSettings();
      setSettings(saved);
    };
    loadSettings();
  }, []);

  const updateSetting = async <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await Storage.saveSettings(newSettings);
    
    if (key === 'language') {
      setLanguage(value as 'ar' | 'en');
    }
  };

  const resetApp = async () => {
    await Storage.clearAll();
    // App will show onboarding on next launch
  };
  
  return (
    <ScrollView className="flex-1 bg-slate-950 px-4 pt-12">
      <Text className={`text-white text-2xl font-bold mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings')}</Text>

      {/* Resource Management */}
      <View className="bg-slate-900/50 rounded-3xl border border-slate-800 p-4 mb-4">
        <Text className={`text-slate-400 text-sm font-medium mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>Resources</Text>
        
        <View className={`flex-row items-center justify-between mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <View className={`flex-row items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <View className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center">
                    <Download size={20} color="#94a3b8" />
                </View>
                <View>
                    <Text className={`text-white font-medium ${isRTL ? 'text-right' : 'text-left'}`}>Offline Models</Text>
                    <Text className="text-slate-500 text-xs text-right">Download AI models</Text>
                </View>
            </View>
            <Switch 
              value={settings.offlineModels} 
              onValueChange={(val) => updateSetting('offlineModels', val)}
              trackColor={{ false: "#334155", true: "#06b6d4" }} 
            />
        </View>

        <View className={`flex-row items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
            <View className={`flex-row items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <View className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center">
                    <Zap size={20} color="#94a3b8" />
                </View>
                 <View>
                    <Text className={`text-white font-medium ${isRTL ? 'text-right' : 'text-left'}`}>Power Saver</Text>
                    <Text className="text-slate-500 text-xs text-right">Limit background activity</Text>
                </View>
            </View>
            <Switch 
              value={settings.powerSaver} 
              onValueChange={(val) => updateSetting('powerSaver', val)}
              trackColor={{ false: "#334155", true: "#06b6d4" }} 
            />
        </View>
      </View>

      {/* Language */}
      <View className="bg-slate-900/50 rounded-3xl border border-slate-800 p-4 mb-4">
         <Text className={`text-slate-400 text-sm font-medium mb-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('language')}</Text>
         
         <Pressable 
            onPress={() => updateSetting('language', language === 'ar' ? 'en' : 'ar')}
            className={`flex-row items-center justify-between p-2 rounded-xl active:bg-slate-800 ${isRTL ? 'flex-row-reverse' : ''}`}
         >
            <View className={`flex-row items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <Globe size={20} color="#94a3b8" />
                <Text className="text-white font-medium">{language === 'ar' ? 'العربية' : 'English'}</Text>
            </View>
            <Text className="text-slate-500">{language === 'ar' ? 'En' : 'عربي'}</Text>
         </Pressable>
      </View>

      {/* Voice Settings */}
      <View className="mb-4">
        <Text className={`text-slate-400 text-sm font-semibold mb-3 px-1 ${isRTL ? 'text-right' : 'text-left'}`}>
          {language === 'ar' ? 'إعدادات الصوت' : 'Voice Settings'}
        </Text>
        
        <View className="bg-slate-800/50 border-slate-700 border rounded-3xl p-4 gap-4">
          <View className={`flex-row items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
            <View>
              <Text className={`text-white font-medium ${isRTL ? 'text-right' : 'text-left'}`}>
                {language === 'ar' ? 'نبرة الصوت' : 'Voice Pitch'}
              </Text>
              <Text className="text-slate-500 text-xs">
                {language === 'ar' ? 'منخفض، عادي، أو مرتفع' : 'Low, Normal, or High'}
              </Text>
            </View>
            <View className="flex-row gap-2">
              {['low', 'normal', 'high'].map((pitch) => (
                <Pressable
                  key={pitch}
                  className={`px-3 py-2 rounded-lg ${
                    pitch === 'normal' ? 'bg-cyan-500' : 'bg-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs capitalize">{pitch}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className={`flex-row items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
            <View>
              <Text className={`text-white font-medium ${isRTL ? 'text-right' : 'text-left'}`}>
                {language === 'ar' ? 'سرعة الحديث' : 'Speech Rate'}
              </Text>
              <Text className="text-slate-500 text-xs">
                {language === 'ar' ? 'سريع أو بطيء' : 'Fast or slow'}
              </Text>
            </View>
            <Text className="text-cyan-400 font-bold">1.0x</Text>
          </View>
        </View>
      </View>
      
      <View className="items-center mt-8 mb-4">
        <Text className="text-slate-600 text-xs">Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
}
