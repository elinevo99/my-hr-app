
import React, { useState, useEffect } from 'react';
import { ICONS } from '../constants';
import { AbsenceType, Employee, AbsenceReport as IAbsenceReport } from '../types';
import { generateBackupPlan } from '../services/geminiService';

const AbsenceReport: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<Set<string>>(new Set());
  const [absenceType, setAbsenceType] = useState<AbsenceType>('Sick');
  
  const [loading, setLoading] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [backupPlan, setBackupPlan] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('hr_employees');
    if (saved) {
      setEmployees(JSON.parse(saved));
    }
  }, []);

  const date = new Date(selectedDate);
  const dayIndex = date.getDay();
  const dayMap = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];
  const hebrewDay = dayMap[dayIndex];

  const filteredEmployees = employees.filter(e => 
    e.name.includes(searchTerm) || (e.email && e.email.includes(searchTerm))
  );

  const toggleEmployee = (id: string) => {
    const newSelection = new Set(selectedEmployeeIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedEmployeeIds(newSelection);
  };

  const handleConfirm = () => {
    if (selectedEmployeeIds.size === 0) return;
    
    setLoading(true);
    const history = JSON.parse(localStorage.getItem('hr_history') || '[]');
    
    const newReports: IAbsenceReport[] = Array.from(selectedEmployeeIds).map((id: string): IAbsenceReport => {
      const emp = employees.find(e => e.id === id);
      return {
        id: Math.random().toString(36).substr(2, 9),
        employeeId: id,
        employeeName: emp?.name || 'עובד לא מזוהה',
        startDate: selectedDate,
        endDate: selectedDate,
        type: absenceType,
        reason: absenceType === 'Sick' ? 'מחלה' : absenceType === 'Vacation' ? 'חופשה' : 'מילואים',
        status: 'Approved'
      };
    });

    const updatedHistory = [...newReports, ...history];
    localStorage.setItem('hr_history', JSON.stringify(updatedHistory));

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setSelectedEmployeeIds(new Set());
      }, 3000);
    }, 1000);
  };

  const handleCreateBackup = async () => {
    if (selectedEmployeeIds.size === 0) return;
    
    setBackupLoading(true);
    setErrorMessage(null);

    try {
      const selectedAbsent = employees.filter(e => selectedEmployeeIds.has(e.id));
      const absentWhoShouldWork = selectedAbsent.filter(e => e.workDays.includes(hebrewDay));
      
      if (absentWhoShouldWork.length === 0) {
        setBackupPlan(`ביום ${hebrewDay}' העובדים שנבחרו אינם רשומים כעובדים (על פי הגדרת ימי העבודה שלהם). לפיכך, אין צורך ביצירת סבב גיבוי למשימותיהם.`);
        setBackupLoading(false);
        return;
      }

      const present = employees.filter(e => !selectedEmployeeIds.has(e.id) && e.workDays.includes(hebrewDay));
      
      if (present.length === 0) {
        setBackupPlan("לא נמצאו עובדים נוכחים ביום זה שניתן להטיל עליהם את הגיבוי.");
        setBackupLoading(false);
        return;
      }

      // Fetch backup logs for rotation analysis
      const backupLogs = JSON.parse(localStorage.getItem('hr_backup_logs') || '{}');
      
      const plan = await generateBackupPlan(absentWhoShouldWork, present, backupLogs);
      
      if (plan) {
        // Save to logs for history view
        const updatedLogs = { ...backupLogs, [selectedDate]: plan };
        localStorage.setItem('hr_backup_logs', JSON.stringify(updatedLogs));
        setBackupPlan(plan);
      } else {
        setBackupPlan('לא ניתן היה לייצר תוכנית גיבוי.');
      }
    } catch (err: any) {
      console.error(err);
      let msg = "שגיאה בחיבור ל-AI.";
      if (err.message?.includes("entity was not found") || err.message?.includes("404")) {
        msg = "המערכת לא זיהתה את המודל או מפתח ה-API. אנא לחץ על כפתור 'הגדר מפתח API' למעלה.";
      }
      setErrorMessage(msg);
    } finally {
      setBackupLoading(false);
    }
  };

  const getAbsenceTypeText = (type: AbsenceType) => {
    switch(type) {
      case 'Sick': return 'מחלה';
      case 'Vacation': return 'חופשה';
      case 'Reserve': return 'מילואים';
      default: return 'אחר';
    }
  };

  return (
    <div className="relative pb-32 animate-in fade-in duration-500">
      <div className="mb-8 text-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-4">דיווח היעדרות יומי</h1>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="w-full sm:w-auto">
            <label className="block text-xs font-bold text-slate-400 mb-1 uppercase text-right">תאריך (יום {hebrewDay}')</label>
            <input
              type="date"
              className="w-full sm:w-48 bg-slate-50 border border-slate-200 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-right font-bold"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          
          <div className="w-full sm:w-auto">
            <label className="block text-xs font-bold text-slate-400 mb-1 uppercase text-right">סוג היעדרות</label>
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              {(['Sick', 'Vacation', 'Reserve'] as AbsenceType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setAbsenceType(type)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    absenceType === type 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {getAbsenceTypeText(type)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="mb-6 relative max-w-md mx-auto">
          <input
            type="text"
            placeholder="חפש עובד..."
            className="w-full bg-white border border-slate-200 rounded-2xl py-3 px-10 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-right shadow-sm text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>

        {errorMessage && (
          <div className="bg-rose-50 border border-rose-100 text-rose-700 p-4 rounded-xl text-center mb-6 animate-in shake duration-500 text-sm font-bold">
            {errorMessage}
          </div>
        )}

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-8 rounded-3xl text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-emerald-200">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <h3 className="text-xl font-bold mb-2">הדיווחים נשמרו!</h3>
            <p>עבור {selectedEmployeeIds.size} עובדים בתאריך {selectedDate}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((emp) => {
                const isSelected = selectedEmployeeIds.has(emp.id);
                const worksToday = emp.workDays.includes(hebrewDay);
                
                return (
                  <button
                    key={emp.id}
                    onClick={() => toggleEmployee(emp.id)}
                    className={`relative bg-white p-5 rounded-[24px] border-2 transition-all text-right group flex flex-col items-center justify-center min-h-[140px] ${
                      isSelected 
                      ? 'border-blue-500 bg-blue-50/30 shadow-md ring-4 ring-blue-500/5' 
                      : worksToday ? 'border-slate-100 shadow-sm hover:border-blue-200' : 'border-slate-50 opacity-40 grayscale'
                    }`}
                  >
                    {!worksToday && (
                      <div className="absolute top-2 left-2 bg-slate-200 text-slate-600 text-[8px] px-1.5 py-0.5 rounded font-black">לא רשום היום</div>
                    )}
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                      </div>
                    )}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center font-black text-xl mb-3 border-2 transition-colors ${
                      isSelected 
                      ? 'bg-blue-600 text-white border-blue-400' 
                      : 'bg-slate-50 text-slate-400 border-slate-100 group-hover:bg-blue-50 group-hover:text-blue-500'
                    }`}>
                      {emp.name.charAt(0)}
                    </div>
                    <h3 className={`font-black text-sm mb-1 ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>
                      {emp.name}
                    </h3>
                    <div className="flex flex-wrap justify-center gap-1 mb-1">
                      {emp.workDays.map(d => (
                        <span key={d} className={`text-[8px] font-black px-1 rounded ${d === hebrewDay ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>{d}</span>
                      ))}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="col-span-full bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
                <p className="text-slate-400 font-bold">לא נמצאו עובדים</p>
              </div>
            )}
          </div>
        )}
      </div>

      {backupPlan && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[32px] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                  <ICONS.Shield className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-black text-slate-900">תוכנית גיבוי ורוטציה - יום {hebrewDay}'</h2>
              </div>
              <button onClick={() => setBackupPlan(null)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-8 overflow-y-auto text-right leading-relaxed whitespace-pre-wrap text-slate-700 bg-slate-50/50 prose prose-slate max-w-none">
              {backupPlan}
            </div>
            <div className="p-6 border-t border-slate-100 bg-white flex gap-4">
              <button onClick={() => window.print()} className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                הדפסת דוח
              </button>
              <button onClick={() => setBackupPlan(null)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-all">
                סגור
              </button>
            </div>
          </div>
        </div>
      )}

      {!submitted && selectedEmployeeIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50 animate-in slide-in-from-bottom-8">
          <div className="bg-slate-900/90 backdrop-blur-md rounded-[24px] p-5 shadow-2xl border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-white text-right w-full sm:w-auto">
              <p className="text-xs text-slate-400 font-bold">דיווח ליום {hebrewDay}' ({selectedDate})</p>
              <p className="text-lg font-black leading-tight">נבחרו {selectedEmployeeIds.size} עובדים</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button disabled={backupLoading || loading} onClick={handleCreateBackup} className="flex-1 sm:flex-none bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-2">
                {backupLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <ICONS.Clipboard className="w-5 h-5" />}
                יצירת רשימת גיבוי
              </button>
              <button disabled={loading || backupLoading} onClick={handleConfirm} className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-black px-8 py-3 rounded-xl transition-all flex items-center justify-center shadow-lg shadow-blue-500/20">
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div> : <ICONS.Plus className="w-5 h-5 ml-2" />}
                אישור ושליחה
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AbsenceReport;
