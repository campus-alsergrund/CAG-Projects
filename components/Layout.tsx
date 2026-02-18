
import React from 'react';
import { 
  LayoutDashboard, 
  FileSignature, 
  Users, 
  GanttChartSquare, 
  ShieldAlert, 
  FileText,
  TrendingUp,
  Settings,
  BookOpen,
  GitPullRequest,
  Scale,
  ClipboardList,
  Zap
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  projectName?: string;
  managerName?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, projectName, managerName }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18}/> },
    { id: 'worthiness', label: 'Würdigkeitsanalyse', icon: <Scale size={18}/> },
    { id: 'charter', label: 'Projektauftrag', icon: <FileSignature size={18}/> },
    { id: 'swot', label: 'Abgrenzung & Kontext', icon: <TrendingUp size={18}/> },
    { id: 'stakeholders', label: 'Stakeholder', icon: <Users size={18}/> },
    { id: 'wbs', label: 'Struktur (WBS)', icon: <GanttChartSquare size={18}/> },
    { id: 'wp_specs', label: 'Arbeitspakete', icon: <ClipboardList size={18}/> },
    { id: 'changes', label: 'Change-Analyse', icon: <Zap size={18}/> },
    { id: 'risks', label: 'Risikoregister', icon: <ShieldAlert size={18}/> },
    { id: 'notebook', label: 'Projekt-Notebook', icon: <BookOpen size={18}/> },
    { id: 'handbook', label: 'Export (Handbuch)', icon: <FileText size={18}/> },
    { id: 'settings', label: 'Einstellungen', icon: <Settings size={18}/> },
  ];

  const getInitials = (name: string) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="flex h-screen bg-pm-light">
      {/* Sidebar */}
      <aside className="w-64 bg-pm-dark text-slate-300 flex flex-col shadow-2xl z-10">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="bg-pm-accent p-1 rounded text-pm-dark">CAG</span> Projects
          </h1>
          {projectName && <p className="text-[10px] mt-1 text-pm-secondary uppercase tracking-tighter opacity-70 truncate">{projectName || 'Unbenanntes Projekt'}</p>}
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-4 py-2 text-[10px] font-bold text-pm-accent/50 uppercase tracking-widest">Navigation</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-left ${
                activeTab === item.id 
                  ? 'bg-pm-accent text-pm-dark shadow-lg font-bold translate-x-1' 
                  : 'hover:bg-white/5 text-slate-300 hover:text-white'
              }`}
            >
              <div className="shrink-0">
                {item.icon}
              </div>
              <span className="text-[11px] font-medium leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-white/10 text-[10px] text-slate-500 font-bold text-center italic">
          v1.2 Standard Edition
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-pm-secondary/50 flex items-center justify-between px-8 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="w-1 h-6 bg-pm-accent rounded-full"></div>
             <h2 className="text-lg font-bold text-pm-dark">
               {navItems.find(i => i.id === activeTab)?.label || 'Übersicht'}
             </h2>
          </div>
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => onTabChange('settings')}>
             <div className="text-right mr-2 hidden sm:block">
                <p className="text-sm font-bold text-pm-dark">{managerName || 'Kein Name'}</p>
                <p className="text-[10px] text-pm-accent uppercase font-black tracking-widest">Projektleiter</p>
             </div>
             <div className="w-10 h-10 rounded-xl bg-pm-dark flex items-center justify-center text-pm-accent font-black border-2 border-pm-secondary shadow-inner">
               {getInitials(managerName || '??')}
             </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-8 bg-gradient-to-br from-pm-light/50 to-white/30">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Layout;
