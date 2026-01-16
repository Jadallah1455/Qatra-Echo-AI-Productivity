import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys for storage
const STORAGE_KEYS = {
  TASKS: '@qatra_tasks',
  SETTINGS: '@app_settings',
  VOCABULARY: '@echo_vocabulary',
  ONBOARDING: '@onboarding_completed',
  STATS: '@user_stats',
};

// Task type
export interface Task {
  id: string;
  title: string;
  time: string;
  status: 'pending' | 'done' | 'missed';
  category: string;
  createdAt: string;
}

// Settings type
export interface AppSettings {
  language: 'ar' | 'en';
  offlineModels: boolean;
  powerSaver: boolean;
  personaType: 'gentle' | 'strict' | 'roast';
}

// Vocabulary word type
export interface VocabWord {
  id: string;
  word: string;
  meaning: string;
  pronunciation: string;
  learned: boolean;
}

// Stats type
export interface UserStats {
  totalFocusMinutes: number;
  tasksCompleted: number;
  streakDays: number;
  lastActiveDate: string;
}

class StorageService {
  // ==================== TASKS ====================
  async getTasks(): Promise<Task[]> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error('Error reading tasks:', e);
      return [];
    }
  }

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks:', e);
    }
  }

  async addTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    const tasks = await this.getTasks();
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    await this.saveTasks(tasks);
    return newTask;
  }

  async updateTaskStatus(taskId: string, status: Task['status']): Promise<void> {
    const tasks = await this.getTasks();
    const index = tasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
      tasks[index].status = status;
      await this.saveTasks(tasks);
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    await this.saveTasks(filtered);
  }

  // ==================== SETTINGS ====================
  async getSettings(): Promise<AppSettings> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return json ? JSON.parse(json) : {
        language: 'ar',
        offlineModels: false,
        powerSaver: true,
        personaType: 'gentle',
      };
    } catch (e) {
      console.error('Error reading settings:', e);
      return {
        language: 'ar',
        offlineModels: false,
        powerSaver: true,
        personaType: 'gentle',
      };
    }
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  }

  // ==================== VOCABULARY ====================
  async getVocabulary(): Promise<VocabWord[]> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEYS.VOCABULARY);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error('Error reading vocabulary:', e);
      return [];
    }
  }

  async addWord(word: Omit<VocabWord, 'id'>): Promise<VocabWord> {
    const vocab = await this.getVocabulary();
    const newWord: VocabWord = {
      ...word,
      id: Date.now().toString(),
    };
    vocab.push(newWord);
    await AsyncStorage.setItem(STORAGE_KEYS.VOCABULARY, JSON.stringify(vocab));
    return newWord;
  }

  async markWordLearned(wordId: string): Promise<void> {
    const vocab = await this.getVocabulary();
    const index = vocab.findIndex(w => w.id === wordId);
    if (index !== -1) {
      vocab[index].learned = true;
      await AsyncStorage.setItem(STORAGE_KEYS.VOCABULARY, JSON.stringify(vocab));
    }
  }

  // ==================== STATS ====================
  async getStats(): Promise<UserStats> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEYS.STATS);
      return json ? JSON.parse(json) : {
        totalFocusMinutes: 0,
        tasksCompleted: 0,
        streakDays: 0,
        lastActiveDate: '',
      };
    } catch (e) {
      console.error('Error reading stats:', e);
      return {
        totalFocusMinutes: 0,
        tasksCompleted: 0,
        streakDays: 0,
        lastActiveDate: '',
      };
    }
  }

  async updateStats(updates: Partial<UserStats>): Promise<void> {
    const stats = await this.getStats();
    const updatedStats = { ...stats, ...updates };
    await AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(updatedStats));
  }

  async incrementFocusTime(minutes: number): Promise<void> {
    const stats = await this.getStats();
    stats.totalFocusMinutes += minutes;
    await AsyncStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  }

  // ==================== ONBOARDING ====================
  async isOnboardingComplete(): Promise<boolean> {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING);
    return value === 'true';
  }

  async setOnboardingComplete(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, 'true');
  }

  // ==================== CLEAR ALL ====================
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  }
}

export const Storage = new StorageService();
