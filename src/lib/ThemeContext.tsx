import React, { createContext, useContext, useState } from 'react';
import { View } from 'react-native';

type ThemeMode = 'dark'; // Strict dark mode
type AppTheme = 'qatra' | 'echo';

interface ThemeContextType {
  mode: ThemeMode;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>('qatra');
  const mode: ThemeMode = 'dark';

  return (
    <ThemeContext.Provider value={{ mode, theme, setTheme }}>
      <View className="flex-1 bg-slate-950">
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
