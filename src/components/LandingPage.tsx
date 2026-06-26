import React from 'react';
import { Shield, Sparkles, MapPin, CheckCircle, BarChart3, Users, Award, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onEnterApp: () => void;
  stats: {
    total: number;
    resolved: number;
    avgTime: string;
    usersCount: number;
  };
}

export default function LandingPage({ onEnterApp, stats }: LandingPageProps) {
  const successStories = [
    {
      title: 'Valencia Water Main Resolution',
      desc: 'A critical mainline rupture was reported and analyzed by Vision Agent within 3 seconds. Repaired by the crew in under 4 hours.',
      tag: 'Water leakage',
      time: 'Resolved 2 days ago'
    },
    {
      title: 'Mission Sidewalk Clearing',
      desc: 'Illegal chemical and trash dumping detected near a high-traffic bus stop. Resolved by hazmat cleaning division in 24 hours.',
      tag: 'Illegal dumping',
      time: 'Resolved 5 days ago'
    }
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'Autonomous Vision Agent',
      desc: 'Upload a picture, and our Gemini Vision model instantly detects category, measures severity, and identifies hazards.',
      color: 'text-indigo-400 bg-indigo-950/40 border-indigo-900/40'
    },
    {
      icon: Shield,
      title: 'Autonomous Priority Agent',
      desc: 'Dynamic hazard weighting calculates civic threat indices based on density, schools/hospitals proximity, and age.',
      color: 'text-rose-400 bg-rose-950/40 border-rose-900/40'
    },
    {
      icon: Users,
      title: 'Community Verification Engine',
      desc: 'Crowdsourced confirming and voting up-ranks civic tickets to trigger automatic state/municipal dispatches.',
      color: 'text-sky-400 bg-sky-950/40 border-sky-900/40'
    },
    {
      icon: BarChart3,
      title: 'Hyperlocal Predictive Analytics',
      desc: 'Forecasts upcoming pothole spikes and sewage bottlenecks in advance using historic city patterns.',
      color: 'text-emerald-400 bg-emerald-950/40 border-emerald-900/40'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-900/20">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Community Hero AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-mono text-blue-400 bg-blue-950/40 border border-blue-900/40 px-2 py-0.5 rounded-full font-semibold">
                AUTONOMOUS CIVIC AGENT
              </span>
            </div>
          </div>
          <button 
            onClick={onEnterApp}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-lg shadow-lg shadow-blue-600/20 transition duration-150"
          >
            <span>Launch App Portal</span>
            <Play className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="relative py-12 md:py-20 lg:py-24 overflow-hidden">
          {/* Decorative background vectors */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-violet-900/10 rounded-full blur-2xl -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-100 max-w-4xl mx-auto leading-[1.15]">
                Empowering Cities with{' '}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  Autonomous Civic Intelligence
                </span>
              </h1>
            </motion.div>

            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-6 text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
            >
              The first SaaS-ready civic agent platform that autonomously identifies, prioritizes, maps, and schedules resolution workflows for local public hazards.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-10 flex flex-wrap justify-center gap-4"
            >
              <button 
                onClick={onEnterApp}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg shadow-lg shadow-blue-600/20 transition transform hover:-translate-y-0.5"
              >
                Report Civic Issue Now
              </button>
              <button 
                onClick={onEnterApp}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold rounded-lg border border-slate-800 shadow-sm transition"
              >
                Explore Active City Map
              </button>
            </motion.div>

            {/* Live Stats Row */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-16 max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-slate-800 shadow-xl text-left"
            >
              <div>
                <p className="text-sm font-medium text-slate-400 font-mono">ACTIVE HAZARDS</p>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-1">{stats.total} Issues</h4>
                <span className="text-[11px] text-blue-400 font-semibold bg-blue-950/40 border border-blue-900/40 px-2.5 py-0.5 rounded-full mt-2 inline-block">Live tracking</span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400 font-mono">RESOLVED ISSUES</p>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-1">{stats.resolved} Issues</h4>
                <span className="text-[11px] text-green-400 font-semibold bg-green-950/40 border border-green-900/40 px-2.5 py-0.5 rounded-full mt-2 inline-block">82% Success rate</span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400 font-mono">AVG DISPATCH TIME</p>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-1">{stats.avgTime}</h4>
                <span className="text-[11px] text-purple-400 font-semibold bg-purple-950/40 border border-purple-900/40 px-2.5 py-0.5 rounded-full mt-2 inline-block">Auto-assigned</span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400 font-mono">CIVIC HEROES</p>
                <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mt-1">{stats.usersCount} Active</h4>
                <span className="text-[11px] text-amber-400 font-semibold bg-amber-950/40 border border-amber-900/40 px-2.5 py-0.5 rounded-full mt-2 inline-block">Earn XP & rewards</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <section className="bg-slate-950 border-y border-slate-800 py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
                A Comprehensive Multi-Agent Architecture
              </h2>
              <p className="text-slate-400 mt-3 text-sm sm:text-base">
                Unlike simple complaints databases, our autonomous agent cluster monitors, prioritizes, and escalates public safety reports from inception to final inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {features.map((f, i) => (
                <div key={i} className="bg-slate-900/30 hover:bg-slate-900/50 p-6 rounded-2xl border border-slate-800 transition duration-150">
                  <div className={`p-3 rounded-xl w-fit border ${f.color}`}>
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-100 mt-4">{f.title}</h4>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Success Stories & Activity Preview */}
        <section className="py-16 md:py-20 bg-slate-900/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
                  Hyperlocal Impact: Real Success in San Francisco
                </h2>
                <p className="text-slate-400 mt-3 text-sm sm:text-base leading-relaxed">
                  Citizens and city managers use our intelligent civic portal to tackle infrastructure anomalies in record time. Here are recent verified actions managed by the platform.
                </p>

                <div className="mt-8 flex flex-col gap-4">
                  {successStories.map((story, i) => (
                    <div key={i} className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 shadow-lg">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[11px] font-mono text-blue-400 bg-blue-950/40 border border-blue-900/40 px-2 py-0.5 rounded-full font-semibold">
                          {story.tag}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{story.time}</span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-100 mt-2">{story.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{story.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Map Mock Block / Card */}
              <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-200">Live SF Incident Grid (Simulation)</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">7 ACTIVE THREATS</span>
                </div>
                
                {/* SVG/HTML Map representation mock */}
                <div className="w-full h-[260px] bg-slate-950 rounded-xl relative overflow-hidden border border-slate-800 flex items-center justify-center">
                  <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
                    backgroundSize: '16px 16px'
                  }} />
                  {/* Mock Streets */}
                  <div className="absolute w-[1px] h-full bg-slate-800 left-1/3 border-dashed" />
                  <div className="absolute w-[1px] h-full bg-slate-800 left-2/3 border-dashed" />
                  <div className="absolute h-[1px] w-full bg-slate-800 top-1/2 border-dashed" />
                  
                  {/* Pulse Pins */}
                  <div className="absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5 bg-red-500/20 border border-red-500/40 text-red-400 rounded-full shadow-lg shadow-red-900/30 ring-2 ring-red-500">
                    <MapPin className="w-4 h-4 fill-current animate-bounce" />
                  </div>
                  <div className="absolute left-2/3 top-1/3 -translate-x-1/2 -translate-y-1/2 p-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-400 rounded-full shadow-lg shadow-amber-900/30 ring-2 ring-amber-500">
                    <MapPin className="w-4 h-4 fill-current" />
                  </div>
                  <div className="absolute left-1/2 top-2/3 -translate-x-1/2 -translate-y-1/2 p-1.5 bg-blue-500/20 border border-blue-500/40 text-blue-400 rounded-full shadow-lg shadow-blue-900/30 ring-2 ring-blue-500">
                    <MapPin className="w-4 h-4 fill-current" />
                  </div>

                  <div className="absolute bottom-3 right-3 bg-slate-900 text-slate-300 text-[9px] font-mono px-2 py-1 rounded shadow border border-slate-800">
                    SF METRO AREA
                  </div>
                </div>

                <button 
                  onClick={onEnterApp}
                  className="w-full mt-4 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg shadow-lg shadow-blue-600/20 transition duration-150 text-center flex items-center justify-center gap-1.5"
                >
                  <span>Launch Map Viewer & Portal</span>
                  <Play className="w-3 h-3 fill-current" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 text-center text-xs text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Community Hero AI. Dedicated to high-impact municipal governance.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-200 transition">Google AI Hackathon Entry</span>
            <span>•</span>
            <span className="hover:text-slate-200 transition cursor-pointer" onClick={onEnterApp}>Enter Portal</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
