
import { GoogleGenAI } from "@google/genai";

export const analyzeAbsenceReason = async (reason: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `אנא נתח את סיבת ההיעדרות הבאה ותן המלצה קצרה למנהל (עד 20 מילים): "${reason}"`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "אין תובנות זמינות כרגע.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "נכשל בניתוח הסיבה באמצעות AI.";
  }
};

export const getHistorySummary = async (history: any[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `להלן רשימת היעדרויות אחרונות: ${JSON.stringify(history)}. סכם בקצרה מגמות בולטות בסיבת ההיעדרויות.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text;
  } catch (error) {
    return "לא ניתן היה לסכם את ההיסטוריה.";
  }
};

export const generateBackupPlan = async (
  absentEmployees: any[], 
  presentEmployees: any[], 
  recentBackupLogs: Record<string, string> = {}
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const prompt = `
      תפקידך: אלגוריתם לניהול משמרת חכם. עליך להפיק דוח גיבוי במבנה הבא בלבד:

      מבנה הדוח הנדרש (קריטי):
      1. לכל עובד נעדר, רשום בראש: "נעדר/ת: [שם הנעדר]"
      2. מיד מתחתיו, רשום את המגבים והתחומים/משימות שהם קיבלו בפורמט: "[שם המגבה] - [שם המשימה]"
      3. אסור לכלול הסברים, נפחי עבודה, או לוגיקה בחלק העליון!
      4. הוסף קו מפריד "---" לאחר סיום כל הנעדרים.
      5. בסוף הדוח, תחת הכותרת "פירוט טכני ולוגיקה", פרט את שיקולי הבחירה.

      לוגיקת חלוקה ורוטציה (חובה):
      - פיזור מקסימלי: אל תעמיס על עובד אחד. חלק את משימות הנעדר בין כמה שיותר עובדים נוכחים שמתאימים (בעלי ההרשאות המתאימות).
      - רוטציה ופטור מגיבוי: נתח את יומני הגיבוי האחרונים המצורפים. אם עובד מופיע כמגבה בימים האחרונים, תן לו "פטור" או עדיפות אחרונה לגיבוי היום, לטובת עובדים שטרם גיבו לאחרונה.
      - התאמת הרשאות: עובד יכול לגבות רק משימות שתואמות את ה-permissions שלו.
      - עובדי חירום (isBackupOnly): השתמש בהם רק כמוצא אחרון אם אין עובד רגיל פנוי או מוסמך.

      נתוני המערכת:
      - נעדרים ומשימותיהם: ${JSON.stringify(absentEmployees.map(e => ({ name: e.name, tasks: e.dailyTasks })))}
      - עובדים נוכחים והרשאותיהם: ${JSON.stringify(presentEmployees.map(e => ({ name: e.name, perms: e.permissions, isBackup: e.isBackupOnly })))}
      - יומני גיבוי קודמים (לצורך רוטציה): ${JSON.stringify(recentBackupLogs)}
      
      המטרה: הוגנות מקסימלית ושקט תעשייתי.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });
    return response.text;
  } catch (error) {
    console.error("Backup Generation Error:", error);
    throw error;
  }
};
