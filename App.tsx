
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter as Router } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import { Project, ProjectStatus, WorkPackage, Note, NoteCategory, SMARTGoal, Stakeholder, ProjectRisk, ChangeRequest, WorthinessCriterion, ChangeCriterion, AnalysisDimensions, ResourceCost, WorkPackageStep } from './types';
import { Plus, Save, Brain, CheckCircle2, Download, AlertCircle, TrendingUp, FileText, BookOpen, Trash2, Tag, Calendar, FileSignature, GitPullRequest, ArrowRight, UserPlus, ShieldPlus, Users, ShieldAlert, GanttChartSquare, FileDown, History, Info, Scale, CheckSquare, Settings, UserCircle, RefreshCcw, FileOutput, Layers, Globe, Star, FolderPlus, ListPlus, ClipboardList, Percent, Zap, Wallet, ChevronDown, ListTodo } from 'lucide-react';
import { getAIAssistance, suggestWBSStructure } from './services/geminiService';
import * as pdfService from './services/pdfService';

const DEFAULT_WORTHINESS: WorthinessCriterion[] = [
  { id: 'w1', label: 'Komplexität / Interdisziplinarität', score: 3, note: '' },
  { id: 'w2', label: 'Neuartigkeit / Innovationsgrad', score: 3, note: '' },
  { id: 'w3', label: 'Risikogehalt', score: 3, note: '' },
  { id: 'w4', label: 'Wichtigkeit / Strategischer Beitrag', score: 3, note: '' },
  { id: 'w5', label: 'Dauer (> 6 Monate)', score: 3, note: '' },
  { id: 'w6', label: 'Ressourcenbedarf / Budgethöhe', score: 3, note: '' },
];

const DEFAULT_CHANGE_ANALYSIS: ChangeCriterion[] = [
  { id: 'c1', label: 'Anzahl der betroffenen Abteilungen', options: ['1 Abteilung', 'Mehr als 3 Abteilungen', 'Das gesamte Haus'], score: 1, note: '' },
  { id: 'c2', label: 'Anzahl der betroffenen Mitarbeiter*innen', options: ['< 150', '> 150', '> 300'], score: 1, note: '' },
  { id: 'c3', label: 'Ausmaß der geforderten Verhaltensveränderung', options: ['Arbeitsorganisation (Abläufe, Räume etc.)', 'Zusätzlich Rollen, Funktionen, Zuständigkeiten', 'Zusätzlich Werte, Haltungen, Normen (Arbeitsstil)'], score: 1, note: '' },
  { id: 'c4', label: 'Beteiligung von externen Organisationen', options: ['Keine externen Schnittstellen', 'Inhaltlich am Ergebnis beteiligt', 'Können Projekt maßgeblich beeinflussen/scheitern lassen'], score: 1, note: '' },
  { id: 'c5', label: 'Auswirkung des Projekt-Scheiterns (Worst Case)', options: ['Keine relevanten Auswirkungen', 'Leistung quantitativ/qualitativ beeinträchtigt', 'Versorgungsauftrag regional/gesamt gefährdet'], score: 1, note: '' },
  { id: 'c6', label: 'Image-Einfluss des Projektes', options: ['Betroffene Direktion / Koll. Führung', 'KOFÜ (Kollegiale Führung)', 'Vorstand des Wigev'], score: 1, note: '' },
  { id: 'c7', label: 'PM Erfahrungen & Kenntnisse des PL', options: ['Hoch', 'Mittel', 'Keine bis gering'], score: 1, note: '' },
];

const EMPTY_DIMENSIONS = (): AnalysisDimensions => ({
  zeitlich: [],
  sachlich: [],
  sozial: []
});

const EMPTY_PROJECT_TEMPLATE = (id: string): Project => ({
  id,
  name: '',
  client: '',
  manager: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
  status: ProjectStatus.PLANNING,
  charter: {
    startEvent: '',
    projectGoals: [],
    nonProjectGoals: [],
    mainTasks: [],
    contentEndEvent: '',
    formalEndEvent: '',
    resourcesCosts: []
  },
  goals: [],
  worthiness: DEFAULT_WORTHINESS.map(w => ({ ...w, score: 3, note: '' })),
  changeAnalysis: DEFAULT_CHANGE_ANALYSIS.map(c => ({ ...c, score: 1, note: '' })),
  contextAnalysis: {
    abgrenzung: EMPTY_DIMENSIONS(),
    kontext: EMPTY_DIMENSIONS()
  },
  stakeholders: [],
  team: [
    { id: 't-default', name: '', role: 'Projektleiter', capacity: 40 }
  ],
  wbs: [],
  risks: [],
  changes: [],
  notes: [],
  budget: 0
});

const INITIAL_PROJECT: Project = {
  id: '1',
  name: 'Digitale Transformation 2024',
  client: 'Musterholding AG',
  manager: 'Kerstin Managerin',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  status: ProjectStatus.PLANNING,
  charter: {
    startEvent: 'Vorstandsbeschluss zur Optimierung der Geschäftsprozesse durch ein modernes ERP-System.',
    projectGoals: ['ERP-Kernmodule', 'Anbindung Logistik', 'Echtzeit-Reporting'],
    nonProjectGoals: ['Altsystem-Datenmigration vor 2010', 'Hardware-Beschaffung'],
    mainTasks: ['ERP Handbuch', 'Schulungskonzept', 'Live-System'],
    contentEndEvent: 'System ist im Produktivbetrieb ohne kritische Fehler; 90% Nutzerakzeptanz erreicht.',
    formalEndEvent: 'Abnahmeprotokoll durch Vorstand unterzeichnet; Projekt-Closing abgeschlossen.',
    resourcesCosts: [
      { id: 'rc1', description: 'ERP Lizenzen', unit: 'Paket', amount: 50000 },
      { id: 'rc2', description: 'Externe Beratung', unit: 'Personentage', amount: 25000 }
    ]
  },
  goals: [
    { id: 'goal-1', description: 'ERP-Einführung bis September', category: 'Terminiert', isAchieved: false },
    { id: 'goal-2', description: 'Prozesskosten-Senkung um 20%', category: 'Messbar', isAchieved: false }
  ],
  worthiness: DEFAULT_WORTHINESS,
  affectedDepartments: 'IT, Finanzen, Logistik',
  changeAnalysis: DEFAULT_CHANGE_ANALYSIS,
  contextAnalysis: {
    abgrenzung: {
      zeitlich: ['Projektstart 01.01.2024', 'Projektende 31.12.2024'],
      sachlich: ['Implementierung Kernmodule', 'Schulung Key-User'],
      sozial: ['Projektteam intern', 'Externe Berater']
    },
    kontext: {
      zeitlich: ['Parallel laufende IT-Infrastruktur-Projekte'],
      sachlich: ['Abhängigkeit zu Lieferanten-Schnittstellen'],
      sozial: ['Stakeholder Betriebsrat', 'Unternehmensführung']
    }
  },
  stakeholders: [
    { id: 's1', name: 'CEO', role: 'Sponsor', influence: 5, interest: 5, strategy: 'Partizipativ', attitude: 'Supportive', notes: 'Direkter Berichtsweg' },
    { id: 's2', name: 'Betriebsrat', role: 'Mitbestimmung', influence: 4, interest: 5, strategy: 'Diskursiv', attitude: 'Neutral', notes: 'Frühzeitige Information wichtig' }
  ],
  team: [
    { id: 't1', name: 'Kerstin Managerin', role: 'Projektleiter', capacity: 40 }
  ],
  wbs: [
    { id: 'cat-1', type: 'category', title: 'Vorbereitung', description: 'Initialisierungsphase', assigneeId: 't1', estimatedHours: 0, actualHours: 0, startDate: '2024-01-01', endDate: '2024-02-01', status: 'Done', cost: 0 },
    { id: 'w1', parentId: 'cat-1', manualId: '1.1.1', type: 'task', title: 'Anforderungsanalyse', description: 'Erfassung aller Business-Requirements', assigneeId: 't1', estimatedHours: 40, actualHours: 35, startDate: '2024-01-01', endDate: '2024-01-15', status: 'Done', cost: 3500, isMilestone: true, specContent: 'Erhebung der Anforderungen vor Ort.', specOut: 'Legacy-Systeme.', specResults: 'Anforderungskatalog.', progressPercent: 100, steps: [
      { id: 'step-1', label: 'Kick-off Meeting', weight: 20, isDone: true },
      { id: 'step-2', label: 'Interviews Fachabteilung', weight: 50, isDone: true },
      { id: 'step-3', label: 'Dokumentation', weight: 30, isDone: true }
    ] }
  ],
  risks: [
    { id: 'r1', description: 'Budgetüberschreitung durch Scope-Creep', probability: 3, impact: 4, mitigation: 'Strenges Change-Control-Board', owner: 'Kerstin Managerin' }
  ],
  changes: [
    { id: 'c1', title: 'Zusatzmodul HR', description: 'Erweiterung um HR-Recruiting', reason: 'Marktanforderung', impactTime: '+3 Wochen', impactCost: 15000, impactQuality: 'Höhere Komplexität', status: 'Approved', requestDate: '2024-02-15' }
  ],
  notes: [],
  budget: 250000
};

const App: React.FC = () => {
  const [project, setProject] = useState<Project>(() => {
    const saved = localStorage.getItem('currentProject');
    let parsed = saved ? JSON.parse(saved) : INITIAL_PROJECT;
    
    // Migration logic
    if (!parsed.contextAnalysis) parsed.contextAnalysis = { abgrenzung: EMPTY_DIMENSIONS(), kontext: EMPTY_DIMENSIONS() };
    if (!parsed.changeAnalysis) parsed.changeAnalysis = DEFAULT_CHANGE_ANALYSIS;
    
    return parsed;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [aiLoading, setAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem('currentProject', JSON.stringify(project));
  }, [project]);

  const updateProject = (updates: Partial<Project>) => {
    setProject(prev => ({ ...prev, ...updates }));
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 800);
  };

  const createNewProject = () => {
    if (window.confirm('Möchten Sie wirklich ein neues Projekt erstellen? Alle ungespeicherten Daten des aktuellen Projekts gehen verloren.')) {
      const newId = Date.now().toString();
      const newProj = EMPTY_PROJECT_TEMPLATE(newId);
      setProject(newProj);
      setActiveTab('settings');
    }
  };

  const addResourceCost = () => {
    const newItem: ResourceCost = { id: Date.now().toString(), description: '', unit: '', amount: 0 };
    updateProject({ charter: { ...project.charter, resourcesCosts: [...project.charter.resourcesCosts, newItem] } });
  };

  const updateResourceCost = (id: string, updates: Partial<ResourceCost>) => {
    const newList = project.charter.resourcesCosts.map(item => item.id === id ? { ...item, ...updates } : item);
    updateProject({ charter: { ...project.charter, resourcesCosts: newList } });
  };

  const removeResourceCost = (id: string) => {
    const newList = project.charter.resourcesCosts.filter(item => item.id !== id);
    updateProject({ charter: { ...project.charter, resourcesCosts: newList } });
  };

  const addStakeholder = () => {
    const s: Stakeholder = { id: Date.now().toString(), name: '', role: '', influence: 3, interest: 3, strategy: 'Informativ', attitude: 'Neutral', notes: '' };
    updateProject({ stakeholders: [...project.stakeholders, s] });
  };

  const addRisk = () => {
    const r: ProjectRisk = { id: Date.now().toString(), description: '', probability: 3, impact: 3, mitigation: '', owner: project.manager };
    updateProject({ risks: [...project.risks, r] });
  };

  const addWBSCategory = () => {
    const newCat: WorkPackage = {
      id: `cat-${Date.now()}`,
      type: 'category',
      title: 'Neue Überkategorie',
      description: '',
      assigneeId: project.team[0]?.id || 't1',
      estimatedHours: 0,
      actualHours: 0,
      startDate: project.startDate,
      endDate: project.endDate,
      status: 'Todo',
      cost: 0
    };
    updateProject({ wbs: [...project.wbs, newCat] });
  };

  const addWBSTask = (parentId?: string) => {
    const categories = project.wbs.filter(w => w.type === 'category');
    const targetParentId = parentId || (categories.length > 0 ? categories[0].id : undefined);
    
    if (!targetParentId && !parentId) {
      alert("Bitte legen Sie zuerst eine Überkategorie an.");
      return;
    }

    const newTask: WorkPackage = {
      id: `task-${Date.now()}`,
      parentId: targetParentId,
      manualId: '1.x.x',
      type: 'task',
      title: 'Neues Arbeitspaket',
      description: '',
      assigneeId: project.team[0]?.id || 't1',
      estimatedHours: 10,
      actualHours: 0,
      startDate: project.startDate,
      endDate: project.endDate,
      status: 'Todo',
      cost: 0,
      isMilestone: false,
      steps: []
    };
    updateProject({ wbs: [...project.wbs, newTask] });
  };

  const updateWBSElement = (id: string, updates: Partial<WorkPackage>) => {
    const newList = project.wbs.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, ...updates };
        // Automatische Berechnung des Fortschritts wenn Steps vorhanden sind
        if (updatedItem.steps && updatedItem.steps.length > 0) {
          updatedItem.progressPercent = updatedItem.steps
            .filter(s => s.isDone)
            .reduce((acc, s) => acc + s.weight, 0);
        }
        return updatedItem;
      }
      return item;
    });
    updateProject({ wbs: newList });
  };

  const deleteWBSElement = (id: string) => {
    if (window.confirm('Element und alle untergeordneten Arbeitspakete löschen?')) {
      const newList = project.wbs.filter(item => item.id !== id && item.parentId !== id);
      updateProject({ wbs: newList });
    }
  };

  const worthinessScore = project.worthiness.reduce((acc, c) => acc + c.score, 0);
  const isWorthProject = worthinessScore >= 18;

  const changeScore = project.changeAnalysis.reduce((acc, c) => acc + c.score, 0);
  const getChangeLevel = (score: number) => {
    if (score < 12) return { label: 'Gering', color: 'text-pm-accent', desc: 'Es besteht kein oder kaum spezifischer Change-Bedarf.' };
    if (score <= 18) return { label: 'Gegeben', color: 'text-orange-400', desc: 'Ein gewisser Change-Bedarf ist gegeben. Begleitende Maßnahmen empfohlen.' };
    return { label: 'Hoch', color: 'text-red-500', desc: 'Hoher Change-Bedarf! Professionelles Change Management zwingend erforderlich.' };
  };
  const changeLevel = getChangeLevel(changeScore);

  const updateDimension = (type: 'abgrenzung' | 'kontext', dimension: keyof AnalysisDimensions, items: string[]) => {
    updateProject({
      contextAnalysis: {
        ...project.contextAnalysis,
        [type]: {
          ...project.contextAnalysis[type],
          [dimension]: items
        }
      }
    });
  };

  return (
    <Router>
      <Layout 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        projectName={project.name}
        managerName={project.manager}
      >
        {activeTab === 'dashboard' && <Dashboard project={project} />}
        
        {activeTab === 'worthiness' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                    <Scale className="text-pm-accent" /> PROJEKTWÜRDIGKEITSANALYSE
                  </h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Gegenüberstellung Projekt vs. Routineaufgabe</p>
                </div>
                <button 
                  onClick={() => pdfService.exportWorthiness(project)}
                  className="px-4 py-2 bg-pm-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all"
                >
                  <FileOutput size={16} /> ANALYSE EXPORTIEREN
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-7 space-y-6">
                  {/* NEUES FELD: Betroffene Abteilungen */}
                  <div className="p-5 bg-pm-accent/5 rounded-2xl border border-pm-accent/20 space-y-2">
                    <label className="text-[10px] font-black text-pm-dark opacity-60 uppercase tracking-widest block">Betroffene Abteilungen</label>
                    <input 
                      type="text"
                      className="w-full p-3 text-sm bg-white border border-pm-secondary/40 rounded-xl outline-none focus:ring-2 focus:ring-pm-accent font-bold text-pm-dark"
                      placeholder="Z.B. IT, Personal, Logistik..."
                      value={project.affectedDepartments || ''}
                      onChange={(e) => updateProject({ affectedDepartments: e.target.value })}
                    />
                  </div>

                  {project.worthiness.map((c) => (
                    <div key={c.id} className="p-5 bg-pm-light/5 rounded-2xl border border-pm-secondary/20 space-y-3 transition-all hover:bg-white hover:shadow-md">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-black text-pm-dark uppercase tracking-tight">{c.label}</label>
                        <span className="text-sm font-black bg-pm-dark text-white w-8 h-8 flex items-center justify-center rounded-xl shadow-lg border border-white/20">{c.score}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <input 
                          type="range" min="1" max="5" 
                          value={c.score} 
                          onChange={(e) => {
                            const list = project.worthiness.map(item => item.id === c.id ? {...item, score: parseInt(e.target.value)} : item);
                            updateProject({ worthiness: list });
                          }}
                          className="w-full h-2 bg-pm-secondary rounded-lg appearance-none cursor-pointer accent-pm-accent"
                        />
                        <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          <span>Routine</span>
                          <span>Projekt</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <textarea 
                          placeholder="Begründung / Notizen zu diesem Kriterium..."
                          className="w-full p-3 text-xs bg-white border border-pm-secondary/40 rounded-xl outline-none focus:ring-2 focus:ring-pm-accent min-h-[60px] resize-none font-medium italic"
                          value={c.note || ''}
                          onChange={(e) => {
                             const list = project.worthiness.map(item => item.id === c.id ? {...item, note: e.target.value} : item);
                             updateProject({ worthiness: list });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 sticky top-8 h-fit">
                  <div className="flex flex-col items-center justify-center bg-pm-dark p-10 rounded-3xl text-white shadow-2xl space-y-8">
                     <div className="text-center relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 bg-pm-accent/20 rounded-full blur-xl"></div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-pm-accent mb-4">Ergebnis-Metrik</p>
                        <h4 className="text-8xl font-black tracking-tighter">{worthinessScore}</h4>
                        <p className="text-xs text-pm-secondary font-bold mt-4 border-t border-white/10 pt-4 uppercase tracking-widest">Score / 30 Punkte</p>
                     </div>
                     
                     <div className={`p-8 rounded-2xl w-full border-2 text-center transition-all ${isWorthProject ? 'border-pm-accent bg-pm-accent/5' : 'border-red-400 bg-red-400/5'}`}>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">Handlungsempfehlung</p>
                        <p className={`text-2xl font-black uppercase tracking-tight ${isWorthProject ? 'text-pm-accent' : 'text-red-400'}`}>
                          {isWorthProject ? '✓ Projektcharakter' : '⚠ Linienaufgabe'}
                        </p>
                        <div className="w-12 h-1 bg-white/10 mx-auto my-4 rounded-full"></div>
                        <p className="text-[10px] leading-relaxed opacity-80 font-medium italic">
                          {isWorthProject 
                            ? 'Die Komplexität und Tragweite erfordern den Einsatz professioneller Projektmanagement-Methoden sowie eine formale Projektorganisation.' 
                            : 'Das Vorhaben weist eine geringe Komplexität auf. Eine Abwicklung als strukturierte Linienaufgabe (Task-Management) ist ausreichend.'}
                        </p>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wp_specs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                    <ClipboardList className="text-pm-accent" /> ARBEITSPAKET-SPEZIFIKATIONEN
                  </h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Detaillierte Planung der Ergebnisse und Inhalte</p>
                </div>
                <div className="flex items-center gap-3">
                   <button 
                    onClick={() => addWBSTask()}
                    className="px-4 py-2 bg-pm-accent text-pm-dark rounded-xl text-xs font-black flex items-center gap-2 hover:bg-white hover:shadow-lg transition-all"
                  >
                    <Plus size={16} /> NEUES ARBEITSPAKET
                  </button>
                  <button 
                    onClick={() => pdfService.exportWorkPackageSpecs(project)}
                    className="px-4 py-2 bg-pm-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all shadow-lg"
                  >
                    <FileOutput size={16} /> SPEZIFIKATIONEN EXPORTIEREN
                  </button>
                </div>
              </div>

              <div className="space-y-12">
                {project.wbs.filter(e => e.type === 'category').map((cat) => (
                  <div key={cat.id} className="space-y-4">
                    <h4 className="text-lg font-black text-pm-dark flex items-center gap-2 border-b-2 border-pm-accent pb-2">
                      <FolderPlus size={20} className="text-pm-accent" /> {cat.title}
                    </h4>
                    
                    <div className="grid grid-cols-1 gap-6">
                      {project.wbs.filter(e => e.parentId === cat.id).map((task) => (
                        <div key={task.id} className="bg-pm-light/5 p-6 rounded-2xl border border-pm-secondary/30 shadow-sm space-y-6 transition-all hover:bg-white hover:shadow-md relative overflow-hidden">
                          
                          <div className="flex justify-between items-start gap-4">
                             <div className="flex flex-1 items-center gap-3">
                                <div className="flex flex-col">
                                   <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest">Arbeitspaket ID</label>
                                   <div className="flex items-center gap-2">
                                      <input 
                                        className="bg-pm-dark text-white px-3 py-1 rounded-lg text-sm font-black w-24 outline-none focus:ring-2 focus:ring-pm-accent"
                                        value={task.manualId || ''}
                                        placeholder="z.B. 1.1.3"
                                        onChange={e => updateWBSElement(task.id, { manualId: e.target.value })}
                                      />
                                      <button 
                                        onClick={() => updateWBSElement(task.id, { isMilestone: !task.isMilestone })}
                                        className={`p-1.5 rounded-lg transition-all ${task.isMilestone ? 'bg-pm-accent text-pm-dark' : 'bg-pm-light text-slate-400'}`}
                                      >
                                        <Star size={18} fill={task.isMilestone ? 'currentColor' : 'none'} />
                                      </button>
                                   </div>
                                </div>
                                <div className="flex flex-col flex-1">
                                   <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest">Titel des Arbeitspakets</label>
                                   <input 
                                     className="text-lg font-black text-pm-dark bg-transparent border-b border-transparent focus:border-pm-accent outline-none"
                                     value={task.title}
                                     onChange={e => updateWBSElement(task.id, { title: e.target.value })}
                                   />
                                </div>
                             </div>
                             
                             <div className="flex flex-col items-end">
                                <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest">Fortschritt</label>
                                <div className="flex items-center gap-2 bg-pm-dark text-white px-3 py-1 rounded-full shadow-inner mt-1">
                                    <Percent size={12} className="text-pm-accent"/>
                                    <span className="font-black text-sm w-8 text-center">{task.progressPercent || 0}</span>
                                    <span className="text-[10px] font-bold opacity-70">%</span>
                                </div>
                             </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest flex items-center gap-1"><ArrowRight size={10}/> AP-Inhalt</label>
                                <textarea 
                                  className="w-full p-3 bg-white border border-pm-secondary/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-pm-accent outline-none min-h-[100px] resize-none"
                                  placeholder="Was genau wird in diesem Paket getan?"
                                  value={task.specContent || ''}
                                  onChange={e => updateWBSElement(task.id, { specContent: e.target.value })}
                                />
                              </div>

                              {/* ARBEITSSCHRITTE LISTE */}
                              <div className="space-y-3 bg-white p-4 rounded-2xl border border-pm-secondary/30 shadow-inner">
                                <div className="flex justify-between items-center">
                                   <label className="text-[10px] font-black text-pm-dark uppercase tracking-widest flex items-center gap-1"><ListTodo size={14} className="text-pm-accent"/> Phasen / Arbeitsschritte</label>
                                   <button 
                                      onClick={() => {
                                        const steps = task.steps || [];
                                        const currentSum = steps.reduce((acc, s) => acc + s.weight, 0);
                                        const remaining = Math.max(0, 100 - currentSum);
                                        const newStep: WorkPackageStep = { id: Date.now().toString(), label: '', weight: remaining, isDone: false };
                                        updateWBSElement(task.id, { steps: [...steps, newStep] });
                                      }}
                                      className="text-xs font-black text-pm-accent hover:text-pm-dark flex items-center gap-1"
                                   >
                                      <Plus size={14} /> HINZUFÜGEN
                                   </button>
                                </div>
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                   {task.steps?.map((step, sIdx) => (
                                     <div key={step.id} className="flex items-center gap-2 group">
                                        <button 
                                          onClick={() => {
                                            const newList = task.steps!.map(s => s.id === step.id ? {...s, isDone: !s.isDone} : s);
                                            updateWBSElement(task.id, { steps: newList });
                                          }}
                                          className={`p-1 rounded-lg transition-all ${step.isDone ? 'bg-pm-accent text-pm-dark' : 'bg-pm-light text-slate-300'}`}
                                        >
                                           <CheckCircle2 size={16} />
                                        </button>
                                        <input 
                                          className={`flex-1 text-xs font-medium bg-transparent outline-none border-b border-transparent focus:border-pm-accent ${step.isDone ? 'line-through opacity-50' : ''}`}
                                          placeholder="Schritt beschreiben..."
                                          value={step.label}
                                          onChange={e => {
                                            const newList = task.steps!.map(s => s.id === step.id ? {...s, label: e.target.value} : s);
                                            updateWBSElement(task.id, { steps: newList });
                                          }}
                                        />
                                        <div className="flex items-center gap-1 bg-pm-light/30 px-2 py-0.5 rounded-lg border border-pm-secondary/20">
                                           <input 
                                              type="number"
                                              className="w-10 bg-transparent text-right font-black text-[10px] outline-none"
                                              value={step.weight}
                                              onChange={e => {
                                                const newVal = parseInt(e.target.value) || 0;
                                                const otherSum = task.steps!.filter(s => s.id !== step.id).reduce((acc, s) => acc + s.weight, 0);
                                                const cappedVal = Math.min(newVal, 100 - otherSum);
                                                const newList = task.steps!.map(s => s.id === step.id ? {...s, weight: cappedVal} : s);
                                                updateWBSElement(task.id, { steps: newList });
                                              }}
                                           />
                                           <span className="text-[9px] font-bold text-slate-400">%</span>
                                        </div>
                                        <button 
                                          onClick={() => {
                                            const newList = task.steps!.filter(s => s.id !== step.id);
                                            updateWBSElement(task.id, { steps: newList });
                                          }}
                                          className="text-red-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                     </div>
                                   ))}
                                   {(!task.steps || task.steps.length === 0) && <p className="text-[10px] italic text-slate-400 text-center py-2">Keine Unterteilung definiert.</p>}
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-pm-secondary/20">
                                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Summe Anteile:</span>
                                   <span className={`text-[10px] font-black ${(task.steps?.reduce((acc, s) => acc + s.weight, 0) || 0) === 100 ? 'text-pm-accent' : 'text-orange-400'}`}>
                                      {task.steps?.reduce((acc, s) => acc + s.weight, 0) || 0} / 100 %
                                   </span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                               <div className="space-y-2">
                                <label className="text-[10px] font-black text-red-500/60 uppercase tracking-widest flex items-center gap-1"><ArrowRight size={10}/> Nicht-Inhalt (Out-of-Scope)</label>
                                <textarea 
                                  className="w-full p-3 bg-white border border-pm-secondary/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-pm-accent outline-none min-h-[100px] resize-none"
                                  placeholder="Was ist explizit NICHT Teil dieses Arbeitspakets?"
                                  value={task.specOut || ''}
                                  onChange={e => updateWBSElement(task.id, { specOut: e.target.value })}
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-pm-accent uppercase tracking-widest flex items-center gap-1"><ArrowRight size={10}/> Ergebnisse (Deliverables)</label>
                                <textarea 
                                  className="w-full p-3 bg-white border border-pm-secondary/50 rounded-xl text-xs font-medium focus:ring-2 focus:ring-pm-accent outline-none min-h-[110px] resize-none"
                                  placeholder="Welche greifbaren Ergebnisse liegen am Ende vor?"
                                  value={task.specResults || ''}
                                  onChange={e => updateWBSElement(task.id, { specResults: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>
                          
                          <div className="absolute bottom-4 right-4 flex items-center gap-2">
                              <button onClick={() => deleteWBSElement(task.id)} className="p-2 text-red-300 hover:text-red-600 transition-colors"><Trash2 size={16}/></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'changes' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                    <Zap className="text-pm-accent" /> CHANGE-BEDARFS-ANALYSE
                  </h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Einschätzung des organisatorischen Veränderungsbedarfs</p>
                </div>
                <button 
                  onClick={() => pdfService.exportChangeAnalysis(project)}
                  className="px-4 py-2 bg-pm-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all"
                >
                  <FileOutput size={16} /> ANALYSE EXPORTIEREN
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-7 space-y-6">
                  {project.changeAnalysis.map((c) => (
                    <div key={c.id} className="p-5 bg-pm-light/5 rounded-2xl border border-pm-secondary/20 space-y-3 transition-all hover:bg-white hover:shadow-md">
                      <div className="flex justify-between items-start gap-4">
                        <label className="text-sm font-black text-pm-dark uppercase tracking-tight leading-tight">{c.label}</label>
                        <span className="text-sm font-black bg-pm-dark text-white w-8 h-8 flex items-center justify-center rounded-xl shadow-lg border border-white/20 shrink-0">{c.score}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <input 
                          type="range" min="1" max="3" 
                          value={c.score} 
                          onChange={(e) => {
                            const list = project.changeAnalysis.map(item => item.id === c.id ? {...item, score: parseInt(e.target.value)} : item);
                            updateProject({ changeAnalysis: list });
                          }}
                          className="w-full h-2 bg-pm-secondary rounded-lg appearance-none cursor-pointer accent-pm-accent"
                        />
                        <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest gap-2">
                          <span className="w-1/3 text-left">{c.options[0]}</span>
                          <span className="w-1/3 text-center">{c.options[1]}</span>
                          <span className="w-1/3 text-right">{c.options[2]}</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <textarea 
                          placeholder="Zusätzliche Anmerkungen zum Change-Aspekt..."
                          className="w-full p-3 text-xs bg-white border border-pm-secondary/40 rounded-xl outline-none focus:ring-2 focus:ring-pm-accent min-h-[60px] resize-none font-medium italic"
                          value={c.note || ''}
                          onChange={(e) => {
                             const list = project.changeAnalysis.map(item => item.id === c.id ? {...item, note: e.target.value} : item);
                             updateProject({ changeAnalysis: list });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 sticky top-8 h-fit">
                  <div className="flex flex-col items-center justify-center bg-pm-dark p-10 rounded-3xl text-white shadow-2xl space-y-8">
                     <div className="text-center relative">
                        <div className="absolute -top-4 -left-4 w-12 h-12 bg-pm-accent/20 rounded-full blur-xl"></div>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-pm-accent mb-4">Change-Impact Score</p>
                        <h4 className="text-8xl font-black tracking-tighter">{changeScore}</h4>
                        <p className="text-xs text-pm-secondary font-bold mt-4 border-t border-white/10 pt-4 uppercase tracking-widest">Score / 21 Punkte</p>
                     </div>
                     
                     <div className={`p-8 rounded-2xl w-full border-2 text-center transition-all border-white/20 bg-white/5`}>
                        <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-60">Auswertung</p>
                        <p className={`text-2xl font-black uppercase tracking-tight ${changeLevel.color}`}>
                          {changeLevel.label}er Bedarf
                        </p>
                        <div className="w-12 h-1 bg-white/10 mx-auto my-4 rounded-full"></div>
                        <p className="text-[10px] leading-relaxed opacity-80 font-medium italic">
                          {changeLevel.desc}
                        </p>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'charter' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-2 bg-pm-dark"></div>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                    <FileSignature className="text-pm-accent" /> PROJEKTAUFTRAG
                  </h3>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => pdfService.exportCharter(project)}
                    className="px-4 py-2 bg-pm-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all"
                  >
                    <FileOutput size={16} /> AUFTRAG EXPORTIEREN
                  </button>
                  <div className="bg-pm-light p-3 rounded-xl border border-pm-secondary">
                    <p className="text-[10px] font-black text-pm-dark opacity-40">PROJEKT-ID</p>
                    <p className="text-lg font-black text-pm-dark">#{project.id.substring(0,6)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-pm-dark text-xs uppercase tracking-widest flex items-center gap-2 border-b border-pm-secondary pb-2">
                  <ArrowRight size={14} className="text-pm-accent" /> Projekt-Metadaten
                </h4>
                <div className="space-y-4">
                  <div>
                    <InputField label="Projektname" value={project.name} onChange={v => updateProject({ name: v })} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField label="Auftraggeber*in" value={project.client} onChange={v => updateProject({ client: v })} />
                    <InputField label="Projektleiter*in" value={project.manager} onChange={v => updateProject({ manager: v })} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InputField label="Start" type="date" value={project.startDate} onChange={v => updateProject({ startDate: v })} />
                    <InputField label="Ende" type="date" value={project.endDate} onChange={v => updateProject({ endDate: v })} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-pm-dark text-xs uppercase tracking-widest flex items-center gap-2 border-b border-pm-secondary pb-2">
                  <ArrowRight size={14} className="text-pm-accent" /> Hintergrund & Erfolgskriterien
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest block mb-1">Projektstartereignis</label>
                    <textarea 
                      className="w-full h-24 p-3 bg-pm-light/10 border border-pm-secondary rounded-xl text-xs focus:ring-2 focus:ring-pm-accent outline-none transition-all"
                      placeholder="Was löst das Projekt aus?"
                      value={project.charter.startEvent}
                      onChange={e => updateProject({ charter: { ...project.charter, startEvent: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest block mb-1">Inhaltliches Projektendereignis</label>
                    <textarea 
                      className="w-full h-24 p-3 bg-pm-light/10 border border-pm-secondary rounded-xl text-xs focus:ring-2 focus:ring-pm-accent outline-none transition-all"
                      placeholder="Wann ist das Projekt inhaltlich fertig?"
                      value={project.charter.contentEndEvent}
                      onChange={e => updateProject({ charter: { ...project.charter, contentEndEvent: e.target.value } })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest block mb-1">Formales Projektendereignis</label>
                    <textarea 
                      className="w-full h-24 p-3 bg-pm-light/10 border border-pm-secondary rounded-xl text-xs focus:ring-2 focus:ring-pm-accent outline-none transition-all"
                      placeholder="Wann ist das Projekt formal beendet (Abnahme)?"
                      value={project.charter.formalEndEvent}
                      onChange={e => updateProject({ charter: { ...project.charter, formalEndEvent: e.target.value } })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-black text-pm-dark text-xs uppercase tracking-widest flex items-center gap-2 border-b border-pm-secondary pb-2">
                  <ArrowRight size={14} className="text-pm-accent" /> Projektressourcen- und Kosten
                </h4>
                <div className="bg-white border border-pm-secondary rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-pm-light/30 border-b border-pm-secondary">
                      <tr>
                        <th className="p-3 font-black text-pm-dark uppercase tracking-widest">Ressourcen-/Kostenart</th>
                        <th className="p-3 font-black text-pm-dark uppercase tracking-widest w-32">Menge/Einheit</th>
                        <th className="p-3 font-black text-pm-dark uppercase tracking-widest w-32">Kosten (€)</th>
                        <th className="p-3 w-12"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pm-secondary/20">
                      {project.charter.resourcesCosts.map(item => (
                        <tr key={item.id}>
                          <td className="p-2">
                            <input 
                              className="w-full bg-transparent p-1 outline-none border-b border-transparent focus:border-pm-accent"
                              value={item.description}
                              onChange={e => updateResourceCost(item.id, { description: e.target.value })}
                              placeholder="z.B. Lizenzkosten, Berater..."
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              className="w-full bg-transparent p-1 outline-none border-b border-transparent focus:border-pm-accent"
                              value={item.unit}
                              onChange={e => updateResourceCost(item.id, { unit: e.target.value })}
                              placeholder="z.B. 1 Stück, 10 PT..."
                            />
                          </td>
                          <td className="p-2">
                            <input 
                              type="number"
                              className="w-full bg-transparent p-1 outline-none border-b border-transparent focus:border-pm-accent font-bold text-pm-dark"
                              value={item.amount}
                              onChange={e => updateResourceCost(item.id, { amount: parseFloat(e.target.value) || 0 })}
                            />
                          </td>
                          <td className="p-2 text-right">
                            <button onClick={() => removeResourceCost(item.id)} className="text-red-300 hover:text-red-500"><Trash2 size={14}/></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-3 bg-pm-light/5 border-t border-pm-secondary flex justify-between items-center">
                    <button onClick={addResourceCost} className="text-xs font-black text-pm-dark flex items-center gap-2 hover:text-pm-accent transition-all uppercase">
                      <Plus size={16} /> Zeile hinzufügen
                    </button>
                    <div className="text-xs font-black text-pm-dark flex items-center gap-2">
                      <Wallet size={16} className="text-pm-accent" /> GESAMT: {project.charter.resourcesCosts.reduce((acc, c) => acc + c.amount, 0).toLocaleString()} €
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <ListEditor title="Projektziele" items={project.charter.projectGoals} onUpdate={items => updateProject({ charter: { ...project.charter, projectGoals: items } })} placeholder="Inhaltliche Projektziele..." />
                <ListEditor title="Nicht-Projektziele" items={project.charter.nonProjectGoals} onUpdate={items => updateProject({ charter: { ...project.charter, nonProjectGoals: items } })} placeholder="Was wir explizit nicht tun..." color="red" />
                <ListEditor title="Hauptaufgaben (Projektphasen)" items={project.charter.mainTasks} onUpdate={items => updateProject({ charter: { ...project.charter, mainTasks: items } })} placeholder="Kernphasen oder Meilenstein-Aufgaben..." color="accent" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'swot' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                    <Layers className="text-pm-accent" /> ABGRENZUNG & KONTEXT
                  </h3>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Umfeld-Analyse nach IPMA ICB4</p>
                </div>
                <button 
                  onClick={() => pdfService.exportContext(project)}
                  className="px-4 py-2 bg-pm-dark text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all"
                >
                  <FileOutput size={16} /> ANALYSE EXPORTIEREN
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <div className="border-b-4 border-pm-dark pb-2">
                  <h4 className="text-xl font-black text-pm-dark uppercase tracking-tight flex items-center gap-2">
                    <Globe size={20} className="text-pm-accent" /> ABGRENZUNG
                  </h4>
                </div>
                <div className="border-b-4 border-pm-dark pb-2">
                  <h4 className="text-xl font-black text-pm-dark uppercase tracking-tight flex items-center gap-2">
                    <TrendingUp size={20} className="text-pm-accent" /> KONTEXT
                  </h4>
                </div>

                <SWOTCard title="Zeitlich" items={project.contextAnalysis.abgrenzung.zeitlich} color="pm-dark" onUpdate={v => updateDimension('abgrenzung', 'zeitlich', v)} />
                <SWOTCard title="Zeitlich" items={project.contextAnalysis.kontext.zeitlich} color="pm-accent" onUpdate={v => updateDimension('kontext', 'zeitlich', v)} />
                <SWOTCard title="Sachlich" items={project.contextAnalysis.abgrenzung.sachlich} color="pm-dark" onUpdate={v => updateDimension('abgrenzung', 'sachlich', v)} />
                <SWOTCard title="Sachlich" items={project.contextAnalysis.kontext.sachlich} color="pm-accent" onUpdate={v => updateDimension('kontext', 'sachlich', v)} />
                <SWOTCard title="Sozial" items={project.contextAnalysis.abgrenzung.sozial} color="pm-dark" onUpdate={v => updateDimension('abgrenzung', 'sozial', v)} />
                <SWOTCard title="Sozial" items={project.contextAnalysis.kontext.sozial} color="pm-accent" onUpdate={v => updateDimension('kontext', 'sozial', v)} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stakeholders' && (
          <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary overflow-hidden">
            <div className="p-6 bg-pm-light/30 border-b border-pm-secondary flex justify-between items-center">
               <div>
                  <h3 className="text-xl font-black text-pm-dark flex items-center gap-3"><Users className="text-pm-accent" /> STAKEHOLDER-REGISTER</h3>
                  <p className="text-[10px] font-bold text-pm-dark/50 uppercase tracking-widest">Analyse von Macht und Interesse</p>
               </div>
               <div className="flex items-center gap-3">
                  <button 
                    onClick={() => pdfService.exportStakeholders(project)}
                    className="px-4 py-2 bg-pm-secondary text-pm-dark rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent transition-all"
                  >
                    <FileOutput size={16} /> EXPORT
                  </button>
                  <button onClick={addStakeholder} className="bg-pm-dark text-white p-2 px-4 rounded-xl flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all font-bold">
                    <UserPlus size={18} /> Hinzufügen
                  </button>
               </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-pm-dark text-white text-[10px] font-black uppercase tracking-widest">
                  <tr>
                    <th className="p-4">Name / Rolle</th>
                    <th className="p-4 text-center">Einfluss (1-5)</th>
                    <th className="p-4 text-center">Interesse (1-5)</th>
                    <th className="p-4">Einstellung</th>
                    <th className="p-4">Strategie</th>
                    <th className="p-4">Notizen</th>
                    <th className="p-4 text-right">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pm-secondary/30">
                  {project.stakeholders.map(s => (
                    <tr key={s.id} className="hover:bg-pm-light/20 transition-colors">
                      <td className="p-4">
                        <input className="font-bold text-pm-dark bg-transparent outline-none w-full" value={s.name} placeholder="Stakeholder Name" onChange={e => {
                          const list = project.stakeholders.map(it => it.id === s.id ? {...it, name: e.target.value} : it);
                          updateProject({ stakeholders: list });
                        }} />
                        <input className="text-xs text-slate-400 bg-transparent outline-none w-full" value={s.role} placeholder="Rolle" onChange={e => {
                          const list = project.stakeholders.map(it => it.id === s.id ? {...it, role: e.target.value} : it);
                          updateProject({ stakeholders: list });
                        }} />
                      </td>
                      <td className="p-4 text-center">
                        <input type="range" min="1" max="5" value={s.influence} onChange={e => {
                          const list = project.stakeholders.map(it => it.id === s.id ? {...it, influence: parseInt(e.target.value)} : it);
                          updateProject({ stakeholders: list });
                        }} />
                      </td>
                      <td className="p-4 text-center">
                        <input type="range" min="1" max="5" value={s.interest} onChange={e => {
                          const list = project.stakeholders.map(it => it.id === s.id ? {...it, interest: parseInt(e.target.value)} : it);
                          updateProject({ stakeholders: list });
                        }} />
                      </td>
                      <td className="p-4">
                        <select className="bg-pm-light/50 border border-pm-secondary rounded p-1 text-xs font-bold" value={s.attitude} onChange={e => {
                           const list = project.stakeholders.map(it => it.id === s.id ? {...it, attitude: e.target.value as any} : it);
                           updateProject({ stakeholders: list });
                        }}>
                          <option value="Supportive">Supportive</option>
                          <option value="Neutral">Neutral</option>
                          <option value="Resistant">Resistant</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => updateProject({ stakeholders: project.stakeholders.filter(it => it.id !== s.id) })} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'wbs' && (
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary overflow-hidden">
                <div className="p-6 border-b border-pm-secondary bg-pm-light/30 flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-black text-pm-dark flex items-center gap-3"><GanttChartSquare className="text-pm-accent" /> PROJEKTSTRUKTURPLAN (WBS)</h3>
                      <p className="text-[10px] font-bold text-pm-dark/50 uppercase tracking-widest mt-1">Hierarchische Gliederung nach IPMA Standards</p>
                    </div>
                    <div className="flex gap-2">
                        <button 
                          onClick={() => pdfService.exportWBS(project)}
                          className="bg-pm-dark text-white px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all"
                        >
                          <FileOutput size={16} /> WBS EXPORT
                        </button>
                        <button onClick={addWBSCategory} className="bg-pm-secondary text-pm-dark px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent transition-all">
                          <FolderPlus size={16} /> ÜBERKATEGORIE
                        </button>
                        <button 
                            onClick={async () => {
                                setAiLoading(true);
                                const structure = await suggestWBSStructure(project.name);
                                const newWbs = structure.map((s: any, i: number) => ({
                                    id: `ai-${i}-${Date.now()}`,
                                    manualId: `1.${i+1}`,
                                    type: 'task',
                                    title: s.title,
                                    description: s.description,
                                    estimatedHours: s.estimatedHours,
                                    actualHours: 0,
                                    assigneeId: project.team[0]?.id || 't1',
                                    startDate: project.startDate,
                                    endDate: project.endDate,
                                    status: 'Todo',
                                    cost: s.estimatedHours * 100,
                                    specContent: '', specOut: '', specResults: '', progressPercent: 0, steps: []
                                }));
                                updateProject({ wbs: [...project.wbs, ...newWbs] });
                                setAiLoading(false);
                            }}
                            className="bg-pm-light text-pm-dark px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent transition-all border border-pm-secondary"
                        >
                            <Brain size={16} /> KI STRUKTUR
                        </button>
                    </div>
                </div>
                
                <div className="p-8 space-y-8 bg-pm-light/5">
                   <div className="space-y-12">
                      {project.wbs.filter(e => e.type === 'category').map((cat, catIdx) => (
                        <div key={cat.id} className="relative p-6 bg-white rounded-3xl border border-pm-secondary shadow-lg">
                           <div className="absolute -top-4 left-6 px-4 py-1 bg-pm-dark text-white rounded-full text-[10px] font-black tracking-widest uppercase">
                              1.{catIdx + 1} Überkategorie
                           </div>
                           <div className="flex gap-4 items-start mb-6">
                              <input 
                                className="flex-1 text-lg font-black text-pm-dark bg-transparent outline-none border-b-2 border-transparent focus:border-pm-accent transition-all"
                                value={cat.title}
                                onChange={e => updateWBSElement(cat.id, { title: e.target.value })}
                              />
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {project.wbs.filter(e => e.parentId === cat.id).map((task, taskIdx) => (
                                <div key={task.id} className={`group p-4 rounded-2xl border transition-all ${task.isMilestone ? 'bg-pm-accent/5 border-pm-accent ring-2 ring-pm-accent/20' : 'bg-white border-pm-secondary/50 hover:shadow-md'}`}>
                                   <div className="flex justify-between items-start mb-3">
                                      <span className="text-[9px] font-black text-slate-400 tracking-widest uppercase">{task.manualId || `1.${catIdx+1}.${taskIdx+1}`}</span>
                                      <div className="flex gap-2">
                                         <button onClick={() => updateWBSElement(task.id, { isMilestone: !task.isMilestone })} className={`p-1 rounded-lg transition-all ${task.isMilestone ? 'bg-pm-accent text-pm-dark' : 'bg-pm-light text-slate-400'}`}>
                                            <Star size={14} fill={task.isMilestone ? 'currentColor' : 'none'} />
                                         </button>
                                         <button onClick={() => deleteWBSElement(task.id)} className="p-1 text-red-300 hover:text-red-500"><Trash2 size={14} /></button>
                                      </div>
                                   </div>
                                   <input className="w-full font-black text-xs bg-transparent outline-none mb-2" value={task.title} onChange={e => updateWBSElement(task.id, { title: e.target.value })} />
                                </div>
                              ))}
                              <button onClick={() => addWBSTask(cat.id)} className="border-2 border-dashed border-pm-secondary rounded-2xl p-4 flex flex-col items-center justify-center text-slate-300 hover:text-pm-accent hover:border-pm-accent transition-all group min-h-[100px]">
                                 <Plus size={24} className="mb-2" />
                                 <span className="text-[10px] font-black uppercase tracking-widest">Neues Paket</span>
                              </button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
            </div>
        )}

        {activeTab === 'risks' && (
          <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary overflow-hidden">
             <div className="p-6 bg-pm-light/30 border-b border-pm-secondary flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-black text-pm-dark flex items-center gap-3"><ShieldAlert className="text-red-500" /> RISIKOANALYSE</h3>
                  <p className="text-[10px] font-bold text-pm-dark/50 uppercase tracking-widest">Bewertung und Gegenmaßnahmen</p>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => pdfService.exportRisks(project)} className="px-4 py-2 bg-pm-secondary text-pm-dark rounded-xl text-xs font-black flex items-center gap-2 hover:bg-pm-accent transition-all">
                    <FileOutput size={16} /> EXPORT
                  </button>
                  <button onClick={addRisk} className="bg-pm-dark text-white p-2 px-4 rounded-xl flex items-center gap-2 hover:bg-pm-accent hover:text-pm-dark transition-all font-bold">
                    <ShieldPlus size={18} /> Risiko erfassen
                  </button>
                </div>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-pm-dark text-white text-[10px] font-black uppercase tracking-widest">
                    <tr>
                      <th className="p-4">Bezeichnung</th>
                      <th className="p-4 text-center">EW</th>
                      <th className="p-4 text-center">AW</th>
                      <th className="p-4">Maßnahme</th>
                      <th className="p-4">Owner</th>
                      <th className="p-4 text-right">Aktion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-pm-secondary/30">
                    {project.risks.map(r => (
                      <tr key={r.id} className="hover:bg-pm-light/20 transition-colors">
                        <td className="p-4">
                          <input className="text-xs font-bold text-pm-dark bg-transparent outline-none w-full" value={r.description} onChange={e => {
                            const list = project.risks.map(it => it.id === r.id ? {...it, description: e.target.value} : it);
                            updateProject({ risks: list });
                          }} />
                        </td>
                        <td className="p-4 text-right">
                           <button onClick={() => updateProject({ risks: project.risks.filter(it => it.id !== r.id) })} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 space-y-8">
              <h3 className="text-2xl font-black text-pm-dark flex items-center gap-3">
                <Settings className="text-pm-accent" /> KONFIGURATION
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                   <InputField label="Ihr Name" value={project.manager} onChange={v => updateProject({ manager: v })} />
                   <InputField label="Projekt Titel" value={project.name} onChange={v => updateProject({ name: v })} />
                   <InputField label="Kunde / Organisation" value={project.client} onChange={v => updateProject({ client: v })} />
                </div>
                <div className="space-y-6">
                   <button onClick={createNewProject} className="w-full py-3 bg-red-600 text-white font-black rounded-xl hover:bg-red-700 transition-all shadow-lg flex items-center justify-center gap-2">
                     <Plus size={18} /> NEUES PROJEKT ERSTELLEN
                   </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'handbook' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-xl border border-pm-secondary p-8 overflow-hidden relative">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <FileDown size={80} className="text-pm-dark" />
                <div className="flex-1 text-center md:text-left">
                    <h3 className="text-3xl font-black text-pm-dark uppercase tracking-tight">DOCUMENT CENTER</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                       <DocExportButton title="Projektauftrag" desc="Charter mit Zielen & Scope" icon={<FileSignature size={20}/>} onClick={() => pdfService.exportCharter(project)} />
                       <DocExportButton title="Strukturplan (WBS)" desc="Hierarchischer Plan" icon={<GanttChartSquare size={20}/>} onClick={() => pdfService.exportWBS(project)} />
                       <DocExportButton title="AP Spezifikationen" desc="Details der Arbeitspakete" icon={<ClipboardList size={20}/>} onClick={() => pdfService.exportWorkPackageSpecs(project)} />
                       <DocExportButton title="Projekthandbuch" desc="Kombiniertes Gesamtdokument" icon={<FileText size={20}/>} primary onClick={() => pdfService.exportHandbook(project)} />
                    </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="fixed bottom-8 right-8 flex flex-col items-end gap-2 z-50">
           <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-3 shadow-2xl border transition-all duration-500 ${isSaving ? 'bg-pm-accent text-pm-dark border-pm-dark translate-y-0 opacity-100' : 'bg-pm-dark text-white border-white/10 opacity-60'}`}>
               <Save size={14} className={isSaving ? 'animate-spin' : ''}/> {isSaving ? 'Speichern...' : 'Gespeichert'}
           </div>
        </div>
      </Layout>
    </Router>
  );
};

const DocExportButton = ({ title, desc, icon, onClick, primary = false }: { title: string, desc: string, icon: React.ReactNode, onClick: () => void, primary?: boolean }) => (
  <button onClick={onClick} className={`p-4 rounded-xl border text-left transition-all flex items-center gap-4 group hover:scale-[1.02] active:scale-[0.98] ${primary ? 'bg-pm-dark text-white border-pm-dark shadow-lg' : 'bg-white text-pm-dark border-pm-secondary hover:border-pm-accent'}`}>
    <div className={`p-3 rounded-lg ${primary ? 'bg-pm-accent text-pm-dark' : 'bg-pm-light text-pm-dark'}`}>{icon}</div>
    <div>
      <h4 className="font-black text-sm uppercase tracking-tight">{title}</h4>
      <p className={`text-[10px] font-bold ${primary ? 'text-pm-secondary' : 'text-slate-400'}`}>{desc}</p>
    </div>
  </button>
);

const InputField = ({ label, value, onChange, type = "text" }: { label: string, value: string, onChange: (v: string) => void, type?: string }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black text-pm-dark opacity-40 uppercase tracking-widest block">{label}</label>
    <input type={type} className="w-full p-2 bg-white border border-pm-secondary rounded-xl text-xs font-bold focus:ring-2 focus:ring-pm-accent outline-none shadow-sm" value={value} onChange={e => onChange(e.target.value)} />
  </div>
);

const SWOTCard = ({ title, items, color, onUpdate }: { title: string, items: string[], color: string, onUpdate: (v: string[]) => void }) => (
  <div className={`bg-white p-6 rounded-2xl border-t-4 border-pm-secondary shadow-lg relative overflow-hidden`}>
    <h3 className={`font-black text-xs uppercase tracking-widest mb-4 flex justify-between items-center text-pm-dark`}>
      {title}
      <button onClick={() => onUpdate([...items, ''])} className="text-pm-accent hover:scale-110"><Plus size={16}/></button>
    </h3>
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="flex gap-2">
           <input className="flex-1 bg-pm-light/10 border-b border-pm-secondary text-xs p-1 outline-none focus:border-pm-accent" value={item} onChange={e => {
             const list = [...items];
             list[idx] = e.target.value;
             onUpdate(list);
           }} />
           <button onClick={() => onUpdate(items.filter((_, i) => i !== idx))} className="text-red-200 hover:text-red-500"><Trash2 size={12}/></button>
        </div>
      ))}
    </div>
  </div>
);

const ListEditor = ({ title, items, onUpdate, placeholder, color = "dark" }: { title: string, items: string[], onUpdate: (v: string[]) => void, placeholder: string, color?: "dark" | "red" | "accent" }) => {
  const colorClass = color === "red" ? "text-red-500" : color === "accent" ? "text-pm-accent" : "text-pm-dark";
  return (
    <div className="bg-white p-4 rounded-2xl border border-pm-secondary shadow-sm space-y-4">
      <h5 className={`text-[10px] font-black uppercase tracking-widest border-b border-pm-secondary pb-2 flex justify-between items-center ${colorClass}`}>
        {title}
        <button onClick={() => onUpdate([...items, ''])}><Plus size={14}/></button>
      </h5>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2">
             <input className="flex-1 text-xs bg-pm-light/5 border-b border-pm-secondary p-1 outline-none" placeholder={placeholder} value={item} onChange={e => {
               const list = [...items];
               list[idx] = e.target.value;
               onUpdate(list);
             }} />
             <button onClick={() => onUpdate(items.filter((_, i) => i !== idx))} className="text-slate-200 hover:text-red-400"><Trash2 size={12}/></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
