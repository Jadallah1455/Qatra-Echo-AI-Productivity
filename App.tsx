import "./src/global.css";
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/lib/ThemeContext';
import { LanguageProvider, useLanguage } from './src/lib/LanguageContext';
import { View, Text, Pressable } from 'react-native';
import { useState, useEffect } from 'react';
import { QatraMobile } from './src/screens/QatraMobile';
import { EchoMobile } from './src/screens/EchoMobile';
import { SettingsMobile } from './src/screens/SettingsMobile';
import { OnboardingMobile } from './src/screens/OnboardingMobile';
import { ChatView } from './src/screens/ChatView';
import { SplashScreenComponent } from './src/components/SplashScreen';
import { Storage } from './src/services/StorageService';
import { SoundEffects } from './src/services/SoundEffects';
import { Target, Mic, Settings, MessageCircle } from 'lucide-react-native';

type Tab = 'qatra' | 'echo' | 'chat' | 'settings';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('qatra');
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const initialize = async () => {
      // Initialize sound effects
      await SoundEffects.initialize();
      
      // Check onboarding
      const isComplete = await Storage.isOnboardingComplete();
      setShowOnboarding(!isComplete);
    };
    initialize();
  }, []);

  // Show splash screen first
  if (showSplash) {
    return <SplashScreenComponent onComplete={() => setShowSplash(false)} />;
  }

  // Loading state
  if (showOnboarding === null) {
    return (
      <View className="flex-1 bg-slate-950 items-center justify-center">
        <Text className="text-white">Loading...</Text>
      </View>
    );
  }

  // Onboarding
  if (showOnboarding) {
    return <OnboardingMobile onComplete={() => setShowOnboarding(false)} />;
  }

  const tabs: { id: Tab; icon: typeof Target; label: string; color: string; activeBg: string }[] = [
    { id: 'qatra', icon: Target, label: t('qatra'), color: '#06b6d4', activeBg: 'bg-cyan-500/10' },
    { id: 'echo', icon: Mic, label: t('echo'), color: '#2dd4bf', activeBg: 'bg-teal-500/10' },
    { id: 'chat', icon: MessageCircle, label: t('chat'), color: '#a855f7', activeBg: 'bg-purple-500/10' },
    { id: 'settings', icon: Settings, label: t('settings'), color: '#f8fafc', activeBg: 'bg-slate-800' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-slate-950" edges={['top', 'left', 'right']}>
      <View className="flex-1">
        {activeTab === 'qatra' && <QatraMobile />}
        {activeTab === 'echo' && <EchoMobile />}
        {activeTab === 'chat' && <ChatView />}
        {activeTab === 'settings' && <SettingsMobile />}
      </View>

      {/* Bottom Tab Bar */}
      <View className="bg-slate-900 border-t border-slate-800 pb-8 pt-4 px-4 flex-row justify-around items-center">
        {tabs.map((tab) => (
          <Pressable key={tab.id} onPress={() => setActiveTab(tab.id)} className="items-center gap-1">
            <View className={`w-12 h-12 rounded-2xl items-center justify-center ${activeTab === tab.id ? tab.activeBg : 'bg-transparent'}`}>
              <tab.icon size={24} color={activeTab === tab.id ? tab.color : '#64748b'} />
            </View>
            <Text className={`text-xs font-medium ${activeTab === tab.id ? 'text-white' : 'text-slate-500'}`}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <ThemeProvider>
          <StatusBar style="light" backgroundColor="#020617" />
          <AppContent />
        </ThemeProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

