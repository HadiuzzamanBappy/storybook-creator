import { useState } from 'react';
import { useStoryStore } from '../store/useStoryStore';
import CharacterSheet from '../components/CharacterSheet';
import LocationList from '../components/LocationList';
import SceneList from '../components/SceneList';
import PromptList from '../components/PromptList';
import { Users, MapPin, Film, Copy, Loader2, Home, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { exportToMarkdown } from '../services/exportService';

const StoryPlanner = () => {
  const [activeTab, setActiveTab] = useState('scenes');
  const { isAnalyzing, characters, locations, scenes, weathers } = useStoryStore();
  const navigate = useNavigate();

  const handleExport = () => {
    const data = { characters, locations, weather: weathers, scenes };
    exportToMarkdown(data);
  };

  const tabs = [
    { id: 'characters', label: 'Characters', icon: Users, count: characters.length },
    { id: 'locations', label: 'Locations', icon: MapPin, count: locations.length },
    { id: 'scenes', label: 'Scenes', icon: Film, count: scenes.length },
    { id: 'prompts', label: 'Image Prompts', icon: Copy, count: scenes.reduce((acc, s) => acc + (s.recommended_shots?.length || 0), 0) },
  ];

  // The UI now streams immediately so we remove the blocking loading screen

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/')} 
              className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-all group"
              title="Home"
            >
              <Home className="w-5 h-5 text-slate-400 group-hover:text-white" />
            </button>
            <div className="h-6 w-px bg-white/10"></div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic flex items-center gap-3">
              <span>STORYBOOK <span className="text-blue-500">PLANNER</span></span>
              {isAnalyzing && (
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20">
                  <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
                  <span className="text-[10px] text-blue-400 font-bold tracking-widest normal-case">ANALYZING</span>
                </div>
              )}
            </h1>
          </div>
          
          <nav className="flex gap-1 bg-slate-800/50 p-1.5 rounded-2xl border border-white/5 shadow-2xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]' 
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {tab.count > 0 && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-slate-700 text-slate-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button 
            onClick={handleExport}
            className="btn-primary flex items-center gap-2 group"
          >
            <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            Export Package
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-8 overflow-y-auto">
        <div className="animate-in fade-in duration-700">
          {activeTab === 'characters' && <CharacterSheet />}
          {activeTab === 'locations' && <LocationList />}
          {activeTab === 'scenes' && <SceneList />}
          {activeTab === 'prompts' && <PromptList />}
        </div>
      </main>
    </div>
  );
};

export default StoryPlanner;
