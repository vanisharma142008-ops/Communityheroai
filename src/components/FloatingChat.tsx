import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, User, HelpCircle, AlertTriangle } from 'lucide-react';
import { chatWithAssistant } from '../services/api';
import { CivicIssue } from '../types';

interface FloatingChatProps {
  issues: CivicIssue[];
}

export default function FloatingChat({ issues }: FloatingChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content: "Hello! I am the **Community Hero AI Assistant**. I can help you find reported hazards near you, understand city priorities, or guide you through creating an autonomous civic report. How can I assist you today?"
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = [
    { text: 'What issues exist near me?', prompt: 'What issues exist near me?' },
    { text: 'Why is my complaint delayed?', prompt: 'Why is my complaint delayed and how does priority calculation work?' },
    { text: 'Summarize today\'s reports', prompt: 'Summarize today\'s reports for the city.' }
  ];

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || message;
    if (!text.trim()) return;

    const userMsg = text;
    if (!textToSend) setMessage('');

    // Append user message to state
    const updatedHistory = [...history, { role: 'user' as const, content: userMsg }];
    setHistory(updatedHistory);
    setLoading(true);

    try {
      const response = await chatWithAssistant(userMsg, updatedHistory.slice(0, -1), issues);
      setHistory(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      console.error(err);
      setHistory(prev => [
        ...prev,
        { role: 'assistant', content: 'Apologies, I encountered a communication problem with the server. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Convert custom bold markers and bullets into React elements for custom rendering
  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIndex) => {
      // Bullets
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const cleanContent = line.trim().substring(2);
        return (
          <li key={lineIndex} className="ml-4 list-disc text-xs text-slate-300 mt-1 leading-relaxed">
            {parseBoldText(cleanContent)}
          </li>
        );
      }
      return (
        <p key={lineIndex} className="text-xs text-slate-300 mt-1 leading-relaxed">
          {parseBoldText(line)}
        </p>
      );
    });
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-extrabold text-slate-100">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Draggable/Floating Chat Box */}
      {isOpen ? (
        <div className="w-[360px] sm:w-[380px] h-[500px] bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden mb-4 animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Chat Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-blue-900 to-indigo-950 text-white flex items-center justify-between border-b border-slate-850 shadow-md">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/10 rounded-lg">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div>
                <h4 className="font-bold text-xs">Community Hero Assistant</h4>
                <p className="text-[10px] text-slate-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Powered by Gemini 2.5</span>
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/90">
            {history.map((h, i) => (
              <div 
                key={i} 
                className={`flex gap-2 max-w-[85%] ${h.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs shadow-sm ${
                  h.role === 'user' ? 'bg-blue-950/80 border border-blue-900/30 text-blue-400' : 'bg-gradient-to-tr from-blue-500 to-indigo-500 text-white'
                }`}>
                  {h.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-amber-200" />}
                </div>

                <div className={`p-3 rounded-2xl border ${
                  h.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none border-blue-700 text-xs shadow-sm' 
                    : 'bg-slate-900 text-slate-200 rounded-tl-none border-slate-800 shadow-sm'
                }`}>
                  {h.role === 'user' ? (
                    <p className="text-xs leading-relaxed">{h.content}</p>
                  ) : (
                    <div className="space-y-1">
                      {renderMessageContent(h.content)}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 max-w-[85%] mr-auto">
                <div className="w-7 h-7 rounded-full shrink-0 bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-200" />
                </div>
                <div className="p-3 bg-slate-900 text-slate-300 rounded-2xl rounded-tl-none border border-slate-800 shadow-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick suggestions block */}
          {history.length === 1 && (
            <div className="px-4 py-2.5 border-t border-slate-850 bg-slate-900 flex flex-col gap-1.5">
              <span className="text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-slate-400" /> Suggested Inquiries:
              </span>
              <div className="flex flex-col gap-1">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(q.prompt)}
                    className="text-left w-full text-xs text-blue-400 bg-blue-950/40 hover:bg-blue-900/20 px-3 py-1.5 rounded-lg border border-blue-900/30 transition truncate font-medium"
                  >
                    {q.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Footer Input */}
          <div className="p-3 bg-slate-900 border-t border-slate-850 flex items-center gap-2">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type message to Civic Assistant..."
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-500 text-slate-200"
            />
            <button 
              onClick={() => handleSend()}
              disabled={loading || !message.trim()}
              className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl shadow-md shadow-blue-900/20 transition shrink-0"
            >
              <Send className="w-3.5 h-3.5 fill-current" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Launcher Bubble */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-2xl transition-transform duration-200 hover:scale-105 flex items-center justify-center relative ring-4 ring-slate-950"
      >
        <MessageSquare className="w-6 h-6 fill-current" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 text-[9px] text-slate-950 font-bold items-center justify-center">AI</span>
        </span>
      </button>
    </div>
  );
}
