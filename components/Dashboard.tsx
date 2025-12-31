
import React from 'react';
import { Link } from 'react-router-dom';
import { ICONS } from '../constants';

const Dashboard: React.FC = () => {
  const menuItems = [
    {
      title: 'עדכון עובדים והרשאות',
      description: 'ניהול רשימת עובדים, הוספת עובדים חדשים ועדכון תפקידים.',
      icon: <ICONS.Users className="w-8 h-8" />,
      link: '/employees',
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      hover: 'hover:border-blue-300 hover:bg-blue-100'
    },
    {
      title: 'דיווח על היעדרות',
      description: 'הזנת דיווחי מחלה, חופשה או מילואים בקלות ובמהירות.',
      icon: <ICONS.Calendar className="w-8 h-8" />,
      link: '/report',
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      hover: 'hover:border-emerald-300 hover:bg-emerald-100'
    },
    {
      title: 'היסטוריה',
      description: 'צפייה בדוחות היסטוריים, ניתוח נתונים וסיכומי היעדרויות.',
      icon: <ICONS.History className="w-8 h-8" />,
      link: '/history',
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      hover: 'hover:border-amber-300 hover:bg-amber-100'
    }
  ];

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">לוח בקרה מרכזי</h1>
        <p className="text-slate-500">ברוך הבא למערכת הניהול. בחר פעולה מהאפשרויות הבאות:</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {menuItems.map((item, index) => (
          <Link
            key={index}
            to={item.link}
            className={`flex flex-col p-6 rounded-2xl border transition-all duration-200 group ${item.color} ${item.hover}`}
          >
            <div className="mb-4 bg-white w-14 h-14 rounded-xl flex items-center justify-center shadow-sm border border-inherit transition-transform group-hover:scale-110">
              {item.icon}
            </div>
            <h2 className="text-xl font-bold mb-2 text-slate-900">{item.title}</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {item.description}
            </p>
            <div className="mt-auto pt-6 flex items-center text-sm font-semibold text-slate-900">
              <span>המשך</span>
              <ICONS.ChevronLeft className="w-4 h-4 mr-1 transform rotate-0" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-12 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900">מבט מהיר - מצב נוכחות</h3>
          <span className="text-xs font-medium text-slate-400">עודכן לפני 2 דקות</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-slate-500 text-xs mb-1">נוכחים</p>
            <p className="text-2xl font-black text-blue-600">42</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-slate-500 text-xs mb-1">בחופשה</p>
            <p className="text-2xl font-black text-emerald-600">3</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-slate-500 text-xs mb-1">חולים</p>
            <p className="text-2xl font-black text-rose-500">1</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-slate-500 text-xs mb-1">מילואים</p>
            <p className="text-2xl font-black text-amber-500">2</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
