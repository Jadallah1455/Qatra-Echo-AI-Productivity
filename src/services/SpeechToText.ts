// @ts-nocheck
// Speech-to-Text Service using expo-speech-recognition
import * as ExpoSpeechRecognition from 'expo-speech-recognition';

class SpeechToTextService {
  private isListening: boolean = false;

  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await ExpoSpeechRecognition.requestPermissionsAsync();
      return status === 'granted';
    } catch {
      return false;
    }
  }

  async startListening(
    language: 'ar' | 'en' = 'ar',
    onResult: (text: string) => void,
    onError?: (error: string) => void
  ): Promise<void> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      onError?.('Microphone permission denied');
      return;
    }

    this.isListening = true;

    try {
      // Set up listeners
      ExpoSpeechRecognition.addOnResultListener((event: any) => {
        if (event.results && event.results.length > 0) {
          const transcript = event.results[0].transcript;
          if (transcript) {
            onResult(transcript);
          }
        }
      });

      ExpoSpeechRecognition.addOnErrorListener((event: any) => {
        console.error('Speech recognition error:', event.error);
        onError?.(event.error || 'Recognition error');
        this.isListening = false;
      });

      ExpoSpeechRecognition.addOnEndListener(() => {
        this.isListening = false;
      });

      // Start recognition
      await ExpoSpeechRecognition.start({
        lang: language === 'ar' ? 'ar-SA' : 'en-US',
        interimResults: true,
        continuous: false,
      });
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
      onError?.('Failed to start');
      this.isListening = false;
    }
  }

  async stopListening(): Promise<void> {
    if (this.isListening) {
      try {
        await ExpoSpeechRecognition.stop();
      } catch (e) {
        console.error('Error stopping:', e);
      }
      this.isListening = false;
    }
  }

  isCurrentlyListening(): boolean {
    return this.isListening;
  }
}

export const SpeechToText = new SpeechToTextService();

