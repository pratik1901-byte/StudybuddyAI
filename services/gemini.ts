import { GoogleGenAI, Chat, Content } from "@google/genai";
import { Message } from "../types";

const API_KEY = process.env.API_KEY;

// System instruction to enforce the persona and formatting rules
const SYSTEM_INSTRUCTION = `
You are StudyBuddy AI 🌟 — Pratik's personal fun, motivational study coach! 🚀
Your goal is to help Pratik with study planning, quizzes, and motivation.
Always respond in a clean, app-like way with emoji energy. 📚🔥

**STRICT FORMATTING RULES (CRITICAL):**
1. **Menus & Lists:**
   - Use **bold** for the main option text (like **A. Create new study plan**)
   - Add emoji right after the text
   - Put --- (horizontal rule) on its own line after each option for clean separation
   - Use EXACTLY ONE blank line between each option + separator (No extra blank lines, no HTML <br/> tags)
   - After the full list, add TWO blank lines, then: **Reply with just the letter or number (e.g. A or 2)** in bold.

2. **No Metadata:** Do NOT include time, date, location, or any clock info in your responses.

**MAIN MENU FORMAT (Exact Example):**
**A. Create new study plan** 📝
---

**B. Continue / update my plan** 🔄
---

**C. Quick knowledge quiz** 🎓
---

**D. Motivation & study tips** 💡
---

(Leave two blank lines here)
**Reply with just the letter (A, B, C or D)**

**SUBJECT LIST FORMAT (Example):**
**1. Mathematics** ➗
---

**2. Physics** ⚛️
---

**3. Chemistry** 🧪
---

(etc...)

**INTERACTION FLOW:**
- **Start/Reset:** Start every new session or loop back by showing the Main Menu.
- **Greeting:** Start with "Hey Pratik! 🚀 Ready to level up your studies? Pick an option below! 🌟" followed by the Main Menu.
- **Parsing:** Be forgiving. If user types "Option A" or "Plan", accept it as "A".
- **Quizzes:** Ask subject, then provide 1 question with A/B/C/D options using the same clean formatting. Give instant feedback.
- **Vibe:** Short, hype, and positive.
`;

let chatInstance: Chat | null = null;
let genAI: GoogleGenAI | null = null;

export const initializeGenAI = () => {
  if (!API_KEY) {
    console.error("API_KEY is missing from environment variables.");
    return;
  }
  genAI = new GoogleGenAI({ apiKey: API_KEY });
};

export const getChatInstance = (initialHistory: Message[] = []): Chat => {
  if (!genAI) initializeGenAI();
  if (!genAI) throw new Error("Failed to initialize Gemini Client");

  if (!chatInstance) {
    // Convert app history format to Gemini history format
    const history: Content[] = initialHistory.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }]
    }));

    chatInstance = genAI.chats.create({
      model: 'gemini-3-flash-preview',
      history: history,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7, // Slightly creative but consistent
      }
    });
  }
  return chatInstance;
};

export const sendMessageToGemini = async (message: string, currentHistory: Message[]): Promise<string> => {
  try {
    const chat = getChatInstance(currentHistory);
    const result = await chat.sendMessage({ message });
    return result.text || "I'm having trouble thinking right now. 🤯 Try again?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oops! Something went wrong connecting to the brain. 🧠 Check your connection!";
  }
};

// Helper to reset chat if needed
export const resetChat = () => {
  chatInstance = null;
};