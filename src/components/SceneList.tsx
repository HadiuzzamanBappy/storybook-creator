import { useStoryStore } from '../store/useStoryStore';
import { User, CloudRain, MapPin, ChevronRight, Activity } from 'lucide-react';

const SceneList = () => {
  const { scenes, isAnalyzing } = useStoryStore();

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
      {scenes.map((scene) => (
        <div key={scene.id} className="premium-card !p-0 overflow-hidden">
          <div className="bg-white/5 border-b border-white/5 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center font-bold text-blue-500">
                {scene.scene_number}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{scene.scene_title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-500 uppercase tracking-wider font-bold mt-0.5">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {scene.location}</span>
                  <span className="flex items-center gap-1"><CloudRain className="w-3 h-3" /> {scene.weather}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 font-bold uppercase">Emotion</p>
              <p className="text-sm font-semibold text-blue-400">{scene.emotion}</p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Main Action
                </h4>
                <p className="text-slate-300 leading-relaxed">{scene.main_action}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-2">
                  <User className="w-3 h-3" /> Characters Present
                </h4>
                <div className="flex flex-wrap gap-2">
                  {scene.characters_present?.map((char, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-slate-300">
                      {char}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-xl border border-white/5 p-4">
              <h4 className="text-xs font-bold uppercase text-slate-500 mb-4">Shot Breakdown</h4>
              <div className="space-y-3">
                {scene.recommended_shots?.map((shot, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-[10px] text-slate-500">
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-400 group-hover:text-white transition-colors">{shot.title}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-500 transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SceneList;
