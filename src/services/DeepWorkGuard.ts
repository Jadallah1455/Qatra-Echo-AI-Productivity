import * as Notifications from 'expo-notifications';
import { AppState, AppStateStatus, Platform } from 'react-native';
import * as Device from 'expo-device';

// Configure Notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

class DeepWorkGuardService {
  private isStrictSession: boolean = false;
  private appStateSubscription: any;

  constructor() {
    this.setupNotifications();
  }

  private async setupNotifications() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('deep-work', {
        name: 'Deep Work Guard',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permission not granted');
    }
  }

  // Start a monitored session
  startSession(durationMinutes: number) {
    this.isStrictSession = true;
    console.log(`Starting strict session for ${durationMinutes} mins`);
    
    // Subscribe to app state changes
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  // Stop the session
  stopSession() {
    this.isStrictSession = false;
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
  }

  private handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (this.isStrictSession && nextAppState.match(/inactive|background/)) {
      // User left the app during strict mode!
      await this.triggerGuiltNotification();
    }
  };

  private async triggerGuiltNotification() {
    const messages = [
      "👀 Where are you going? Focus!",
      "📵 You promised yourself 20 minutes.",
      "🔪 Qatra is watching you...",
    ];
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Deep Work Alert 🚨",
        body: randomMsg,
        sound: true,
      },
      trigger: null, // Immediate trigger
    });
  }
}

export const DeepWorkGuard = new DeepWorkGuardService();
