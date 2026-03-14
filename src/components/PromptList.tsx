import React from 'react';
import { useStoryStore } from '../store/useStoryStore';
import { Copy, Check, ExternalLink, Image as ImageIcon } from 'lucide-react';

const PromptList = () => {
  const { scenes, isAnalyzing } = useStoryStore();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const allShots = scenes.flatMap(scene => 
    scene.recommended_shots?.map(shot => ({
      ...shot,
      sceneNumber: scene.scene_number,
      sceneTitle: scene.scene_title
    })) || []
  );

  if (isAnalyzing && allShots.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Master Prompt List</h2>
            <p className="text-slate-400">Ready-to-copy prompts for your favorite AI image generator.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="premium-card group animate-pulse">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4 w-full">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 shrink-0"></div>
                  <div className="space-y-2 w-full">
                    <div className="h-5 w-48 bg-slate-800 rounded"></div>
                    <div className="h-4 w-3/4 bg-slate-800 rounded"></div>
                  </div>
                </div>
                <div className="w-32 h-9 bg-slate-800 rounded-xl shrink-0"></div>
              </div>
              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-white/5">
                <div className="h-4 w-full bg-slate-800 rounded mb-2"></div>
                <div className="h-4 w-5/6 bg-slate-800 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Master Prompt List</h2>
          <p className="text-slate-400">Ready-to-copy prompts for your favorite AI image generator.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2 text-sm">
            <ExternalLink className="w-4 h-4" />
            Open Midjourney
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {allShots.map((shot) => (
          <div key={shot.id} className="premium-card group">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-6 h-6 text-slate-500" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-black text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded">
                      S{shot.sceneNumber}
                    </span>
                    <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">
                      {shot.title}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-500">{shot.description}</p>
                </div>
              </div>

              <button
                onClick={() => handleCopy(shot.prompt, shot.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  copiedId === shot.id 
                    ? 'bg-green-500/10 text-green-500 border border-green-500/20' 
                    : 'bg-blue-600 text-white hover:bg-blue-50'
                }`}
              >
                {copiedId === shot.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Prompt
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-white/5 relative group-hover:border-blue-500/20 transition-all">
              <p className="text-sm text-slate-300 leading-relaxed font-mono italic">
                {shot.prompt}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PromptList;
