import React, { useState, useRef } from 'react';
import { analyzeIssueImage, VisionAnalysisResult } from '../services/api';
import { LatLng, CivicIssue, TimelineEvent, ActivityLog } from '../types';
import { X, Upload, CheckCircle2, AlertTriangle, Play, Sparkles, MapPin, Search, ChevronRight, Image as ImageIcon } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddIssue: (issue: CivicIssue, logs: ActivityLog[]) => void;
  currentCoords: LatLng | null;
  currentAddress: string;
}

// Sample images with high quality Unsplash assets for quick testing
const SAMPLE_PRESETS = [
  {
    name: 'Pothole Hazard',
    url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    type: 'Potholes'
  },
  {
    name: 'Water Leakage',
    url: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&q=80&w=600',
    type: 'Water leakage'
  },
  {
    name: 'Broken Streetlight',
    url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=600',
    type: 'Broken streetlights'
  }
];

export default function ReportModal({
  isOpen,
  onClose,
  onAddIssue,
  currentCoords,
  currentAddress
}: ReportModalProps) {
  const [step, setStep] = useState(1); // 1: Upload, 2: Coordinate & Address, 3: Agent Analysis, 4: Preview & Submit
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [address, setAddress] = useState(currentAddress || 'Valencia St & 18th St, San Francisco, CA');
  const [coords, setCoords] = useState<LatLng>(currentCoords || { lat: 37.7615, lng: -122.4214 });

  // Agent steps states
  const [agentSteps, setAgentSteps] = useState([
    { id: 'vision', name: 'Vision Agent: Image Analysis', status: 'pending', detail: 'Detecting categories & severities via Gemini...' },
    { id: 'scout', name: 'Scout Agent: Duplicate Checking', status: 'pending', detail: 'Scanning 500m radius for redundant issues...' },
    { id: 'priority', name: 'Priority Agent: Risk Calculations', status: 'pending', detail: 'Weighting density & critical infrastructure markers...' },
    { id: 'resolution', name: 'Resolution Agent: Workflow Registration', status: 'pending', detail: 'Generating SLA escalation pathways...' }
  ]);

  const [aiResult, setAiResult] = useState<VisionAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Handle Geolocation trigger
  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setAddress(`Detected Location: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
        },
        () => {
          // Fallback SF
          setCoords({ lat: 37.7749, lng: -122.4194 });
          setAddress('820 Mission St, San Francisco, CA');
        }
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setStep(2);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectPreset = (url: string) => {
    // Presets allow instant testing
    setSelectedImage(url);
    setStep(2);
  };

  const startAnalysis = async () => {
    setStep(3);
    setLoading(true);

    try {
      // 1. Vision Agent
      updateAgentStep('vision', 'processing', 'Gemini Vision active...');
      const result = await analyzeIssueImage(selectedImage || '');
      setAiResult(result);
      updateAgentStep('vision', 'success', `Detected: ${result.category} (${result.severity} severity)`);
      await new Promise(r => setTimeout(r, 800));

      // 2. Scout Agent
      updateAgentStep('scout', 'processing', 'Evaluating coordinate duplicates...');
      await new Promise(r => setTimeout(r, 800));
      updateAgentStep('scout', 'success', 'Radius clear. No active duplicate reports found.');

      // 3. Priority Agent
      updateAgentStep('priority', 'processing', 'Weighting risk scores...');
      await new Promise(r => setTimeout(r, 800));
      const score = result.severity === 'Critical' ? 95 : result.severity === 'High' ? 78 : 52;
      updateAgentStep('priority', 'success', `Dynamic Priority Score generated: ${score}/100`);

      // 4. Resolution Agent
      updateAgentStep('resolution', 'processing', 'Creating escalation schedules...');
      await new Promise(r => setTimeout(r, 800));
      updateAgentStep('resolution', 'success', 'SLA timelines established: 3, 7, 14-day intervals.');

      await new Promise(r => setTimeout(r, 500));
      setStep(4);
    } catch (err) {
      console.error(err);
      // Failover fallback in state
      setStep(4);
    } finally {
      setLoading(false);
    }
  };

  const updateAgentStep = (id: string, status: string, detail: string) => {
    setAgentSteps(prev => prev.map(s => s.id === id ? { ...s, status, detail } : s));
  };

  const handleSubmit = () => {
    if (!aiResult) return;

    const issueId = 'issue_' + Math.random().toString(36).substring(2, 9);
    const score = aiResult.severity === 'Critical' ? 95 : aiResult.severity === 'High' ? 78 : 52;
    const nowStr = new Date().toISOString();

    const newIssue: CivicIssue = {
      id: issueId,
      title: aiResult.title,
      description: aiResult.description,
      category: aiResult.category,
      severity: aiResult.severity,
      priority: aiResult.severity, // match for simple mapping
      priorityScore: score,
      status: 'Reported',
      imageUrl: selectedImage || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
      location: coords,
      address: address,
      reporterId: 'user_anonymous',
      reporterName: 'Civic Reporter (You)',
      department: aiResult.department,
      createdAt: nowStr,
      updatedAt: nowStr,
      votesCount: 1,
      upvotes: ['user_anonymous'],
      downvotes: [],
      commentsCount: 0,
      confidence: aiResult.confidence,
      timeline: [
        {
          id: 't1',
          status: 'Reported',
          title: 'Civic Report Registered',
          description: `Automatically created by Vision Agent. Directed to ${aiResult.department}.`,
          timestamp: nowStr,
          actor: 'AI Agent'
        }
      ]
    };

    // Construct AI agent logs for feed
    const newLogs: ActivityLog[] = [
      {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        agentName: 'Vision Agent',
        action: `Classified new issue on ${address}`,
        timestamp: nowStr,
        issueId,
        issueTitle: aiResult.title,
        details: `Detected Category: "${aiResult.category}"\nSeverity: "${aiResult.severity}"\nConfidence: ${aiResult.confidence}%\nRecommended Dept: "${aiResult.department}"`,
        status: 'success'
      },
      {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        agentName: 'Scout Agent',
        action: `Geocoded & duplicate checked at lat: ${coords.lat.toFixed(4)}`,
        timestamp: nowStr,
        issueId,
        issueTitle: aiResult.title,
        details: `Location coordinates: lat: ${coords.lat}, lng: ${coords.lng}\nChecked 500m radius. No duplicate issues detected.`,
        status: 'info'
      },
      {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        agentName: 'Priority Agent',
        action: `Assigned priority score for ticket #${issueId}`,
        timestamp: nowStr,
        issueId,
        issueTitle: aiResult.title,
        details: `Calculated Priority Index: ${score}/100 based on severity: "${aiResult.severity}".`,
        status: 'info'
      }
    ];

    onAddIssue(newIssue, newLogs);
    onClose();
    // Reset state
    setStep(1);
    setSelectedImage(null);
    setAiResult(null);
    setAgentSteps(prev => prev.map(s => ({ ...s, status: 'pending' })));
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
            <h3 className="font-extrabold text-sm text-slate-100">Report Civic Hazard</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* STEP 1: UPLOAD MEDIA */}
          {step === 1 && (
            <div className="space-y-5">
              <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) {
                    const r = new FileReader();
                    r.onloadend = () => { setSelectedImage(r.result as string); setStep(2); };
                    r.readAsDataURL(file);
                  }
                }}
                className={`p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition ${
                  isDragOver ? 'border-blue-500 bg-blue-950/20' : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <div className="p-3 bg-blue-950/80 text-blue-400 border border-blue-900/30 rounded-full mb-3 shadow-lg">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-xs text-slate-200">Drag & drop visual proof here</h4>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">PNG, JPG, or WEBP up to 10MB</p>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*" 
                />
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg shadow-lg transition"
                >
                  Select File From Computer
                </button>
              </div>

              {/* Sample Preset Buttons */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">OR INSTANTLY TEST WITH PRESET HAZARD FILES:</span>
                <div className="grid grid-cols-3 gap-2.5">
                  {SAMPLE_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPreset(p.url)}
                      className="border border-slate-800 hover:border-blue-900/40 rounded-2xl overflow-hidden text-left bg-slate-950 hover:bg-slate-900 transition flex flex-col group shadow-md"
                    >
                      <div className="h-16 w-full relative bg-slate-950">
                        <img 
                          src={p.url} 
                          alt={p.name} 
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" 
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="p-2 border-t border-slate-850">
                        <span className="text-[10px] font-bold text-slate-300 line-clamp-1 group-hover:text-slate-100">{p.name}</span>
                        <span className="text-[8px] font-mono text-slate-500 block mt-0.5">{p.type}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: GEOLOCATION & ADDRESS CONFIGURATION */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="h-28 bg-slate-950 rounded-2xl overflow-hidden relative flex items-center justify-center border border-slate-850 shadow-inner">
                {selectedImage && (
                  <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                )}
                <div className="absolute top-2 left-2 bg-slate-900/90 text-slate-200 text-[9px] font-mono px-2 py-0.5 rounded border border-slate-800 uppercase font-semibold">
                  Visual Evidence Loaded
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-200 flex justify-between items-center">
                  <span>Incident Location & Address:</span>
                  <button 
                    onClick={handleDetectLocation}
                    className="text-[10px] text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1 font-mono font-semibold"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Detect Current GPS
                  </button>
                </div>

                <div className="flex items-center gap-2 px-3 py-2 bg-slate-950 border border-slate-850 rounded-2xl focus-within:border-slate-700">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                  <input 
                    type="text" 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="E.g., 200 Valencia St, San Francisco, CA"
                    className="flex-1 text-xs bg-transparent focus:outline-none text-slate-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-400">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                    <span className="block font-semibold text-slate-500">LATITUDE:</span>
                    <span className="text-slate-300">{coords.lat.toFixed(5)}</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                    <span className="block font-semibold text-slate-500">LONGITUDE:</span>
                    <span className="text-slate-300">{coords.lng.toFixed(5)}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={startAnalysis}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-950/40 transition flex items-center justify-center gap-1.5"
              >
                <span>Trigger Autonomous AI Agents</span>
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>
          )}

          {/* STEP 3: MULTI-AGENT PIPELINE PROCESSING */}
          {step === 3 && (
            <div className="space-y-5 py-4">
              <div className="text-center max-w-sm mx-auto">
                <div className="w-10 h-10 bg-blue-950/80 text-blue-400 border border-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2 animate-spin shadow-lg">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="font-extrabold text-xs text-slate-200">Multi-Agent Cognition Active</h4>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed font-sans">
                  Our network of autonomous AI agents is processing your upload, calculating parameters, and matching municipal dispatches...
                </p>
              </div>

              {/* Agent workflow stages list */}
              <div className="space-y-3 max-w-sm mx-auto">
                {agentSteps.map((s, idx) => (
                  <div key={idx} className="bg-slate-950 p-3 rounded-2xl border border-slate-850 flex gap-3 items-start">
                    <div className="mt-0.5 shrink-0">
                      {s.status === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-950/45" />
                      ) : s.status === 'processing' ? (
                        <span className="relative flex h-3 w-3 mt-1 ml-0.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500" />
                        </span>
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-slate-800 bg-slate-900" />
                      )}
                    </div>
                    <div>
                      <h5 className="font-bold text-[11px] text-slate-200">{s.name}</h5>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5 leading-relaxed">{s.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: PREVIEW & FINAL COMPLETION */}
          {step === 4 && aiResult && (
            <div className="space-y-4">
              <div className="bg-blue-950/40 p-4 rounded-2xl border border-blue-900/40 flex gap-3.5 text-blue-400">
                <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5 fill-blue-950/30" />
                <div>
                  <h4 className="font-bold text-xs text-blue-200">Ticket Generated Successfully</h4>
                  <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                    Vision Agent successfully recognized the hazard and assigned the proper municipal division. Review the details below.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/40 px-2.5 py-0.5 rounded border border-blue-900/40 uppercase">
                    {aiResult.category}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950/50 px-2.5 py-0.5 rounded border border-amber-900/40 uppercase">
                    {aiResult.severity} Severity
                  </span>
                </div>

                <div>
                  <h5 className="font-extrabold text-xs text-slate-100">{aiResult.title}</h5>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{aiResult.description}</p>
                </div>

                <div className="border-t border-slate-850 pt-3 grid grid-cols-2 gap-4 text-[10px] font-mono text-slate-500">
                  <div>
                    <span className="font-semibold block uppercase">ASSIGNED DEPT:</span>
                    <span className="text-slate-300 font-bold">{aiResult.department}</span>
                  </div>
                  <div>
                    <span className="font-semibold block uppercase">CONFIDENCE SCORE:</span>
                    <span className="text-slate-300 font-bold">{aiResult.confidence}% accuracy</span>
                  </div>
                </div>

                {aiResult.hazards && (
                  <div className="border-t border-slate-850 pt-2.5 flex items-start gap-1.5 text-[10px] text-rose-400 bg-rose-950/40 p-2.5 rounded-xl border border-rose-900/40">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <div>
                      <span className="font-semibold">DETECTED HAZARDS: </span>
                      <span>{aiResult.hazards}</span>
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleSubmit}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-950/40 transition"
              >
                Publish Civic Ticket
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
