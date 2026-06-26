import React from 'react';
import { ActivityLog } from '../types';
import { Sparkles, Compass, Shield, ShieldAlert, Brain, Terminal, Server, Clock, Activity, AlertCircle } from 'lucide-react';

interface AgentWorkflowStatusProps {
  logs: ActivityLog[];
}

interface AgentCard {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  status: 'Idle' | 'Active' | 'Scouting' | 'Analyzing' | 'Running';
  task: string;
  lastAction: string;
  metric: string;
  metricLabel: string;
  bgColor: string;
  iconColor: string;
}

export default function AgentWorkflowStatus({ logs }: AgentWorkflowStatusProps) {
  const agentsList: AgentCard[] = [
    {
      name: 'Vision Agent',
      icon: Sparkles,
      status: 'Idle',
      task: 'Listening for incoming user image and video uploads',
      lastAction: 'Analyzed sewage leakage file and auto-assigned Public Works.',
      metric: '96.2%',
      metricLabel: 'Vision Accuracy',
      bgColor: 'bg-slate-900 border-slate-800',
      iconColor: 'text-blue-400 bg-blue-950/40 border border-blue-900/40'
    },
    {
      name: 'Scout Agent',
      icon: Compass,
      status: 'Active',
      task: 'Scanning coordinates & verifying radius duplicates',
      lastAction: 'Cross-referenced Valencia St radius; merged 1 matching thread.',
      metric: '380m',
      metricLabel: 'Geo-clustering Radius',
      bgColor: 'bg-slate-900 border-slate-800',
      iconColor: 'text-emerald-400 bg-emerald-950/40 border border-emerald-900/40'
    },
    {
      name: 'Priority Agent',
      icon: Shield,
      status: 'Running',
      task: 'Re-weighting civic threat multiplier index',
      lastAction: 'Elevated school crosswalk priority index due to darkness index.',
      metric: '84/100',
      metricLabel: 'Avg Threat Score',
      bgColor: 'bg-slate-900 border-slate-800',
      iconColor: 'text-rose-400 bg-rose-950/40 border border-rose-900/40'
    },
    {
      name: 'Resolution Agent',
      icon: ShieldAlert,
      status: 'Active',
      task: 'Monitoring active SLA timers (3, 7, 14-day marks)',
      lastAction: 'Auto-flagged garbage overflow #3 as OVERDUE; triggered council mail.',
      metric: '14 Days',
      metricLabel: 'SLA Escalation Mark',
      bgColor: 'bg-slate-900 border-slate-800',
      iconColor: 'text-amber-400 bg-amber-950/40 border border-amber-900/40'
    },
    {
      name: 'Insight Agent',
      icon: Brain,
      status: 'Running',
      task: 'Compiling predictive municipal heatmaps',
      lastAction: 'Calculated 24% surge in Ward 3 water pipe vulnerability index.',
      metric: '6 Spots',
      metricLabel: 'Predicted Hotspots',
      bgColor: 'bg-slate-900 border-slate-800',
      iconColor: 'text-purple-400 bg-purple-950/40 border border-purple-900/40'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Agents cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {agentsList.map((agent, i) => (
          <div 
            key={i} 
            className={`p-5 rounded-2xl border flex flex-col justify-between ${agent.bgColor} shadow-md transition-all hover:border-slate-700`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-xl ${agent.iconColor}`}>
                  <agent.icon className="w-5 h-5" />
                </div>
                <span className="text-[9px] font-mono font-bold bg-slate-950/40 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {agent.status}
                </span>
              </div>

              <h4 className="font-extrabold text-xs text-slate-100 mt-4">{agent.name}</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-relaxed min-h-[30px]">
                {agent.task}
              </p>
            </div>

            <div className="border-t border-slate-800 mt-4 pt-3 space-y-2">
              <div className="text-[9px] font-mono font-semibold text-slate-500 uppercase tracking-wider">LAST OUTCOME:</div>
              <p className="text-[10px] text-slate-300 leading-relaxed font-mono truncate">
                {agent.lastAction}
              </p>

              <div className="flex justify-between items-center text-[10px] font-mono font-semibold pt-1 border-t border-slate-800/50">
                <span className="text-slate-500 uppercase">{agent.metricLabel}</span>
                <span className="text-slate-200 font-extrabold">{agent.metric}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Terminal window Activity logs feed */}
      <div className="bg-slate-950 text-slate-200 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
        {/* Terminal Header */}
        <div className="px-5 py-3.5 bg-slate-900/80 border-b border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5 shrink-0">
              <span className="w-3 h-3 bg-rose-500 rounded-full" />
              <span className="w-3 h-3 bg-amber-500 rounded-full" />
              <span className="w-3 h-3 bg-emerald-500 rounded-full" />
            </div>
            <span className="text-xs font-mono font-semibold text-slate-400 ml-2 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>AUTONOMOUS AGENT COGNITIVE STREAM</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" />
              <span>SERVER: ONLINE</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
              <span>LOG: ACTIVE</span>
            </span>
          </div>
        </div>

        {/* Log list */}
        <div className="p-5 font-mono text-[11px] space-y-3 max-h-[320px] overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="border-b border-slate-900/50 pb-2 flex gap-3">
              <span className="text-slate-500 shrink-0">
                [{new Date(log.timestamp).toLocaleTimeString()}]
              </span>
              <div>
                <span className={`font-bold uppercase tracking-wider ${
                  log.agentName === 'Vision Agent' ? 'text-blue-400' :
                  log.agentName === 'Scout Agent' ? 'text-emerald-400' :
                  log.agentName === 'Priority Agent' ? 'text-rose-400' :
                  log.agentName === 'Resolution Agent' ? 'text-amber-400' :
                  'text-purple-400'
                }`}>
                  {log.agentName}
                </span>
                <span className="text-slate-300 ml-2">{log.action}</span>
                {log.issueTitle && (
                  <span className="text-slate-500 block text-[10px] mt-0.5">
                    Ticket Reference: "{log.issueTitle}"
                  </span>
                )}
                {log.details && (
                  <span className="text-slate-400 block text-[10px] mt-0.5 whitespace-pre-line pl-2 border-l border-slate-800">
                    {log.details}
                  </span>
                )}
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 text-blue-400 pt-2 animate-pulse">
            <span>&gt;</span>
            <span className="h-4 w-1 bg-blue-400 animate-blink" />
            <span className="text-[10px] text-slate-500">Autonomous monitors active, listening for civic anomaly feeds...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
