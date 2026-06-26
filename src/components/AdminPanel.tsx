import React, { useState } from 'react';
import { CivicIssue, IssueStatus } from '../types';
import { Search, Filter, ShieldAlert, Award, FileSpreadsheet, CheckCircle, RefreshCw, AlertTriangle, Play, HelpCircle, MapPin } from 'lucide-react';

interface AdminPanelProps {
  issues: CivicIssue[];
  onUpdateIssue: (id: string, updates: Partial<CivicIssue>) => void;
}

export default function AdminPanel({ issues, onUpdateIssue }: AdminPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const categories = ['All', 'Potholes', 'Water leakage', 'Broken streetlights', 'Garbage overflow', 'Illegal dumping', 'Flooding', 'Damaged roads', 'Fallen trees', 'Traffic signal failures', 'Public safety hazards'];
  const statuses = ['All', 'Reported', 'Verified', 'In Progress', 'Resolved', 'Overdue', 'Escalated'];

  const filteredIssues = issues.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          i.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || i.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || i.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: IssueStatus) => {
    switch (status) {
      case 'Resolved': return 'bg-emerald-950/40 text-emerald-400 border-emerald-900/45';
      case 'In Progress': return 'bg-blue-950/40 text-blue-400 border-blue-900/45';
      case 'Verified': return 'bg-sky-950/40 text-sky-400 border-sky-900/45';
      case 'Overdue': return 'bg-rose-950/40 text-rose-400 border-rose-900/45';
      case 'Escalated': return 'bg-purple-950/40 text-purple-400 border-purple-900/45';
      default: return 'bg-slate-900 text-slate-400 border-slate-800';
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'Critical': return 'text-red-400 bg-red-950/50 border-red-900/40';
      case 'High': return 'text-amber-400 bg-amber-950/50 border-amber-900/40';
      case 'Medium': return 'text-yellow-400 bg-yellow-950/50 border-yellow-900/40';
      default: return 'text-emerald-400 bg-emerald-950/50 border-emerald-900/40';
    }
  };

  const departments = [
    'Sanitation', 'Public Works', 'Water Department', 'Electricity Department', 'Forestry Department', 'Traffic', 'Emergency Services'
  ];

  // Export CSV mock utility
  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Severity', 'Priority', 'Status', 'Address', 'Department', 'Confidence'];
    const rows = filteredIssues.map(i => [
      i.id, i.title, i.category, i.severity, i.priority, i.status, i.address, i.department, `${i.confidence}%`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `community_hero_reports_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats overview panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl">
          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">REPORTS REVIEWED</span>
          <h4 className="text-xl font-extrabold text-slate-100 mt-1">{issues.length} Issues</h4>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl">
          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">IN PROGRESS</span>
          <h4 className="text-xl font-extrabold text-blue-400 mt-1">{issues.filter(i => i.status === 'In Progress').length} Active</h4>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl">
          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">RESOLVED</span>
          <h4 className="text-xl font-extrabold text-emerald-400 mt-1">{issues.filter(i => i.status === 'Resolved').length} Tickets</h4>
        </div>
        <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl">
          <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">OVERDUE LIMIT</span>
          <h4 className="text-xl font-extrabold text-red-400 mt-1">{issues.filter(i => i.status === 'Overdue').length} Pending</h4>
        </div>
      </div>

      {/* Query Filters Board */}
      <div className="bg-slate-900 p-4.5 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full flex items-center gap-2 px-3 py-2 bg-slate-950 border border-slate-850 rounded-2xl">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tickets, addresses, reporters..."
            className="flex-1 text-xs bg-transparent focus:outline-none placeholder-slate-500 text-slate-200"
          />
        </div>

        <div className="flex flex-wrap w-full md:w-auto items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Filter className="w-3.5 h-3.5 text-blue-400" />
            <span>CAT:</span>
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200"
            >
              {categories.map(c => <option key={c} value={c} className="bg-slate-950">{c}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <span>STATUS:</span>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs text-slate-200"
            >
              {statuses.map(s => <option key={s} value={s} className="bg-slate-950">{s}</option>)}
            </select>
          </div>

          <button 
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold rounded-lg transition shadow-md"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Ticket Management Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredIssues.length > 0 ? (
          filteredIssues.map((issue) => (
            <div 
              key={issue.id} 
              className="bg-slate-900 rounded-3xl border border-slate-800 shadow-xl p-5 flex flex-col md:flex-row justify-between gap-5 hover:border-slate-700 transition duration-150"
            >
              {/* Left detail card */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">#{issue.id}</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getStatusColor(issue.status)}`}>
                    {issue.status}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getPriorityColor(issue.priority)}`}>
                    {issue.priority} Priority
                  </span>
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/40">
                    Confidence: {issue.confidence}%
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-100">{issue.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{issue.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" /> {issue.address}
                  </span>
                  <span>•</span>
                  <span>REPORTER: {issue.reporterName}</span>
                  <span>•</span>
                  <span>UPDATED: {new Date(issue.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Right Admin Controls */}
              <div className="w-full md:w-[220px] shrink-0 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-800/80 pt-4 md:pt-0 md:pl-5 gap-3">
                <div className="space-y-2">
                  {/* Department update dropdown */}
                  <div className="text-[10px] font-mono font-bold text-slate-500">ASSIGN DEPT:</div>
                  <select
                    value={issue.department}
                    onChange={(e) => onUpdateIssue(issue.id, { department: e.target.value })}
                    className="w-full px-2 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-xs font-medium text-slate-200"
                  >
                    {departments.map(d => <option key={d} value={d} className="bg-slate-950">{d}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  {/* Status update buttons */}
                  <div className="text-[10px] font-mono font-bold text-slate-500">UPDATE STATUS:</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {issue.status !== 'In Progress' && (
                      <button 
                        onClick={() => onUpdateIssue(issue.id, { status: 'In Progress', updatedAt: new Date().toISOString() })}
                        className="py-1 px-2 bg-blue-950/40 hover:bg-blue-900/50 text-blue-400 text-[10px] font-bold rounded-lg transition border border-blue-900/40"
                      >
                        Start Repair
                      </button>
                    )}
                    {issue.status !== 'Resolved' && (
                      <button 
                        onClick={() => onUpdateIssue(issue.id, { status: 'Resolved', updatedAt: new Date().toISOString() })}
                        className="py-1 px-2 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-400 text-[10px] font-bold rounded-lg transition border border-emerald-900/40"
                      >
                        Resolve Issue
                      </button>
                    )}
                    {issue.status === 'Reported' && (
                      <button 
                        onClick={() => onUpdateIssue(issue.id, { status: 'Verified', updatedAt: new Date().toISOString() })}
                        className="py-1 px-2 bg-sky-950/40 hover:bg-sky-900/50 text-sky-400 text-[10px] font-bold rounded-lg transition border border-sky-900/40"
                      >
                        Verify
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-slate-900 p-12 text-center rounded-3xl border border-slate-800 shadow-xl text-slate-500 text-xs">
            No civic reports matched current filters or search terms.
          </div>
        )}
      </div>
    </div>
  );
}
