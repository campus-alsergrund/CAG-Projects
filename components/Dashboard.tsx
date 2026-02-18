
import React from 'react';
import { Project, ProjectStatus } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie
} from 'recharts';

interface DashboardProps {
  project: Project;
}

const Dashboard: React.FC<DashboardProps> = ({ project }) => {
  const totalBudget = project.budget;
  const spentBudget = project.wbs.reduce((acc, wp) => acc + (wp.cost || 0), 0);
  const remainingBudget = totalBudget - spentBudget;

  const costData = [
    { name: 'Ausgegeben', value: spentBudget, color: '#004C5B' }, // pm-dark
    { name: 'Verfügbar', value: remainingBudget > 0 ? remainingBudget : 0, color: '#A0C96D' } // pm-accent
  ];

  const statusData = [
    { name: 'Todo', value: project.wbs.filter(w => w.status === 'Todo').length, color: '#C6DBDA' },
    { name: 'Doing', value: project.wbs.filter(w => w.status === 'Doing').length, color: '#A0C96D' },
    { name: 'Done', value: project.wbs.filter(w => w.status === 'Done').length, color: '#004C5B' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Status" value={project.status} color="text-pm-dark" />
        <StatCard title="Budget Ausnutzung" value={`${Math.round((spentBudget/totalBudget)*100)}%`} color="text-pm-accent" />
        <StatCard title="Arbeitspakete" value={project.wbs.length.toString()} color="text-slate-600" />
        <StatCard title="Risiken (High)" value={project.risks.filter(r => r.probability * r.impact >= 12).length.toString()} color="text-red-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-pm-secondary shadow-sm">
          <h3 className="text-lg font-bold text-pm-dark mb-6">Arbeitspakete nach Status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                   {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-pm-secondary shadow-sm">
          <h3 className="text-lg font-bold text-pm-dark mb-6">Budgetverteilung</h3>
          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {costData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-bold text-pm-dark">€{spentBudget.toLocaleString()}</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Gesamt: €{totalBudget.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-pm-secondary shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-red-600 flex items-center gap-2">
            Top Risiken
        </h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-pm-secondary">
              <th className="pb-2 font-bold text-pm-dark">Bezeichnung</th>
              <th className="pb-2 font-bold text-pm-dark">Eintrittswahrsch.</th>
              <th className="pb-2 font-bold text-pm-dark">Auswirkung</th>
              <th className="pb-2 font-bold text-pm-dark">Maßnahme</th>
            </tr>
          </thead>
          <tbody>
            {project.risks.sort((a,b) => (b.probability*b.impact) - (a.probability*a.impact)).slice(0, 3).map(risk => (
              <tr key={risk.id} className="border-b border-pm-secondary/50 last:border-0 hover:bg-pm-light/30">
                <td className="py-3 font-medium">{risk.description}</td>
                <td className="py-3">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold ${risk.probability > 3 ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-pm-secondary text-pm-dark'}`}>
                        STUFE {risk.probability}
                    </span>
                </td>
                <td className="py-3">
                     <span className={`px-2 py-1 rounded text-[10px] font-bold ${risk.impact > 3 ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-pm-secondary text-pm-dark'}`}>
                        STUFE {risk.impact}
                    </span>
                </td>
                <td className="py-3 text-slate-600">{risk.mitigation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color }: { title: string, value: string, color: string }) => (
  <div className="bg-white p-5 rounded-xl border border-pm-secondary shadow-sm">
    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{title}</p>
    <p className={`text-2xl font-bold ${color}`}>{value}</p>
  </div>
);

export default Dashboard;
