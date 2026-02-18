
export enum ProjectStatus {
  PLANNING = 'Planung',
  IN_PROGRESS = 'In Arbeit',
  COMPLETED = 'Abgeschlossen',
  ON_HOLD = 'Pausiert'
}

export enum RACIRole {
  RESPONSIBLE = 'R',
  ACCOUNTABLE = 'A',
  CONSULTED = 'C',
  INFORMED = 'I'
}

export type NoteCategory = 'Meeting' | 'Entscheidung' | 'Idee' | 'Risiko' | 'Sonstiges';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SMARTGoal {
  id: string;
  description: string;
  category: 'Spezifisch' | 'Messbar' | 'Attraktiv' | 'Relevant' | 'Terminiert';
  isAchieved: boolean;
}

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  influence: number; // 1-5
  interest: number; // 1-5
  strategy: string; // 'Partizipativ', 'Diskursiv', 'Repressiv', 'Informativ'
  attitude: 'Supportive' | 'Neutral' | 'Resistant';
  notes?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  capacity: number; // hours per week
}

export type WBSElementType = 'category' | 'task';

export interface WorkPackageStep {
  id: string;
  label: string;
  weight: number; // Anteil an 100%
  isDone: boolean;
}

export interface WorkPackage {
  id: string;
  manualId?: string; // Manuelle ID wie 1.1.3
  parentId?: string; // ID der Überkategorie
  type: WBSElementType;
  isMilestone?: boolean;
  title: string;
  description: string;
  assigneeId: string;
  estimatedHours: number;
  actualHours: number;
  startDate: string;
  endDate: string;
  status: 'Todo' | 'Doing' | 'Done';
  cost: number;
  // Spezifikationsfelder
  specContent?: string;
  specOut?: string;
  specResults?: string;
  progressPercent?: number;
  steps?: WorkPackageStep[];
}

export interface ProjectRisk {
  id: string;
  description: string;
  probability: number; // 1-5
  impact: number; // 1-5
  mitigation: string;
  owner: string;
}

export interface ChangeRequest {
  id: string;
  title: string;
  description: string;
  reason: string;
  impactTime: string; // e.g., "+2 Weeks"
  impactCost: number; // additional budget
  impactQuality: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestDate: string;
}

export interface ResourceCost {
  id: string;
  description: string;
  unit: string;
  amount: number;
}

export interface ProjectCharter {
  startEvent: string;
  projectGoals: string[];
  nonProjectGoals: string[];
  mainTasks: string[];
  contentEndEvent: string;
  formalEndEvent: string;
  resourcesCosts: ResourceCost[];
}

export interface WorthinessCriterion {
  id: string;
  label: string;
  score: number; // 1-5
  note?: string;
}

export interface ChangeCriterion {
  id: string;
  label: string;
  options: [string, string, string]; // Die Texte für 1, 2, 3 Punkte
  score: number; // 1-3
  note?: string;
}

export interface AnalysisDimensions {
  zeitlich: string[];
  sachlich: string[];
  sozial: string[];
}

export interface Project {
  id: string;
  name: string;
  client: string;
  manager: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  
  // IPMA/PMI Structured Building Blocks
  charter: ProjectCharter;
  goals: SMARTGoal[];
  worthiness: WorthinessCriterion[];
  affectedDepartments?: string;
  changeAnalysis: ChangeCriterion[];
  contextAnalysis: {
    abgrenzung: AnalysisDimensions;
    kontext: AnalysisDimensions;
  };
  stakeholders: Stakeholder[];
  team: TeamMember[];
  wbs: WorkPackage[];
  risks: ProjectRisk[];
  changes: ChangeRequest[];
  notes: Note[];
  budget: number;
}
