import * as Speech from 'expo-speech';

type VoiceGender = 'male' | 'female';
type VoicePitch = 'low' | 'normal' | 'high';

interface VoiceOptions {
  gender?: VoiceGender;
  pitch?: VoicePitch;
  rate?: number; // 0.1 to 2.0
}

class VoiceCoachService {
  private currentOptions: VoiceOptions = {
    gender: 'female',
    pitch: 'normal',
    rate: 1.0,
  };

  setVoiceOptions(options: Partial<VoiceOptions>) {
    this.currentOptions = { ...this.currentOptions, ...options };
  }

  getVoiceOptions(): VoiceOptions {
    return this.currentOptions;
  }

  speak(text: string, language: 'ar' | 'en' = 'ar'): void {
    const lang = language === 'ar' ? 'ar-SA' : 'en-US';
    
    // Convert pitch to numeric value
    let pitchValue = 1.0;
    if (this.currentOptions.pitch === 'low') pitchValue = 0.8;
    if (this.currentOptions.pitch === 'high') pitchValue = 1.2;

    Speech.speak(text, {
      language: lang,
      pitch: pitchValue,
      rate: this.currentOptions.rate || 1.0,
      onDone: () => console.log('Speech finished'),
      onError: (error) => console.error('Speech error:', error),
    });
  }

  stop(): void {
    Speech.stop();
  }

  // Predefined voices
  async speakWithPreset(text: string, preset: 'gentle' | 'strict' | 'cheerful', language: 'ar' | 'en' = 'ar'): Promise<void> {
    const presets = {
      gentle: { pitch: 'normal' as VoicePitch, rate: 0.9 },
      strict: { pitch: 'low' as VoicePitch, rate: 1.1 },
      cheerful: { pitch: 'high' as VoicePitch, rate: 1.2 },
    };

    const options = presets[preset];
    this.setVoiceOptions(options);
    this.speak(text, language);
  }

  // Morning briefing with custom voice
  async morningBriefing(language: 'ar' | 'en' = 'ar'): Promise<void> {
    const briefing = language === 'ar'
      ? 'صباح الخير! لديك 3 مهام اليوم. استعد لجلسة عمل مثمرة! 💪'
      : 'Good morning! You have 3 tasks today. Get ready for a productive session! 💪';

    await this.speakWithPreset(briefing, 'cheerful', language);
  }
}

export const VoiceCoach = new VoiceCoachService();
