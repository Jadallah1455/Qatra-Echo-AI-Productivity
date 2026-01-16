import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withSequence,
  withDelay,
  FadeIn,
  FadeOut
} from 'react-native-reanimated';
import { Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

// Prevent auto-hiding
SplashScreen.preventAutoHideAsync();

interface SplashProps {
  onComplete: () => void;
}

export function SplashScreenComponent({ onComplete }: SplashProps) {
  const scale = useSharedValue(0.3);
  const opacity = useSharedValue(0);
  const [showContent, setShowContent] = useState(true);

  useEffect(() => {
    // Animate logo
    scale.value = withSequence(
      withSpring(1.2, { damping: 5 }),
      withSpring(1, { damping: 8 })
    );
    
    opacity.value = withDelay(200, withSpring(1));

    // Hide splash after 2.5s
    const timer = setTimeout(() => {
      setShowContent(false);
      setTimeout(() => {
        SplashScreen.hideAsync();
        onComplete();
      }, 500);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!showContent) return null;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0f172a', '#1e293b', '#334155']}
        style={StyleSheet.absoluteFill}
      />
      
      <Animated.View 
        entering={FadeIn.duration(400)}
        exiting={FadeOut.duration(400)}
        style={styles.content}
      >
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <View style={styles.glowOuter}>
            <View style={styles.glowInner}>
              <Sparkles size={80} color="#06b6d4" strokeWidth={1.5} />
            </View>
          </View>
        </Animated.View>

        <Animated.View 
          style={[logoStyle, { marginTop: 32 }]}
        >
          <Text style={styles.titleAr}>قطرة وصدى</Text>
          <Text style={styles.subtitleEn}>Your AI Companion</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>✨ Powered by Gemini AI</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowOuter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(6, 182, 212, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 10,
  },
  titleAr: {
    fontSize: 42,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitleEn: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    fontWeight: '300',
    letterSpacing: 1,
  },
  badge: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.2)',
  },
  badgeText: {
    color: '#06b6d4',
    fontSize: 12,
    fontWeight: '600',
  },
});
