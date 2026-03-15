import { useState } from 'react';
import { useStoryStore } from '../store/useStoryStore';
import { User, Shield, Briefcase, Info, Copy, Check } from 'lucide-react';

const CharacterSheet = () => {
  const { characters, isAnalyzing } = useStoryStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isAnalyzing && characters.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="premium-card space-y-4 animate-pulse">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-800"></div>
                <div className="space-y-2">
                  <div className="h-5 w-32 bg-slate-800 rounded"></div>
                  <div className="h-3 w-24 bg-slate-800 rounded"></div>
                </div>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <div className="h-4 w-full bg-slate-800 rounded"></div>
              <div className="h-4 w-5/6 bg-slate-800 rounded"></div>
              <div className="h-4 w-4/6 bg-slate-800 rounded"></div>
            </div>
            <div className="flex gap-2 pt-2">
              <div className="h-5 w-16 bg-slate-800 rounded"></div>
              <div className="h-5 w-20 bg-slate-800 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {characters.map((char, index) => (
        <div key={char.id ? `${char.id}-${index}` : index} className="premium-card space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <User className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{char.name}</h3>
                <p className="text-sm text-slate-400">{char.age || 'Unknown age'} • {char.gender || 'Unknown gender'}</p>
              </div>
            </div>
            {char.prompt && (
              <button
                onClick={() => handleCopy(char.prompt!, char.id)}
                className={`p-2 rounded-xl transition-colors shrink-0 ${
                  copiedId === char.id 
                    ? 'bg-green-500/10 text-green-500' 
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
                title="Copy Character Generation Prompt"
              >
                {copiedId === char.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-2 items-start">
              <Shield className="w-4 h-4 text-slate-500 mt-1 shrink-0" />
              <p className="text-sm text-slate-300"><span className="text-slate-500 font-medium">Appearance:</span> {char.appearance}</p>
            </div>
            <div className="flex gap-2 items-start">
              <Briefcase className="w-4 h-4 text-slate-500 mt-1 shrink-0" />
              <p className="text-sm text-slate-300"><span className="text-slate-500 font-medium">Clothing:</span> {char.clothing}</p>
            </div>
            <div className="flex gap-2 items-start">
              <Info className="w-4 h-4 text-slate-500 mt-1 shrink-0" />
              <p className="text-sm text-slate-300"><span className="text-slate-500 font-medium">Role:</span> {char.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {char.traits?.map((trait, i) => (
              <span key={i} className="px-2 py-1 rounded bg-slate-800 text-[10px] uppercase font-bold text-slate-400 border border-white/5">
                {trait}
              </span>
            ))}
          </div>

          <button 
            className="w-full text-center text-xs text-blue-500 font-medium hover:text-blue-400 transition-colors pt-2 border-t border-white/5"
            onClick={() => {/* Edit Logic */}}
          >
            Edit Character Details
          </button>
        </div>
      ))}
    </div>
  );
};

export default CharacterSheet;
