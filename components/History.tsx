
import React, { useState, useEffect } from 'react';
import { ICONS } from '../constants';
import { getHistorySummary } from '../services/geminiService';
import { AbsenceReport } from '../types';

const History: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'absences' | 'backups'>('absences');
  const [history, setHistory] = useState<AbsenceReport[]>([]);
  const [backupLogs, setBackupLogs] = useState<Record<string, string>>({});
  const [selectedLogDate, setSelectedLogDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState<string>('מייצר סיכום AI...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('hr_history') || '[]');
    const savedLogs = JSON.parse(localStorage.getItem('hr_backup_logs') || '{}');
    setHistory(savedHistory);
    setBackupLogs(savedLogs);

    const fetchSummary = async () => {
      if (savedHistory.length > 0) {
        const res = await getHistorySummary(savedHistory);
        setSummary(res || 'אין סיכום זמין');
      } else {
        setSummary('טרם בוצעו דיווחי היעדרות במערכת.');
      }
      setLoading(false);
    };
    fetchSummary();
  }, []);

  const clearHistory = () => {
    if (confirm('האם אתה בטוח שברצונך למחוק את כל היסטוריית הדיווחים?')) {
      localStorage.setItem('hr_history', '[]');
      localStorage.setItem('hr_backup_logs', '{}');
      setHistory([]);
      setBackupLogs({});
      setSummary('ההיסטוריה נמחקה.');
    }
  };

  const selectedLog = backupLogs[selectedLogDate];

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">היסטוריית נתונים</h1>
          <p className="text-slate-500 text-sm">מעקב אחר היעדרויות קודמות ויומני גיבוי</p>
        </div>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100 transition-colors"
          >
            מחיקת כל הנתונים
          </button>
        )}
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white mb-8 shadow-lg">
        <div className="flex items-center mb-4">
          <div className="p-2 bg-white/20 rounded-lg ml-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
            </svg>
          </div>
          <h2 className="text-lg font-bold">סיכום מגמות AI</h2>
        </div>
        {loading ? (
          <div className="h-10 w-full bg-white/10 animate-pulse rounded-lg"></div>
        ) : (
          <p className="text-sm leading-relaxed text-blue-50">
            {summary}
          </p>
        )}
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 mb-6 bg-slate-200/50 p-1.5 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('absences')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${activeTab === 'absences' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          רשימת היעדרויות
        </button>
        <button 
          onClick={() => setActiveTab('backups')}
          className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all ${activeTab === 'backups' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          יומן גיבויים (Log)
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
        {activeTab === 'absences' ? (
          history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs uppercase font-bold tracking-wider">
                    <th className="px-6 py-4">עובד</th>
                    <th className="px-6 py-4">סוג</th>
                    <th className="px-6 py-4">תאריך</th>
                    <th className="px-6 py-4">סיבה</th>
                    <th className="px-6 py-4">סטטוס</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-900">{report.employeeName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                          report.type === 'Sick' ? 'bg-rose-50 text-rose-600' :
                          report.type === 'Vacation' ? 'bg-emerald-50 text-emerald-600' :
                          report.type === 'Reserve' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {report.type === 'Sick' ? 'מחלה' : 
                           report.type === 'Vacation' ? 'חופשה' : 
                           report.type === 'Reserve' ? 'מילואים' : 'אישי'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-mono">
                        {report.startDate}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                        {report.reason}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-emerald-600 text-xs font-bold">
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full ml-2"></div>
                          אושר
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-300">
              <ICONS.History className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-bold">אין היסטוריית דיווחים</p>
            </div>
          )
        ) : (
          <div className="p-8">
            <div className="max-w-md mx-auto mb-8 text-center">
              <label className="block text-xs font-black text-slate-400 mb-2 uppercase">בחר תאריך לצפייה בגיבוי</label>
              <div className="relative">
                 <input 
                  type="date" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-6 text-right font-black focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                  value={selectedLogDate}
                  onChange={(e) => setSelectedLogDate(e.target.value)}
                 />
              </div>
            </div>

            {selectedLog ? (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-black text-slate-900">תוכנית גיבוי - {selectedLogDate}</h3>
                  <button 
                    onClick={() => {
                      const printWindow = window.open('', '_blank');
                      if (printWindow) {
                        printWindow.document.write(`<html><body dir="rtl" style="font-family: sans-serif; padding: 40px;"><h1>דוח גיבוי לתאריך ${selectedLogDate}</h1><pre style="white-space: pre-wrap;">${selectedLog}</pre></body></html>`);
                        printWindow.document.close();
                        printWindow.print();
                      }
                    }}
                    className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100"
                  >
                    הדפסת דוח
                  </button>
                </div>
                <div className="bg-slate-50 rounded-[24px] p-6 border border-slate-100 text-slate-700 leading-relaxed whitespace-pre-wrap text-sm shadow-inner min-h-[200px]">
                  {selectedLog}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-300 bg-slate-50/50 rounded-[32px] border border-dashed border-slate-200">
                <ICONS.Clipboard className="w-12 h-12 mb-4 opacity-20" />
                <p className="font-bold text-sm">לא נוצרה תוכנית גיבוי לתאריך זה</p>
                <p className="text-xs mt-1">תוכניות גיבוי נשמרות באופן אוטומטי בעת יצירתן במסך הדיווח</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
