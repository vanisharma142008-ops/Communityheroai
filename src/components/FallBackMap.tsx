import React, { useState } from 'react';
import { CivicIssue, LatLng } from '../types';
import { MapPin, ZoomIn, ZoomOut, Compass, Info, AlertTriangle } from 'lucide-react';

interface FallBackMapProps {
  issues: CivicIssue[];
  selectedIssue: CivicIssue | null;
  onSelectIssue: (issue: CivicIssue) => void;
  onMapClick: (coords: LatLng, address: string) => void;
  reportLocation: LatLng | null;
}

// Convert SF coordinates (lat: 37.74 to 37.79, lng: -122.45 to -122.40) to percentage X/Y
function getCoordsPercentage(lat: number, lng: number) {
  const minLat = 37.7400;
  const maxLat = 37.7950;
  const minLng = -122.4550;
  const maxLng = -122.3950;

  const y = 100 - ((lat - minLat) / (maxLat - minLat)) * 100;
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;

  return {
    x: Math.max(5, Math.min(95, x)),
    y: Math.max(5, Math.min(95, y))
  };
}

export default function FallBackMap({
  issues,
  selectedIssue,
  onSelectIssue,
  onMapClick,
  reportLocation
}: FallBackMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Map elements (streets and landmarks)
  const streets = [
    { name: 'Market Street', x1: '0%', y1: '80%', x2: '100%', y2: '20%', color: 'border-slate-300' },
    { name: 'Valencia Street', x1: '45%', y1: '0%', x2: '45%', y2: '100%', color: 'border-slate-300' },
    { name: 'Mission Street', x1: '55%', y1: '0%', x2: '55%', y2: '100%', color: 'border-slate-300' },
    { name: 'Geary Boulevard', x1: '0%', y1: '35%', x2: '100%', y2: '35%', color: 'border-slate-300' },
    { name: 'Haight Street', x1: '0%', y1: '55%', x2: '70%', y2: '55%', color: 'border-slate-300' },
    { name: 'Oak Street', x1: '0%', y1: '48%', x2: '70%', y2: '48%', color: 'border-slate-300' }
  ];

  const landmarks = [
    { name: 'Golden Gate Park', x: '10%', y: '50%', w: '25%', h: '25%', bg: 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' },
    { name: 'Mission Dolores Park', x: '42%', y: '65%', w: '8%', h: '8%', bg: 'bg-green-950/20 border-green-900/40 text-green-400' },
    { name: 'Financial District', x: '80%', y: '25%', w: '15%', h: '15%', bg: 'bg-slate-900/40 border-slate-800 text-slate-400' },
    { name: 'The Bay Water', x: '0%', y: '0%', w: '100%', h: '10%', bg: 'bg-blue-950/20 border-blue-900/40 text-blue-400' }
  ];

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMapClickInternal = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Convert back to approximate SF coordinates for mock integration
    const minLat = 37.7400;
    const maxLat = 37.7950;
    const minLng = -122.4550;
    const maxLng = -122.3950;

    const lat = minLat + ((100 - y) / 100) * (maxLat - minLat);
    const lng = minLng + (x / 100) * (maxLng - minLng);

    // Dynamic address generator
    let streetName = 'Local Highway';
    if (x < 35) streetName = 'Geary Boulevard';
    else if (x > 70) streetName = 'Market Street';
    else if (y > 60) streetName = 'Valencia Street';
    else if (y < 40) streetName = 'Oak Street';
    else streetName = 'Mission Street';

    const mockNum = Math.floor(Math.random() * 800) + 100;
    onMapClick({ lat, lng }, `${mockNum} ${streetName}, San Francisco, CA`);
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'Critical': return 'text-red-400 bg-red-950/50 ring-red-500/40 border-red-900/40';
      case 'High': return 'text-amber-400 bg-amber-950/50 ring-amber-500/40 border-amber-900/40';
      case 'Medium': return 'text-yellow-400 bg-yellow-950/50 ring-yellow-500/40 border-yellow-900/40';
      default: return 'text-emerald-400 bg-emerald-950/50 ring-emerald-500/40 border-emerald-900/40';
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden select-none">
      {/* Top Banner indicating Fallback Map */}
      <div className="absolute top-3 left-3 z-10 bg-slate-900/90 text-white text-[11px] font-mono py-1 px-3 rounded-full flex items-center gap-1.5 shadow-md border border-slate-800">
        <Compass className="w-3 h-3 text-blue-400 animate-spin" style={{ animationDuration: '6s' }} />
        <span>AUTONOMOUS CIVIC MAP (VECTORS)</span>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
        <button 
          onClick={() => setZoom(prev => Math.min(2, prev + 0.2))}
          className="p-2.5 bg-slate-900 rounded-lg shadow-md border border-slate-800 hover:bg-slate-800 transition text-slate-400 hover:text-slate-100"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button 
          onClick={() => setZoom(prev => Math.max(0.6, prev - 0.2))}
          className="p-2.5 bg-slate-900 rounded-lg shadow-md border border-slate-800 hover:bg-slate-800 transition text-slate-400 hover:text-slate-100"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
      </div>

      {/* Map Canvas with zoom and pan */}
      <div 
        className="w-full h-full relative overflow-hidden cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div 
          onClick={handleMapClickInternal}
          className="w-full h-full absolute transition-transform duration-100 origin-center"
          style={{
            transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
            backgroundImage: 'radial-gradient(#1e293b 1.5px, transparent 1.5px)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* Landmarks / Parks */}
          {landmarks.map((l, i) => (
            <div 
              key={i} 
              className={`absolute rounded-xl border flex items-center justify-center p-2 text-[10px] font-medium ${l.bg}`}
              style={{ left: l.x, top: l.y, width: l.w, height: l.h }}
            >
              {l.name}
            </div>
          ))}

          {/* Streets Grid */}
          {streets.map((s, i) => (
            <div 
              key={i} 
              className="absolute flex items-center border-t-2 border-dashed border-slate-800 justify-center"
              style={{ 
                left: s.x1, 
                top: s.y1, 
                width: s.x2 === '100%' ? '100%' : '2px', 
                height: s.y2 === '100%' ? '100%' : '2px',
                transform: s.name === 'Market Street' ? 'rotate(-15deg)' : 'none',
                transformOrigin: 'left top'
              }}
            >
              <span className="bg-slate-950 px-1 text-[9px] text-slate-500 font-mono rounded border border-slate-900/40 select-none absolute -translate-y-2">
                {s.name}
              </span>
            </div>
          ))}

          {/* Issue Pin Markers */}
          {issues.map((issue) => {
            const { x, y } = getCoordsPercentage(issue.location.lat, issue.location.lng);
            const isSelected = selectedIssue?.id === issue.id;
            const isCritical = issue.severity === 'Critical';

            return (
              <div 
                key={issue.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectIssue(issue);
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 transition-transform duration-200 hover:scale-110"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {/* Ping animation for critical issues */}
                {isCritical && (
                  <span className="absolute inline-flex h-8 w-8 rounded-full bg-red-500 opacity-60 animate-ping -left-2.5 -top-2.5" />
                )}
                
                <div className={`p-1.5 rounded-full border shadow-md flex items-center justify-center ring-2 ring-offset-1 ring-offset-slate-950 transition ${
                  isSelected ? 'scale-125 ring-blue-500 bg-blue-600 text-white' : getSeverityColor(issue.severity)
                }`}>
                  <MapPin className="w-4 h-4 fill-current" />
                </div>

                {/* Micro Label */}
                <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-950/95 text-slate-100 border border-slate-800 text-[9px] font-mono px-1.5 py-0.5 rounded shadow max-w-[120px] overflow-hidden text-ellipsis pointer-events-none">
                  {issue.category}
                </div>
              </div>
            );
          })}

          {/* New Report Placement Indicator */}
          {reportLocation && (() => {
            const { x, y } = getCoordsPercentage(reportLocation.lat, reportLocation.lng);
            return (
              <div 
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className="absolute inline-flex h-12 w-12 rounded-full bg-blue-500/30 opacity-75 animate-ping -left-4 -top-4" />
                <div className="p-2 bg-blue-600 text-white rounded-full shadow-lg ring-4 ring-slate-950">
                  <MapPin className="w-5 h-5 fill-blue-200" />
                </div>
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-mono px-2 py-0.5 rounded shadow whitespace-nowrap">
                  REPORT POINT HERE
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Interactive Helper Hint */}
      <div className="absolute bottom-3 left-3 z-10 max-w-xs bg-slate-900/95 backdrop-blur-md p-3 rounded-2xl border border-slate-800 shadow-lg flex items-start gap-2 text-[11px] text-slate-400">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-100">Map Help:</span> Drag map to pan, click anywhere on map streets to set report coordinates. Click pins to see details.
        </div>
      </div>
    </div>
  );
}
