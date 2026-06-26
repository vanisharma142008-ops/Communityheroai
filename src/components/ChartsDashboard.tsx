import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';
import { CivicIssue } from '../types';
import { generateCivicInsights } from '../services/api';
import { Sparkles, Brain, AlertTriangle, ChevronRight, RefreshCw, BarChart3, TrendingUp, Compass } from 'lucide-react';

interface ChartsDashboardProps {
  issues: CivicIssue[];
}

export default function ChartsDashboard({ issues }: ChartsDashboardProps) {
  const [aiInsights, setAiInsights] = useState<string>('');
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Load AI Insights
  const fetchInsights = async () => {
    setLoadingInsights(true);
    try {
      const text = await generateCivicInsights(issues);
      setAiInsights(text);
    } catch (err) {
      console.error(err);
      setAiInsights('### AI City Infrastructure Analysis\nFailed to fetch automated predictions. Please ensure the API is running.');
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [issues]);

  // Calculations for Charts
  // Fallback high quality mock issues if empty or loading
  const displayIssues = issues && issues.length > 0 ? issues : [
    { id: '1', category: 'Potholes', department: 'Public Works', status: 'In Progress', severity: 'High', title: 'Deep Pothole on Main St' },
    { id: '2', category: 'Broken streetlights', department: 'Electricity Department', status: 'Reported', severity: 'Medium', title: 'Streetlight flicker' },
    { id: '3', category: 'Water leakage', department: 'Water Department', status: 'Resolved', severity: 'Critical', title: 'Burst pipe on 4th Ave' },
    { id: '4', category: 'Garbage overflow', department: 'Sanitation', status: 'Reported', severity: 'Low', title: 'Overfilled garbage bin' },
    { id: '5', category: 'Illegal dumping', department: 'Sanitation', status: 'Resolved', severity: 'High', title: 'Furniture on sidewalk' }
  ] as CivicIssue[];

  // 1. Category Distribution
  const categoriesMap: { [key: string]: number } = {};
  displayIssues.forEach(i => {
    categoriesMap[i.category] = (categoriesMap[i.category] || 0) + 1;
  });
  const categoryData = Object.keys(categoriesMap).map(k => ({
    name: k,
    value: categoriesMap[k]
  }));

  // 2. Department Workload
  const deptsMap: { [key: string]: number } = {};
  displayIssues.forEach(i => {
    deptsMap[i.department] = (deptsMap[i.department] || 0) + 1;
  });
  const departmentData = Object.keys(deptsMap).map(k => ({
    name: k,
    active: deptsMap[k]
  }));

  // 3. Trend by Month (Simulated historic months)
  const monthlyTrends = [
    { month: 'Jan', reported: 12, resolved: 8 },
    { month: 'Feb', reported: 18, resolved: 14 },
    { month: 'Mar', reported: 24, resolved: 21 },
    { month: 'Apr', reported: 31, resolved: 25 },
    { month: 'May', reported: 45, resolved: 38 },
    { month: 'Jun', reported: displayIssues.length + 35, resolved: 32 }
  ];

  // Colors - Blue, Rose, Amber, Emerald, Cyan, Fuchsia, Violet
  const COLORS = ['#3b82f6', '#f43f5e', '#eab308', '#10b981', '#06b6d4', '#ec4899', '#8b5cf6'];

  const parseInsightsMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-sm font-bold text-slate-100 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={idx} className="text-base font-bold text-slate-50 mt-4 mb-2 border-b border-slate-800 pb-1">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ')) {
        return <div key={idx} className="text-xs text-slate-300 pl-4 mt-1 leading-relaxed list-item list-decimal">{line.substring(3)}</div>;
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <div key={idx} className="text-xs text-slate-300 pl-4 mt-1 leading-relaxed list-item list-disc">{line.substring(2)}</div>;
      }
      return <p key={idx} className="text-xs text-slate-400 mt-1 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-blue-950/40 text-blue-400 border border-blue-900/40 rounded-xl">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono text-slate-500 font-semibold uppercase tracking-wider">RESOLVED RATIO</span>
            <h3 className="text-xl font-extrabold text-slate-100 mt-1">
              {Math.round((displayIssues.filter(i => i.status === 'Resolved').length / (displayIssues.length || 1)) * 100)}%
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Of all recorded hazards</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-red-950/40 text-red-400 border border-red-900/40 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono text-slate-500 font-semibold uppercase tracking-wider">CRITICAL HAZARDS</span>
            <h3 className="text-xl font-extrabold text-slate-100 mt-1">
              {displayIssues.filter(i => i.severity === 'Critical').length} Active
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Immediate threat level</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="p-3.5 bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono text-slate-500 font-semibold uppercase tracking-wider">VERIFICATION SPEED</span>
            <h3 className="text-xl font-extrabold text-slate-100 mt-1">2.4 Hours</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Average crowd threshold time</p>
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category distribution Pie Chart */}
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <h4 className="font-bold text-sm text-slate-100 mb-4 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-blue-400" /> Issue Category Distribution
          </h4>
          <div className="h-[240px] w-full relative">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} formatter={(value) => [`${value} issues`]} />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No category statistics available.</p>
            )}
          </div>
        </div>

        {/* Department Workload Bar Chart */}
        <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
          <h4 className="font-bold text-sm text-slate-100 mb-4 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-indigo-400" /> Active Department Workloads
          </h4>
          <div className="h-[240px] w-full relative">
            {departmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Bar dataKey="active" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No department workloads calculated.</p>
            )}
          </div>
        </div>
      </div>

      {/* Historical Area Chart */}
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
        <h4 className="font-bold text-sm text-slate-100 mb-4 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-400" /> Civic Reporting & Resolution Trends
        </h4>
        <div className="h-[200px] w-full relative">
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyTrends}>
              <defs>
                <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
              <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
              <Area type="monotone" dataKey="reported" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorReported)" name="Reported" />
              <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic AI Predictive Insights Block */}
      <div className="bg-slate-900 text-slate-100 p-6 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Decorative subtle radar glow in background */}
        <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex justify-between items-start border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm flex items-center gap-1">
                <span>Insight Agent Operations Summary</span>
                <span className="text-[10px] font-mono font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">PREDICTIVE COGNITION</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Automated infrastructural assessment & pipeline forecast</p>
            </div>
          </div>
          <button 
            onClick={fetchInsights}
            disabled={loadingInsights}
            className="p-1.5 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loadingInsights ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="mt-4">
          {loadingInsights ? (
            <div className="space-y-2 py-4">
              <div className="h-4 bg-slate-800 rounded animate-pulse w-3/4" />
              <div className="h-4 bg-slate-800 rounded animate-pulse w-5/6" />
              <div className="h-4 bg-slate-800 rounded animate-pulse w-2/3" />
            </div>
          ) : (
            <div className="text-xs space-y-2">
              {parseInsightsMarkdown(aiInsights)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
