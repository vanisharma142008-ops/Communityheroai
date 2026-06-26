import React, { useState, useEffect } from 'react';
import { 
  db, auth, SF_CENTER, seedDemoDataIfEmpty 
} from './services/firebase';
import { 
  collection, onSnapshot, query, orderBy, doc, updateDoc, setDoc, addDoc, getDoc 
} from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { CivicIssue, ActivityLog, CivicUser, Comment, TimelineEvent, IssueStatus } from './types';

// Component Imports
import LandingPage from './components/LandingPage';
import FallBackMap from './components/FallBackMap';
import ReportModal from './components/ReportModal';
import FloatingChat from './components/FloatingChat';
import ChartsDashboard from './components/ChartsDashboard';
import AdminPanel from './components/AdminPanel';
import AgentWorkflowStatus from './components/AgentWorkflowStatus';

// Icon Imports
import { 
  Shield, MapPin, CheckCircle, Brain, Sparkles, Award, Users, AlertTriangle, 
  Clock, Plus, MessageSquare, ChevronRight, CheckCircle2, ThumbsUp, ThumbsDown, LogOut, Compass 
} from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'landing' | 'portal'>('landing');
  const [activeTab, setActiveTab] = useState<'map' | 'agents' | 'analytics' | 'admin'>('map');

  // Firebase Real-time State
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [currentUser, setCurrentUser] = useState<CivicUser | null>(null);
  
  // Local active states
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [issueComments, setIssueComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [mapReportCoords, setMapReportCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapReportAddress, setMapReportAddress] = useState('');

  // 1. Initialize Firebase, Anonymous Auth & Seeding
  useEffect(() => {
    async function init() {
      // Seed if Firestore empty
      await seedDemoDataIfEmpty();

      // Sign in anonymously & link/create user profile
      try {
        const cred = await signInAnonymously(auth);
        const uid = cred.user.uid;
        const userDocRef = doc(db, 'users', uid);
        const snap = await getDoc(userDocRef);

        if (!snap.exists()) {
          // Initialize fresh custom user document
          const newUser: CivicUser = {
            uid,
            displayName: 'Civic Hero (You)',
            email: 'hero@civichero.org',
            xp: 250,
            level: 1,
            rankName: 'Volunteer',
            badges: ['First Report'],
            joinedAt: new Date().toISOString(),
            reportsCount: 1,
            verificationsCount: 2,
            resolvedCount: 0
          };
          await setDoc(userDocRef, newUser);
          setCurrentUser(newUser);
        } else {
          setCurrentUser(snap.data() as CivicUser);
        }
      } catch (err) {
        console.error('Anonymous auth or user fetching error:', err);
        // Fallback profile if Firestore is restricted
        setCurrentUser({
          uid: 'temp_user',
          displayName: 'Alex Rivers (Demo)',
          email: 'alex@civichero.org',
          xp: 1450,
          level: 4,
          rankName: 'Community Hero',
          badges: ['First Report', 'Verified Reporter', 'Top Contributor', 'Community Helper'],
          joinedAt: new Date().toISOString(),
          reportsCount: 14,
          verificationsCount: 38,
          resolvedCount: 9
        });
      }
    }

    init();
  }, []);

  // 2. Real-time Listeners for Issues and Activity Feed
  useEffect(() => {
    const qIssues = query(collection(db, 'civic_issues'), orderBy('createdAt', 'desc'));
    const unsubIssues = onSnapshot(qIssues, (snapshot) => {
      const items: CivicIssue[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as CivicIssue);
      });
      setIssues(items);
      
      // Keep selectedIssue context updated real-time
      if (selectedIssue) {
        const updatedSelected = items.find(i => i.id === selectedIssue.id);
        if (updatedSelected) {
          setSelectedIssue(updatedSelected);
        }
      }
    }, (error) => {
      console.warn('Issues snapshot error:', error);
    });

    const qLogs = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'));
    const unsubLogs = onSnapshot(qLogs, (snapshot) => {
      const items: ActivityLog[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as ActivityLog);
      });
      setLogs(items);
    }, (error) => {
      console.warn('Logs snapshot error:', error);
    });

    return () => {
      unsubIssues();
      unsubLogs();
    };
  }, [selectedIssue]);

  // 3. Comments Listener
  useEffect(() => {
    if (!selectedIssue) {
      setIssueComments([]);
      return;
    }

    const qComments = query(
      collection(db, 'comments'), 
      orderBy('createdAt', 'asc')
    );
    const unsubComments = onSnapshot(qComments, (snapshot) => {
      const items: Comment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as Comment;
        if (data.issueId === selectedIssue.id) {
          items.push({ id: doc.id, ...data });
        }
      });
      setIssueComments(items);
    }, (error) => {
      console.warn('Comments snapshot error:', error);
    });

    return () => unsubComments();
  }, [selectedIssue]);

  // UI action triggers
  const handleAddIssue = async (newIssue: CivicIssue, newLogs: ActivityLog[]) => {
    try {
      // 1. Write issue to firestore
      await setDoc(doc(db, 'civic_issues', newIssue.id), newIssue);

      // 2. Write agent logs to firestore
      for (const log of newLogs) {
        await setDoc(doc(db, 'activity_logs', log.id), log);
      }

      // 3. Update reporter profile state with XP (+200 XP for report)
      if (currentUser) {
        const nextXP = currentUser.xp + 200;
        const nextLvl = Math.floor(nextXP / 1000) + 1;
        const ranks: ('Volunteer' | 'Contributor' | 'Community Hero' | 'Guardian' | 'Champion')[] = [
          'Volunteer', 'Contributor', 'Community Hero', 'Guardian', 'Champion'
        ];
        const rankName = ranks[Math.min(4, nextLvl - 1)];

        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, {
          xp: nextXP,
          level: nextLvl,
          rankName,
          reportsCount: currentUser.reportsCount + 1
        });
        setCurrentUser(prev => prev ? {
          ...prev,
          xp: nextXP,
          level: nextLvl,
          rankName,
          reportsCount: prev.reportsCount + 1
        } : null);
      }

      // Auto focus on the newly created issue
      setSelectedIssue(newIssue);
    } catch (err) {
      console.error('Error adding civic issue:', err);
    }
  };

  const handleUpdateIssue = async (id: string, updates: Partial<CivicIssue>) => {
    try {
      const docRef = doc(db, 'civic_issues', id);
      await updateDoc(docRef, updates);
    } catch (err) {
      console.error('Error updating issue:', err);
    }
  };

  const handleVerifyVote = async (id: string, isUpvote: boolean) => {
    if (!currentUser) return;
    const issue = issues.find(i => i.id === id);
    if (!issue) return;

    let upvotes = [...issue.upvotes];
    let downvotes = [...issue.downvotes];

    if (isUpvote) {
      if (upvotes.includes(currentUser.uid)) return; // already upvoted
      upvotes.push(currentUser.uid);
      // Remove downvote if any
      downvotes = downvotes.filter(u => u !== currentUser.uid);
    } else {
      if (downvotes.includes(currentUser.uid)) return;
      downvotes.push(currentUser.uid);
      upvotes = upvotes.filter(u => u !== currentUser.uid);
    }

    // Determine verification milestone transitions
    let status = issue.status;
    let timeline = [...issue.timeline];
    if (status === 'Reported' && upvotes.length >= 3) {
      status = 'Verified';
      timeline.push({
        id: 't_verify_' + Date.now(),
        status: 'Verified',
        title: 'Community Verified',
        description: `${upvotes.length} community members confirmed this hazard. Dispatched alert to municipal coordinators.`,
        timestamp: new Date().toISOString(),
        actor: 'System'
      });
    }

    try {
      await updateDoc(doc(db, 'civic_issues', id), {
        upvotes,
        downvotes,
        votesCount: upvotes.length - downvotes.length,
        status,
        timeline,
        updatedAt: new Date().toISOString()
      });

      // Reward voter +50 XP
      const nextXP = currentUser.xp + 50;
      const nextLvl = Math.floor(nextXP / 1000) + 1;
      const ranks: ('Volunteer' | 'Contributor' | 'Community Hero' | 'Guardian' | 'Champion')[] = [
        'Volunteer', 'Contributor', 'Community Hero', 'Guardian', 'Champion'
      ];
      const rankName = ranks[Math.min(4, nextLvl - 1)];

      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        xp: nextXP,
        level: nextLvl,
        rankName,
        verificationsCount: currentUser.verificationsCount + 1
      });

      setCurrentUser(prev => prev ? {
        ...prev,
        xp: nextXP,
        level: nextLvl,
        rankName,
        verificationsCount: prev.verificationsCount + 1
      } : null);

    } catch (err) {
      console.error('Error recording verification vote:', err);
    }
  };

  const handleAddComment = async () => {
    if (!currentUser || !selectedIssue || !newCommentText.trim()) return;

    const newComment: Omit<Comment, 'id'> = {
      issueId: selectedIssue.id,
      userId: currentUser.uid,
      userName: currentUser.displayName,
      content: newCommentText,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'comments'), newComment);
      
      // Update comments counter
      await updateDoc(doc(db, 'civic_issues', selectedIssue.id), {
        commentsCount: selectedIssue.commentsCount + 1
      });

      setNewCommentText('');
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleMapClick = (coords: { lat: number; lng: number }, address: string) => {
    setMapReportCoords(coords);
    setMapReportAddress(address);
    setShowReportModal(true);
  };

  // Metrics for Landing Page
  const appStats = {
    total: issues.length,
    resolved: issues.filter(i => i.status === 'Resolved').length,
    avgTime: '4.2 Hours',
    usersCount: 142
  };

  if (view === 'landing') {
    return <LandingPage onEnterApp={() => setView('portal')} stats={appStats} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between">
      {/* Platform Header */}
      <header className="border-b border-slate-800 bg-slate-900 shadow-lg sticky top-0 z-40 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('landing')}>
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-900/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Community Hero AI
              </span>
              <span className="ml-2 text-[10px] font-mono font-bold text-blue-400 bg-blue-950/40 border border-blue-900/40 px-2.5 py-0.5 rounded-full uppercase">
                PORTAL
              </span>
            </div>
          </div>

          {/* User Profile Quick status widget */}
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">LEVEL {currentUser.level} ({currentUser.rankName})</span>
                <span className="text-xs font-bold block text-slate-200">{currentUser.displayName}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-lg font-bold shadow-sm">
                🎖️
              </div>
              <button 
                onClick={() => setView('landing')} 
                className="p-2 text-slate-400 hover:text-slate-200 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Navigation Tabs bar */}
        <div className="border-t border-slate-800 bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1.5 h-12 items-center">
            <button
              onClick={() => setActiveTab('map')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-tight transition ${
                activeTab === 'map' ? 'bg-blue-600 text-white shadow shadow-blue-900/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`}
            >
              Interactive Map & Feeds
            </button>
            <button
              onClick={() => setActiveTab('agents')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-tight transition ${
                activeTab === 'agents' ? 'bg-blue-600 text-white shadow shadow-blue-900/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`}
            >
              AI Agents Operation
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-tight transition ${
                activeTab === 'analytics' ? 'bg-blue-600 text-white shadow shadow-blue-900/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`}
            >
              City Insights & Trends
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-tight transition ${
                activeTab === 'admin' ? 'bg-blue-600 text-white shadow shadow-blue-900/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`}
            >
              Municipal Admin Panel
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Portal Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {activeTab === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-14rem)] min-h-[500px]">
            
            {/* Left: Interactive Maps fallback wrapper */}
            <div className="lg:col-span-2 flex flex-col h-full bg-slate-900 rounded-3xl border border-slate-800 shadow-xl overflow-hidden p-4 gap-3">
              <div className="flex justify-between items-center select-none px-2">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-blue-400" />
                    <span>SF Metropolitan Incident Map</span>
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Click streets to test reporting workflow coordinates</p>
                </div>
                
                <button 
                  onClick={() => {
                    setMapReportCoords({ lat: 37.7615, lng: -122.4214 });
                    setMapReportAddress('Valencia St & 18th St, San Francisco, CA');
                    setShowReportModal(true);
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg shadow-lg shadow-blue-600/20 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Report Civic Issue</span>
                </button>
              </div>

              <div className="flex-1 min-h-[350px]">
                <FallBackMap 
                  issues={issues}
                  selectedIssue={selectedIssue}
                  onSelectIssue={(issue) => setSelectedIssue(issue)}
                  onMapClick={handleMapClick}
                  reportLocation={mapReportCoords}
                />
              </div>
            </div>

            {/* Right Side: Issue details cockpit & activity mini feed */}
            <div className="flex flex-col h-full gap-4 max-h-[calc(100vh-14rem)] overflow-y-auto">
              {selectedIssue ? (
                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl flex flex-col gap-4 select-none">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-950/40 border border-blue-900/40 px-2.5 py-0.5 rounded">
                      {selectedIssue.category}
                    </span>
                    <button 
                      onClick={() => setSelectedIssue(null)}
                      className="text-[10px] font-mono font-semibold text-slate-500 hover:text-slate-300"
                    >
                      Clear Selection
                    </button>
                  </div>

                  <div className="h-32 bg-slate-950 rounded-2xl overflow-hidden shadow-inner border border-slate-850">
                    <img 
                      src={selectedIssue.imageUrl} 
                      alt={selectedIssue.title} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div>
                    <h4 className="font-extrabold text-sm text-slate-100">{selectedIssue.title}</h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{selectedIssue.description}</p>
                  </div>

                  {/* Verification upvote counters */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 font-bold uppercase">COMMUNITY VERIFICATION</span>
                      <p className="text-xs font-bold text-slate-200 mt-0.5">{selectedIssue.votesCount} Neighbor confirms</p>
                    </div>

                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => handleVerifyVote(selectedIssue.id, true)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-200 hover:text-blue-400 hover:border-blue-900/40 transition flex items-center gap-1 text-[11px] font-bold shadow-sm"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>Confirm</span>
                      </button>
                      <button 
                        onClick={() => handleVerifyVote(selectedIssue.id, false)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-200 hover:text-rose-400 hover:border-rose-900/40 transition flex items-center gap-1 text-[11px] font-bold shadow-sm"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>

                  {/* Timeline progress tracker */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider block">DISPATCH TIMELINE</span>
                    <div className="border-l border-slate-800 ml-2.5 pl-4 space-y-3">
                      {selectedIssue.timeline.map((event, index) => (
                        <div key={event.id} className="relative">
                          {/* Circle bullet */}
                          <span className="absolute -left-[21.5px] top-1 h-3 w-3 rounded-full border border-blue-500/40 bg-slate-900 ring-2 ring-blue-500" />
                          <h5 className="font-bold text-[11px] text-slate-200">{event.title}</h5>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-relaxed">{event.description}</p>
                          <span className="text-[8px] font-mono text-slate-500 block mt-0.5">
                            {new Date(event.timestamp).toLocaleTimeString()} • {event.actor}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Comments section */}
                  <div className="border-t border-slate-800 pt-3.5 space-y-3">
                    <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider block">NEIGHBOR FEEDBACK ({selectedIssue.commentsCount})</span>
                    
                    <div className="space-y-2 max-h-[140px] overflow-y-auto">
                      {issueComments.map((c) => (
                        <div key={c.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[11px]">
                          <div className="flex justify-between font-bold text-slate-200">
                            <span>{c.userName}</span>
                            <span className="text-[9px] font-mono text-slate-500 font-normal">
                              {new Date(c.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-slate-400 mt-1 leading-relaxed">{c.content}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <input 
                        type="text" 
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Add neighbors opinion..."
                        className="flex-1 text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-500 text-slate-200"
                      />
                      <button 
                        onClick={handleAddComment}
                        className="py-1.5 px-3.5 bg-blue-600 hover:bg-blue-505 text-white font-bold text-xs rounded-lg transition shadow-lg shadow-blue-900/10"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl flex flex-col items-center justify-center text-center text-slate-500 select-none py-12">
                  <div className="p-3 bg-slate-950 rounded-full border border-slate-800 text-blue-400 mb-2.5">
                    <Compass className="w-5 h-5 animate-pulse" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-200">No Pin Selected</h4>
                  <p className="text-[10px] mt-1 text-slate-400 max-w-[200px] leading-relaxed">
                    Click any marker pin on the map to review details, upvote confirming, check dispatches, or leave feedback.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'agents' && (
          <AgentWorkflowStatus logs={logs} />
        )}

        {activeTab === 'analytics' && (
          <ChartsDashboard issues={issues} />
        )}

        {activeTab === 'admin' && (
          <AdminPanel issues={issues} onUpdateIssue={handleUpdateIssue} />
        )}
      </main>

      {/* Footer copyright */}
      <footer className="border-t border-slate-800 bg-slate-950 py-5 text-center text-[11px] text-slate-500 select-none">
        <p>© 2026 Community Hero AI. Dedicated to autonomous municipal intelligence and community safety.</p>
      </footer>

      {/* Floating Chat Assistant component */}
      <FloatingChat issues={issues} />

      {/* Report Modal Component */}
      <ReportModal 
        isOpen={showReportModal} 
        onClose={() => {
          setShowReportModal(false);
          setMapReportCoords(null);
          setMapReportAddress('');
        }}
        onAddIssue={handleAddIssue}
        currentCoords={mapReportCoords}
        currentAddress={mapReportAddress}
      />
    </div>
  );
}
