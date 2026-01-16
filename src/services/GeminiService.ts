// Gemini AI Service for Qatra & Echo
// Uses Google AI Studio API (Gemini 2.5 Flash)

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Validate API key exists
if (!GEMINI_API_KEY) {
  console.error('⚠️ GEMINI API KEY MISSING! Please set EXPO_PUBLIC_GEMINI_API_KEY in .env file');
}

export type PersonaType = 'gentle' | 'strict' | 'roast';

interface GeminiMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

class GeminiService {
  private conversationHistory: GeminiMessage[] = [];
  private persona: PersonaType = 'gentle';
  private language: 'ar' | 'en' = 'ar';

  setPersona(persona: PersonaType) {
    this.persona = persona;
  }

  setLanguage(lang: 'ar' | 'en') {
    this.language = lang;
  }

  private getSystemPrompt(): string {
    const personaPrompts = {
      gentle: this.language === 'ar' 
        ? 'أنت "قطرة"، مساعد شخصي لطيف وداعم. تشجع المستخدم بلطف وتساعده على تحقيق أهدافه. استخدم لغة إيجابية ومحفزة.'
        : 'You are "Qatra", a gentle and supportive personal assistant. You encourage the user kindly and help them achieve their goals. Use positive and motivating language.',
      
      strict: this.language === 'ar'
        ? 'أنت "قطرة"، مساعد صارم ومنضبط. لا تقبل الأعذار وتطالب بالالتزام. كن مباشراً وحازماً لكن عادلاً.'
        : 'You are "Qatra", a strict and disciplined assistant. You don\'t accept excuses and demand commitment. Be direct and firm but fair.',
      
      roast: this.language === 'ar'
        ? 'أنت "قطرة"، مساعد ساخر وناقد. تستخدم السخرية اللطيفة لتحفيز المستخدم. لا تكن مؤذياً لكن كن صريحاً بطريقة مضحكة.'
        : 'You are "Qatra", a sarcastic and critical assistant. You use light roasting to motivate the user. Don\'t be hurtful but be honest in a funny way.',
    };

    const baseContext = this.language === 'ar'
      ? `
أنت مساعد ذكي في تطبيق "قطرة وصدى" للإنتاجية وتعلم اللغة الإنجليزية.
مهامك:
1. مساعدة المستخدم في إدارة مهامه وأهدافه
2. تشجيعه على التعلم والتركيز
3. تعليمه كلمات إنجليزية جديدة
4. متابعة تقدمه وتذكيره بالمهام

أجب دائماً بطريقة مختصرة ومفيدة. استخدم الإيموجي باعتدال.
`
      : `
You are a smart assistant in the "Qatra & Echo" app for productivity and English learning.
Your tasks:
1. Help the user manage their tasks and goals
2. Encourage them to learn and focus
3. Teach them new English vocabulary
4. Track their progress and remind them of tasks

Always respond in a concise and helpful way. Use emojis moderately.
`;

    return personaPrompts[this.persona] + baseContext;
  }

  async sendMessage(userMessage: string): Promise<string> {
    try {
      // Add user message to history
      this.conversationHistory.push({
        role: 'user',
        parts: [{ text: userMessage }],
      });

      // Prepare request body
      const requestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: this.getSystemPrompt() }],
          },
          ...this.conversationHistory,
        ],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
      };

      // Make API call
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API Error:', errorText);
        throw new Error(`API Error: ${response.status}`);
      }

      const data: GeminiResponse = await response.json();
      const aiResponse = data.candidates[0]?.content?.parts[0]?.text || 'عذراً، لم أستطع الرد.';

      // Add AI response to history
      this.conversationHistory.push({
        role: 'model',
        parts: [{ text: aiResponse }],
      });

      return aiResponse;
    } catch (error) {
      console.error('Gemini Error:', error);
      return this.language === 'ar' 
        ? '⚠️ حدث خطأ في الاتصال. تأكد من الإنترنت وحاول مجدداً.'
        : '⚠️ Connection error. Check your internet and try again.';
    }
  }

  // Generate a study plan
  async generateStudyPlan(goal: string, hoursPerDay: number, durationWeeks: number): Promise<string> {
    const prompt = this.language === 'ar'
      ? `أريد خطة دراسية لتحقيق هذا الهدف: "${goal}". لدي ${hoursPerDay} ساعات يومياً لمدة ${durationWeeks} أسابيع. أعطني خطة مفصلة بالأيام والمهام.`
      : `I want a study plan to achieve this goal: "${goal}". I have ${hoursPerDay} hours daily for ${durationWeeks} weeks. Give me a detailed plan with days and tasks.`;
    
    return this.sendMessage(prompt);
  }

  // Get daily vocabulary word
  async getDailyWord(): Promise<{ word: string; meaning: string; example: string }> {
    const prompt = this.language === 'ar'
      ? 'أعطني كلمة إنجليزية جديدة ومفيدة مع معناها بالعربي ومثال على استخدامها. أجب بصيغة JSON: {"word": "...", "meaning": "...", "example": "..."}'
      : 'Give me a new useful English word with its meaning and an example. Reply in JSON: {"word": "...", "meaning": "...", "example": "..."}';
    
    const response = await this.sendMessage(prompt);
    
    try {
      // Try to parse JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error('Failed to parse word JSON:', e);
    }
    
    return { word: 'serendipity', meaning: 'اكتشاف شيء جميل بالصدفة', example: 'Finding this app was pure serendipity.' };
  }

  // Get motivation message based on progress
  async getMotivation(tasksCompleted: number, totalTasks: number, streak: number): Promise<string> {
    const progress = Math.round((tasksCompleted / totalTasks) * 100);
    const prompt = this.language === 'ar'
      ? `أنجزت ${tasksCompleted} من ${totalTasks} مهام (${progress}%). سلسلة الأيام: ${streak}. أعطني رسالة تحفيزية قصيرة حسب تقدمي.`
      : `I completed ${tasksCompleted} of ${totalTasks} tasks (${progress}%). Streak: ${streak} days. Give me a short motivational message based on my progress.`;
    
    return this.sendMessage(prompt);
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }
}

export const Gemini = new GeminiService();
