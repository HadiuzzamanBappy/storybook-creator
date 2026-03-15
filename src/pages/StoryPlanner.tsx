import { useState } from 'react';
import { useStoryStore } from '../store/useStoryStore';
import CharacterSheet from '../components/CharacterSheet';
import LocationList from '../components/LocationList';
import SceneList from '../components/SceneList';
import { Users, MapPin, Film, Loader2, Home, Download, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { exportToMarkdown } from '../services/exportService';
import { useSettingsStore } from '../store/useSettingsStore';

const StoryPlanner = () => {
  const [activeTab, setActiveTab] = useState('characters');
  const { isAnalyzing, characters, locations, scenes, weathers } = useStoryStore();
  const { setIsModalOpen } = useSettingsStore();
  const navigate = useNavigate();

  const handleExport = () => {
    const data = { characters, locations, weather: weathers, scenes };
    exportToMarkdown(data);
  };

  const tabs = [
    { id: 'characters', label: 'Characters', icon: Users, count: characters.length },
    { id: 'locations', label: 'Locations', icon: MapPin, count: locations.length },
    { id: 'scenes', label: 'Scenes', icon: Film, count: scenes.length },
  ];

  // The UI now streams immediately so we remove the blocking loading screen

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-white/10 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-col xl:flex-row items-center justify-between gap-4">
          <div className="flex items-center justify-between w-full xl:w-auto">
            <div className="flex items-center gap-3 md:gap-6">
              <button
                onClick={() => navigate('/')}
                className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-all group shrink-0"
                title="Home"
              >
                <Home className="w-4 h-4 md:w-5 md:h-5 text-slate-400 group-hover:text-white" />
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-all group shrink-0"
                title="AI Settings"
              >
                <Settings className="w-4 h-4 md:w-5 md:h-5 text-slate-400 group-hover:text-white group-hover:rotate-45 transition-all duration-500" />
              </button>
              <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
              <h1 className="text-base sm:text-lg md:text-xl font-black tracking-tighter uppercase italic flex items-center gap-2 md:gap-3">
              <span>STORYBOOK <span className="text-blue-500">PLANNER</span></span>
              {isAnalyzing && (
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20">
                  <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />
                  <span className="text-[10px] text-blue-400 font-bold tracking-widest normal-case">ANALYZING</span>
                </div>
              )}
            </h1>
            </div>
          </div>

          <nav className="flex gap-1 bg-slate-800/50 p-1.5 rounded-2xl border border-white/5 shadow-2xl w-full xl:w-auto overflow-x-auto no-scrollbar whitespace-nowrap">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center flex-1 xl:flex-none gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={`text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-black ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-700 text-slate-400'
                    }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button
            onClick={handleExport}
            className="btn-primary flex items-center justify-center gap-2 group w-full xl:w-auto py-3 xl:py-2.5"
          >
            <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            Export Package
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-4 md:p-8 overflow-y-auto">
        <div className="animate-in fade-in duration-700">
          {activeTab === 'characters' && <CharacterSheet />}
          {activeTab === 'locations' && <LocationList />}
          {activeTab === 'scenes' && <SceneList />}
        </div>
      </main>
    </div>
  );
};

export default StoryPlanner;
