
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ICONS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const handleQuickBackup = () => {
    const employees = localStorage.getItem('hr_employees') || '[]';
    const history = localStorage.getItem('hr_history') || '[]';
    const logs = localStorage.getItem('hr_backup_logs') || '{}';
    
    const fullData = JSON.stringify({ employees: JSON.parse(employees), history: JSON.parse(history), logs: JSON.parse(logs) }, null, 2);
    const blob = new Blob([fullData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hr_pro_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 space-x-reverse">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-blue-500/20 shadow-lg">
              HR
            </div>
            <span className="text-lg font-black text-slate-900 mr-2 tracking-tight">HR Pro</span>
          </Link>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleQuickBackup}
              className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
              title="גיבוי מהיר לטלפון"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            </button>
            {!hasKey && (
               <button 
                onClick={handleSelectKey}
                className="bg-amber-100 text-amber-700 p-2 rounded-xl text-xs font-bold hover:bg-amber-200 transition-colors"
               >
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
               </button>
            )}
            <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
              AD
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full page-transition">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-100 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center text-[10px] text-slate-400 font-bold tracking-widest uppercase">
        HR Pro Israel • AI Shift Engine
        <div className="mt-2 opacity-50">
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">Billing & API Info</a>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
