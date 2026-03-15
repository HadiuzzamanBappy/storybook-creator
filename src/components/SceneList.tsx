import { useState } from 'react';
import { useStoryStore } from '../store/useStoryStore';
import { User, CloudRain, MapPin, Activity, Copy, Check, ChevronDown } from 'lucide-react';

const SceneList = () => {
  const { scenes, isAnalyzing } = useStoryStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedShots, setExpandedShots] = useState<Record<string, boolean>>({});

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpanded = (id: string) => {
    setExpandedShots(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isAnalyzing && scenes.length === 0) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="premium-card !p-0 overflow-hidden animate-pulse">
            <div className="bg-white/5 border-b border-white/5 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800"></div>
                <div className="space-y-2">
                  <div className="h-5 w-48 bg-slate-800 rounded"></div>
                  <div className="h-3 w-32 bg-slate-800 rounded"></div>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div className="h-3 w-16 bg-slate-800 rounded ml-auto"></div>
                <div className="h-4 w-24 bg-slate-800 rounded"></div>
              </div>
            </div>
            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-slate-800 rounded"></div>
                  <div className="h-4 w-full bg-slate-800 rounded"></div>
                  <div className="h-4 w-3/4 bg-slate-800 rounded"></div>
                </div>
              </div>
              <div className="bg-slate-900/50 rounded-xl border border-white/5 p-4">
                <div className="h-3 w-32 bg-slate-800 rounded mb-4"></div>
                <div className="space-y-3">
                  <div className="h-6 w-full bg-slate-800 rounded"></div>
                  <div className="h-6 w-full bg-slate-800 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {scenes.map((scene, index) => (
        <div key={scene.id || `scene-stream-${index}`} className="bg-slate-900/40 rounded-2xl border border-white/5 overflow-hidden">
          {/* Header Section */}
          <div className="bg-slate-900/60 px-4 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row items-start justify-between border-b border-white/5 gap-4 sm:gap-0">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-10 h-10 mt-1 rounded-xl bg-slate-800/80 flex items-center justify-center font-bold text-blue-400 shrink-0">
                {scene.scene_number}
              </div>
              <div className="space-y-1">
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-wide">{scene.scene_title}</h3>
                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-[10px] sm:text-[11px] text-slate-500 font-bold tracking-widest uppercase">
                  <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {scene.location}</span>
                  <span className="flex items-center gap-1.5"><CloudRain className="w-3.5 h-3.5" /> {scene.weather}</span>
                </div>
              </div>
            </div>
            <div className="text-left sm:text-right flex flex-col items-start sm:items-end w-full sm:w-auto border-t border-white/5 sm:border-0 pt-3 sm:pt-0 shrink-0">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Emotion</p>
              <p className="text-sm font-semibold text-blue-400">{scene.emotion}</p>
            </div>
          </div>

          {/* Body Section */}
          <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Left Column: Action & Characters */}
            <div className="space-y-6">
              <div>
                <h4 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">
                  <Activity className="w-3.5 h-3.5" /> Main Action
                </h4>
                <p className="text-slate-300 leading-relaxed text-sm">
                  {scene.main_action}
                </p>
              </div>

              <div>
                <h4 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">
                  <User className="w-3.5 h-3.5" /> Characters Present
                </h4>
                <p className="text-slate-400 text-sm">
                  {scene.characters_present?.join(', ') || 'None'}
                </p>
              </div>
            </div>

            {/* Right Column: Shot Breakdown */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">Shot Breakdown</h4>
              <div className="bg-slate-930 rounded-xl border border-white/5 space-y-4 p-3 sm:p-4 shadow-inner">
                {scene.recommended_shots?.map((shot, i) => {
                  const shotKey = shot.id ? `${shot.id}-${i}` : `scene-${index}-shot-${i}`;
                  const isExpanded = expandedShots[shotKey] || false;
                  
                  return (
                    <div key={shotKey} className="bg-slate-950 p-2 sm:p-3 rounded-lg border border-white/5 transition-colors hover:border-white/10">
                      <div 
                        className="flex items-center justify-between cursor-pointer group"
                        onClick={() => toggleExpanded(shotKey)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-[11px] text-slate-500 shrink-0 font-medium group-hover:bg-slate-700 transition-colors">
                            {i + 1}
                          </div>
                          <p className="text-sm font-bold text-slate-300 group-hover:text-white transition-colors">{shot.title}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(shot.prompt, shot.id);
                            }}
                            className={`p-1.5 rounded-lg transition-colors ${
                              copiedId === shot.id 
                                ? 'bg-green-500/10 text-green-500' 
                                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                            }`}
                            title="Copy Prompt"
                          >
                            {copiedId === shot.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <div className="p-1 text-slate-500 group-hover:text-slate-300 transition-colors">
                            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                          </div>
                        </div>
                      </div>
                      
                      <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'}`}>
                        <div className="overflow-hidden">
                          <p className="text-[12px] sm:text-[13px] text-slate-500 leading-relaxed font-mono italic pl-[36px] pr-2 pb-1">
                            {shot.prompt}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SceneList;
