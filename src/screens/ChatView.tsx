import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useLanguage } from '../lib/LanguageContext';
import { Storage } from '../services/StorageService';
import { Gemini } from '../services/GeminiService';
import { VoiceCoach } from '../services/VoiceCoach';
// import { SpeechToText } from '../services/SpeechToText'; // Disabled for Expo Go
import { Send, Bot, User, Sparkles, Volume2, Mic, MicOff } from 'lucide-react-native';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export function ChatView() {
  const { t, isRTL, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Initialize with welcome message and set AI language/persona
  useEffect(() => {
    const init = async () => {
      const settings = await Storage.getSettings();
      Gemini.setLanguage(language);
      Gemini.setPersona(settings.personaType);
      
      setMessages([{
        id: '1',
        text: language === 'ar' 
          ? 'مرحباً! 👋 أنا قطرة، مساعدك الذكي. أساعدك في إدارة مهامك وتعلم الإنجليزية. كيف أخدمك اليوم؟' 
          : "Hello! 👋 I'm Qatra, your AI assistant. I help you manage tasks and learn English. How can I help you today?",
        sender: 'ai',
        timestamp: new Date(),
      }]);
    };
    init();
  }, [language]);

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      // Get real AI response
      const aiResponse = await Gemini.sendMessage(inputText);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    VoiceCoach.speak(text, language);
  };

  const toggleVoiceInput = async () => {
    // Disabled for Expo Go - requires development build
    console.log('Voice input requires development build');
    /*
    if (isRecording) {
      await SpeechToText.stopListening();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      await SpeechToText.startListening(
        language,
        (transcript) => {
          setInputText(prev => prev + ' ' + transcript);
        },
        (error) => {
          console.error('Voice error:', error);
          setIsRecording(false);
        }
      );
    }
    */
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-slate-950"
    >
      <View className="flex-1 px-4 pt-4">
        {/* Header */}
        <View className={`flex-row items-center gap-3 mb-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <View className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 items-center justify-center">
            <Sparkles size={20} color="#fff" />
          </View>
          <View className="flex-1">
            <Text className={`text-white text-lg font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
              {language === 'ar' ? 'قطرة AI' : 'Qatra AI'}
            </Text>
            <Text className={`text-slate-500 text-xs ${isRTL ? 'text-right' : 'text-left'}`}>
              Gemini 2.5 Flash
            </Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView 
          ref={scrollViewRef}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 20 }}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg, index) => (
            <Animated.View
              key={msg.id}
              entering={FadeInUp.delay(index * 30).springify()}
              className={`mb-4 flex-row items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <View className={`w-8 h-8 rounded-xl items-center justify-center ${
                msg.sender === 'ai' 
                  ? 'bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/30' 
                  : 'bg-slate-700'
              }`}>
                {msg.sender === 'ai' ? <Bot size={14} color="#06b6d4" /> : <User size={14} color="#94a3b8" />}
              </View>
              <View className={`max-w-[80%] ${msg.sender === 'ai' ? '' : ''}`}>
                <View className={`p-4 rounded-2xl ${
                  msg.sender === 'ai' 
                    ? 'bg-slate-800/80 border border-slate-700/50 rounded-bl-md' 
                    : 'bg-gradient-to-r from-cyan-500 to-teal-500 rounded-br-md'
                }`}>
                  <Text className={`${msg.sender === 'ai' ? 'text-slate-200' : 'text-white'} leading-6 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {msg.text}
                  </Text>
                </View>
                {msg.sender === 'ai' && (
                  <Pressable 
                    onPress={() => speakMessage(msg.text)}
                    className="mt-1 flex-row items-center gap-1 opacity-50"
                  >
                    <Volume2 size={12} color="#64748b" />
                    <Text className="text-slate-500 text-xs">{language === 'ar' ? 'استمع' : 'Listen'}</Text>
                  </Pressable>
                )}
              </View>
            </Animated.View>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <Animated.View 
              entering={FadeIn}
              className="flex-row items-center gap-2 mb-4"
            >
              <View className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/30 items-center justify-center">
                <Bot size={14} color="#06b6d4" />
              </View>
              <View className="bg-slate-800/80 border border-slate-700/50 px-4 py-3 rounded-2xl rounded-bl-md flex-row items-center gap-2">
                <ActivityIndicator size="small" color="#06b6d4" />
                <Text className="text-slate-400 text-sm">{language === 'ar' ? 'قطرة تفكر...' : 'Qatra is thinking...'}</Text>
              </View>
            </Animated.View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View className="flex-row items-center gap-2 py-4 border-t border-slate-800/50">
          {/* Mic Button */}
          <Pressable 
            onPress={toggleVoiceInput}
            disabled={isLoading}
            className={`w-12 h-12 rounded-2xl items-center justify-center ${
              isRecording ? 'bg-red-500' : 'bg-slate-800 border border-slate-700'
            }`}
          >
            {isRecording ? <MicOff size={20} color="#fff" /> : <Mic size={20} color="#94a3b8" />}
          </Pressable>

          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={isRecording 
              ? (language === 'ar' ? '🎙️ تحدث الآن...' : '🎙️ Speak now...') 
              : (language === 'ar' ? 'اسأل قطرة أي شيء...' : 'Ask Qatra anything...')}
            placeholderTextColor={isRecording ? '#ef4444' : '#475569'}
            className={`flex-1 border text-white p-4 rounded-2xl ${
              isRecording ? 'bg-red-500/10 border-red-500/50' : 'bg-slate-800/50 border-slate-700/50'
            }`}
            style={{ textAlign: isRTL ? 'right' : 'left' }}
            onSubmitEditing={sendMessage}
            editable={!isLoading}
          />

          {/* Send Button */}
          <Pressable 
            onPress={sendMessage}
            disabled={isLoading || !inputText.trim()}
            className={`w-12 h-12 rounded-2xl items-center justify-center ${
              isLoading || !inputText.trim() ? 'bg-slate-700' : 'bg-gradient-to-r from-cyan-500 to-teal-500'
            }`}
          >
            <Send size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}


