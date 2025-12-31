// Add React import to fix namespace errors
import React, { useState, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { Employee, DailyTask } from '../types';

interface TaskSlot {
  text: string;
  volume: 1 | 2 | 3;
}

const WEEK_DAYS = ['א', 'ב', 'ג', 'ד', 'ה'];

const EmployeeManagement: React.FC = () => {
  const toCleanId = (id: any): string => {
    if (id === null || id === undefined) return '';
    return String(id).trim();
  };

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('hr_employees');
    if (!saved) return [];
    try {
      const parsed: any[] = JSON.parse(saved);
      return parsed.map(emp => ({
        ...emp,
        id: emp.id ? toCleanId(emp.id) : Math.random().toString(36).substr(2, 9),
        isBackupOnly: !!emp.isBackupOnly,
        permissions: Array.isArray(emp.permissions) ? emp.permissions : [],
        dailyTasks: Array.isArray(emp.dailyTasks) ? emp.dailyTasks : [],
        workDays: Array.isArray(emp.workDays) ? emp.workDays : []
      }));
    } catch (e) {
      return [];
    }
  });
  
  const [masterTasks, setMasterTasks] = useState<string[]>(() => {
    const saved = localStorage.getItem('hr_master_tasks');
    try {
      return saved ? JSON.parse(saved) : ["הפעלת מכונה", "ניהול מלאי", "שירות לקוחות", "ניהול צוות"];
    } catch {
      return ["הפעלת מכונה", "ניהול מלאי", "שירות לקוחות", "ניהול צוות"];
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
  const [isManageMasterTasksOpen, setIsManageMasterTasksOpen] = useState(false);
  const [newMasterTask, setNewMasterTask] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [taskSlots, setTaskSlots] = useState<TaskSlot[]>(
    Array(10).fill(null).map(() => ({ text: '', volume: 1 }))
  );

  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    workDays: [] as string[],
    isBackupOnly: false,
  });

  useEffect(() => {
    localStorage.setItem('hr_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('hr_master_tasks', JSON.stringify(masterTasks));
  }, [masterTasks]);

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTaskTextChange = (index: number, value: string) => {
    const newSlots = [...taskSlots];
    newSlots[index] = { ...newSlots[index], text: value };
    setTaskSlots(newSlots);
  };

  const handleTaskVolumeChange = (index: number, volume: 1 | 2 | 3) => {
    const newSlots = [...taskSlots];
    newSlots[index] = { ...newSlots[index], volume: volume };
    setTaskSlots(newSlots);
  };

  const toggleDay = (day: string) => {
    setEmployeeForm(prev => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day]
    }));
  };

  const handleOpenAddModal = () => {
    setEditingEmployeeId(null);
    setEmployeeForm({ name: '', email: '', workDays: [], isBackupOnly: false });
    setTaskSlots(Array(10).fill(null).map(() => ({ text: '', volume: 1 })));
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setEditingEmployeeId(emp.id);
    setEmployeeForm({
      name: emp.name,
      email: emp.email || '',
      workDays: emp.workDays || [],
      isBackupOnly: emp.isBackupOnly || false,
    });
    
    // Fill task slots from existing daily tasks
    // Explicitly typing newSlots as TaskSlot[] to resolve type inference issue where 1|2|3 was being widened to number
    const newSlots: TaskSlot[] = Array(10).fill(null).map((_, i) => {
      if (emp.dailyTasks && emp.dailyTasks[i]) {
        return { 
          text: emp.dailyTasks[i].description, 
          volume: emp.dailyTasks[i].volume as 1 | 2 | 3 
        };
      }
      return { text: '', volume: 1 };
    });
    setTaskSlots(newSlots);
    setIsModalOpen(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const activeTasks: DailyTask[] = taskSlots
      .filter(slot => slot.text.trim() !== '')
      .map(slot => ({ description: slot.text, volume: slot.volume }));

    if (editingEmployeeId) {
      // Update existing
      setEmployees(prev => prev.map(emp => {
        if (emp.id === editingEmployeeId) {
          return {
            ...emp,
            name: employeeForm.name,
            email: employeeForm.email,
            workDays: employeeForm.workDays,
            dailyTasks: activeTasks,
            isBackupOnly: employeeForm.isBackupOnly
          };
        }
        return emp;
      }));
    } else {
      // Add new
      const employeeToAdd: Employee = {
        id: Math.random().toString(36).substr(2, 9),
        name: employeeForm.name,
        email: employeeForm.email,
        workDays: employeeForm.workDays,
        dailyTasks: activeTasks,
        permissions: [],
        joinDate: new Date().toLocaleDateString('he-IL'),
        isBackupOnly: employeeForm.isBackupOnly,
      };
      setEmployees(prev => [...prev, employeeToAdd]);
    }

    setIsModalOpen(false);
    setEditingEmployeeId(null);
  };

  const deleteEmployee = (idToDelete: string) => {
    if (!idToDelete) return;
    if (window.confirm('האם אתה בטוח שברצונך למחוק עובד זה לצמיתות?')) {
      const targetId = String(idToDelete).trim();
      setEmployees(currentEmployees => {
        const newList = currentEmployees.filter(emp => String(emp.id).trim() !== targetId);
        localStorage.setItem('hr_employees', JSON.stringify(newList));
        return newList;
      });
    }
  };

  const togglePermission = (empId: string, task: string) => {
    const cleanEmpId = toCleanId(empId);
    setEmployees(prev => prev.map(emp => {
      if (toCleanId(emp.id) !== cleanEmpId) return emp;
      const currentPerms = emp.permissions || [];
      const newPerms = currentPerms.includes(task)
        ? currentPerms.filter(p => p !== task)
        : [...currentPerms, task];
      return { ...emp, permissions: newPerms };
    }));
  };

  const resetSystem = () => {
    if (window.confirm('אזהרה: פעולה זו תנקה את כל נתוני האפליקציה (עובדים והיסטוריה). האם להמשיך?')) {
      localStorage.clear();
      setEmployees([]);
      setMasterTasks(["הפעלת מכונה", "ניהול מלאי", "שירות לקוחות", "ניהול צוות"]);
      window.location.reload();
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify({ employees, masterTasks }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `hr_backup_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const json = JSON.parse(content);
        let rawEmployees = Array.isArray(json) ? json : (json.employees || []);
        
        const repaired = rawEmployees.map((emp: any) => ({
          ...emp,
          id: emp.id ? toCleanId(emp.id) : Math.random().toString(36).substr(2, 9),
          name: String(emp.name || 'עובד ללא שם'),
          isBackupOnly: !!emp.isBackupOnly,
          permissions: Array.isArray(emp.permissions) ? emp.permissions : [],
          dailyTasks: Array.isArray(emp.dailyTasks) ? emp.dailyTasks : [],
          workDays: Array.isArray(emp.workDays) ? emp.workDays : []
        }));

        setEmployees(repaired);
        if (json.masterTasks && Array.isArray(json.masterTasks)) {
          setMasterTasks(json.masterTasks);
        }
        alert('הנתונים יובאו ותוקנו בהצלחה.');
      } catch (err) {
        alert('שגיאה בטעינת הקובץ.');
      }
    };
    reader.readAsText(file);
    if (event.target) event.target.value = '';
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">ניהול עובדים והרשאות</h1>
          <p className="text-slate-500 text-sm">הוספה, מחיקה וניהול נתוני המערכת</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="file" ref={fileInputRef} onChange={importData} className="hidden" accept=".json" />
          
          <button onClick={resetSystem} className="bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 px-3 py-3 rounded-xl transition-all font-bold text-xs">
            איפוס נתונים
          </button>
          
          <button onClick={exportData} className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 py-3 rounded-xl transition-all font-bold text-xs shadow-sm">
            ייצוא גיבוי
          </button>
          
          <button onClick={() => fileInputRef.current?.click()} className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-3 py-3 rounded-xl transition-all font-bold text-xs shadow-sm">
            ייבוא נתונים
          </button>

          <button onClick={() => setIsPermissionsModalOpen(true)} className="bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 px-6 py-3 rounded-xl transition-all font-bold shadow-sm">
            הרשאות
          </button>

          <button onClick={handleOpenAddModal} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-all font-bold shadow-lg flex items-center gap-2">
            <ICONS.Plus className="w-5 h-5" />
            הוספת עובד
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        {employees.length > 0 ? (
          <>
            <div className="p-4 border-b border-slate-100 bg-slate-50/50">
              <input
                type="text"
                placeholder="חפש עובד..."
                className="w-full bg-white border border-slate-200 rounded-xl py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-right text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="overflow-x-auto flex-1 text-right">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                    <th className="px-6 py-4 border-b text-right">עובד</th>
                    <th className="px-6 py-4 border-b text-right">סוג</th>
                    <th className="px-6 py-4 border-b text-right">ימי עבודה</th>
                    <th className="px-6 py-4 border-b text-left">פעולות</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((e) => {
                    const cleanId = String(e.id).trim();
                    return (
                      <tr key={cleanId} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                             <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold ml-3 text-xs border border-blue-100">
                               {e.name.charAt(0)}
                             </div>
                             <span className="text-sm font-bold text-slate-900">{e.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-500">
                          {e.isBackupOnly ? 'גיבוי חירום' : 'עובד רגיל'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-1">
                            {WEEK_DAYS.map(day => (
                              <span key={day} className={`w-5 h-5 flex items-center justify-center text-[8px] rounded border ${e.workDays?.includes(day) ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
                                {day}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-left">
                          <div className="flex justify-start gap-2">
                            <button 
                              type="button"
                              onClick={() => handleOpenEditModal(e)}
                              className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all border border-indigo-100 shadow-sm"
                            >
                              ערוך
                            </button>
                            <button 
                              type="button"
                              onClick={() => deleteEmployee(cleanId)}
                              className="bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all border border-rose-100 shadow-sm"
                            >
                              מחק
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center text-slate-400">
            <ICONS.Users className="w-16 h-16 mb-4 opacity-20" />
            <h3 className="text-xl font-bold mb-2 text-slate-900">אין עובדים במערכת</h3>
            <p className="text-sm mb-6">התחל על ידי הוספת עובד או ייבוא נתונים</p>
            <button onClick={handleOpenAddModal} className="text-blue-600 font-bold underline">הוסף עובד ראשון</button>
          </div>
        )}
      </div>

      {/* Permissions Modal */}
      {isPermissionsModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[32px] w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">ניהול הרשאות משימות</h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsManageMasterTasksOpen(true)}
                  className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold"
                >
                  ערוך מאגר משימות
                </button>
                <button onClick={() => setIsPermissionsModalOpen(false)} className="text-slate-400 p-2 hover:bg-slate-100 rounded-full transition-colors"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
              </div>
            </div>
            <div className="p-0 overflow-y-auto bg-slate-50 flex-1 text-right">
              <table className="w-full border-collapse">
                <thead className="sticky top-0 bg-white z-10 shadow-sm">
                  <tr className="text-slate-400 text-[10px] font-black uppercase"><th className="px-6 py-3 border-b text-right">שם העובד</th><th className="px-6 py-3 border-b text-right">הרשאות לביצוע (בגיבוי)</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {employees.map(emp => (
                    <tr key={String(emp.id)} className="bg-white hover:bg-indigo-50/20 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-700 text-sm">{emp.name}</td>
                      <td className="px-6 py-4"><div className="flex flex-wrap gap-2">
                        {masterTasks.map(task => {
                          const hasPerm = (emp.permissions || []).includes(task);
                          return (
                            <button key={task} onClick={() => togglePermission(String(emp.id), task)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${hasPerm ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-400 border-slate-200'}`}>
                              {task}
                            </button>
                          );
                        })}
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Master Tasks Management Sub-Modal */}
      {isManageMasterTasksOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[24px] w-full max-w-md shadow-2xl flex flex-col p-6 text-right" dir="rtl">
            <h3 className="text-lg font-black text-slate-900 mb-4">ניהול מאגר המשימות</h3>
            <div className="flex gap-2 mb-6">
              <input 
                type="text" 
                placeholder="שם משימה חדשה..." 
                className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-sm" 
                value={newMasterTask} 
                onChange={(e) => setNewMasterTask(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && (newMasterTask && !masterTasks.includes(newMasterTask)) && (setMasterTasks([...masterTasks, newMasterTask]), setNewMasterTask(''))}
              />
              <button 
                onClick={() => { if(newMasterTask && !masterTasks.includes(newMasterTask)) { setMasterTasks([...masterTasks, newMasterTask]); setNewMasterTask(''); } }} 
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
              >
                הוסף
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto mb-6">
              {masterTasks.map(task => (
                <div key={task} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-sm font-bold text-slate-700">{task}</span>
                  <button onClick={() => setMasterTasks(masterTasks.filter(t => t !== task))} className="text-rose-500 hover:bg-rose-100 p-1 rounded transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              ))}
            </div>
            <button onClick={() => setIsManageMasterTasksOpen(false)} className="w-full bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">סגור וחזור</button>
          </div>
        </div>
      )}

      {/* Add/Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[24px] w-full max-w-2xl flex flex-col shadow-2xl max-h-[90vh] overflow-hidden text-right" dir="rtl">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">{editingEmployeeId ? 'עריכת עובד' : 'עובד חדש'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 p-2 hover:bg-slate-100 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <form id="employee-form" onSubmit={handleSaveEmployee} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 mb-1 uppercase">שם מלא</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500/20 outline-none" value={employeeForm.name} onChange={(e) => setEmployeeForm({...employeeForm, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 mb-1 uppercase">ימי עבודה בשבוע</label>
                <div className="flex gap-1">
                  {WEEK_DAYS.map(day => (
                    <button key={day} type="button" onClick={() => toggleDay(day)} className={`flex-1 py-2 rounded-lg text-xs font-black border transition-all ${employeeForm.workDays.includes(day) ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-400 border-slate-200'}`}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                <input type="checkbox" id="isBackupOnly" className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" checked={employeeForm.isBackupOnly} onChange={(e) => setEmployeeForm({...employeeForm, isBackupOnly: e.target.checked})} />
                <label htmlFor="isBackupOnly" className="text-sm font-bold text-slate-700 cursor-pointer select-none">עובד גיבוי חירום בלבד</label>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-400 mb-1 uppercase">משימות קבועות (ונפח 1-3)</label>
                {taskSlots.slice(0, 5).map((slot, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200">
                    <input type="text" className="flex-1 bg-transparent border-none p-0 text-sm focus:ring-0" placeholder={`משימה ${idx + 1}...`} value={slot.text} onChange={(e) => handleTaskTextChange(idx, e.target.value)} />
                    <div className="flex gap-1">
                      {[1, 2, 3].map(v => (
                        <button key={v} type="button" onClick={() => handleTaskVolumeChange(idx, v as 1 | 2 | 3)} className={`w-7 h-7 flex items-center justify-center rounded-lg text-[10px] font-black transition-all ${slot.volume === v ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </form>
            <div className="p-6 border-t border-slate-100 flex gap-3">
              <button type="submit" form="employee-form" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl shadow-lg transform active:scale-95 transition-all">
                {editingEmployeeId ? 'עדכן עובד' : 'שמור עובד חדש'}
              </button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-200 transition-all">ביטול</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeManagement;