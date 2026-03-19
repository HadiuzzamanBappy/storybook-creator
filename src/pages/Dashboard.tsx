import React, { useState, useEffect } from 'react';
import { Upload, FileText, Sparkles, ArrowRight, Type, Settings } from 'lucide-react';
import { useStoryStore } from '../store/useStoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useNavigate } from 'react-router-dom';
import { processDocument } from '../services/documentProcessor';
import { analyzeStory } from '../services/narrativeAgent';

const Dashboard = () => {
  const [inputMode, setInputMode] = useState<'upload' | 'text'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const { setStoryText, setStoryData, setIsAnalyzing, storyLength, setStoryLength, characters } = useStoryStore();
  const { setIsModalOpen } = useSettingsStore();
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  // Auto-redirect to the saved storyboard on startup exactly once per session
  useEffect(() => {
    if (characters.length > 0 && !sessionStorage.getItem('startup_redirect')) {
      sessionStorage.setItem('startup_redirect', 'true');
      navigate('/planner');
    }
  }, [characters.length, navigate]);

  // Auto-redirect to the saved storyboard on startup exactly once per session
  useEffect(() => {
    if (characters.length > 0 && !sessionStorage.getItem('startup_redirect')) {
      sessionStorage.setItem('startup_redirect', 'true');
      navigate('/planner');
    }
  }, [characters.length, navigate]);

  const handleUpload = async () => {
    if (inputMode === 'upload' && !file) return;
    if (inputMode === 'text' && !textInput.trim()) return;

    // Backup existing data in case of API failure so LocalStorage isn't permanently wiped
    const store = useStoryStore.getState();
    const backupData = {
      characters: store.characters,
      locations: store.locations,
      weather: store.weathers, // Use .weather to match AIAnalysisResult Partial
      scenes: store.scenes,
    };
    const backupText = store.storyText;

    // Navigate immediately to show skeletons while processing
    setIsAnalyzing(true);
    setStoryData({}); // clear any previous data
    navigate('/planner');

    try {
      // 1. Process document locally or use text input
      let text = '';
      if (inputMode === 'upload') {
        text = await processDocument(file!);
      } else {
        text = textInput;
      }
      setStoryText(text);

      const analysis = await analyzeStory(text, storyLength, (partial) => {
        setStoryData(partial);
      });
      setStoryData(analysis);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to process document';
      console.error('Error during processing/analysis:', error);
      alert(message || 'Failed to process document. Please try again.');

      // Restore the backup so the user doesn't lose their previous story because of an API failure
      setStoryData(backupData);
      setStoryText(backupText);
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 sm:p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900 relative">

      {/* Settings Button Top Right */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="absolute top-6 right-6 p-3 bg-slate-800/50 hover:bg-slate-800 border border-white/5 rounded-2xl text-slate-400 hover:text-white transition-all shadow-xl backdrop-blur-md group"
        title="AI Settings"
      >
        <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform duration-500" />
      </button>

      <div className="max-w-3xl w-full text-center space-y-6 sm:space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium text-sm">
            <Sparkles className="w-4 h-4" />
            AI-Powered Story Planning
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
            Storybook <span className="text-blue-500">Scene</span> Planner
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Convert your narrative stories into structured scene prompts for AI image generation in seconds.
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 mb-4 w-full">
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 w-full px-4 sm:px-0">
            <button
              onClick={() => setInputMode('upload')}
              className={`w-full sm:w-auto px-6 py-3 sm:py-2 rounded-lg font-medium transition-colors flex items-center justify-center ${inputMode === 'upload' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}`}
            >
              <Upload className="w-5 h-5 sm:w-4 sm:h-4 mr-2" />
              Upload File
            </button>
            <button
              onClick={() => setInputMode('text')}
              className={`w-full sm:w-auto px-6 py-3 sm:py-2 rounded-lg font-medium transition-colors flex items-center justify-center ${inputMode === 'text' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'}`}
            >
              <Type className="w-5 h-5 sm:w-4 sm:h-4 mr-2" />
              Paste Text
            </button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-slate-400 font-medium">Select Target Scene Count</p>
            <div className="flex bg-slate-800 p-1 rounded-lg">
              {(['short', 'medium', 'film'] as const).map((length) => (
                <button
                  key={length}
                  onClick={() => setStoryLength(length)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors capitalize ${storyLength === length
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                >
                  {length === 'short' ? 'Short' : length === 'medium' ? 'Medium' : 'Film'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {inputMode === 'upload' ? (
          <div className="premium-card max-w-xl mx-auto border-2 border-dashed border-slate-700 hover:border-blue-500/50 transition-colors cursor-pointer group">
            <input
              type="file"
              id="file-upload"
              className="hidden"
              onChange={handleFileChange}
              accept=".docx,.pdf,.txt"
            />
            <label htmlFor="file-upload" className="flex flex-col items-center gap-4 cursor-pointer py-10">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <Upload className="w-8 h-8 text-blue-500" />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-semibold text-white">
                  {file ? file.name : 'Upload your story document'}
                </p>
                <p className="text-sm text-slate-400">Supports .docx, .pdf, .txt</p>
              </div>
            </label>
          </div>
        ) : (
          <div className="premium-card max-w-xl mx-auto p-1 border-2 border-slate-700 focus-within:border-blue-500/50 transition-colors group">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste your story text here..."
              className="w-full h-48 bg-transparent text-white placeholder-slate-500 p-4 resize-none outline-none focus:ring-0"
            />
          </div>
        )}

        {characters.length > 0 && !(file || textInput.trim()) && (
          <div className="px-4 w-full animate-in fade-in slide-in-from-bottom-4">
            <button
              onClick={() => navigate('/planner')}
              className="w-full sm:w-auto px-8 py-4 text-lg flex items-center justify-center gap-2 mx-auto rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors border border-white/10 shadow-lg group"
            >
              Resume Saved Storyboard
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {(file || textInput.trim()) && (
          <div className="px-4 w-full">
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="btn-primary w-full sm:w-auto px-8 py-4 text-lg flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
            >
              {isUploading ? 'Processing...' : 'Generate Story Plan'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          {[
            { icon: FileText, title: 'Upload Story', desc: 'Import your narrative document' },
            { icon: Sparkles, title: 'AI Analysis', desc: 'Extract characters and scenes' },
            { icon: ArrowRight, title: 'Copy Prompts', desc: 'Ready for image generation' },
          ].map((item, i) => (
            <div key={i} className="text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-5 h-5 text-slate-400" />
              </div>
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="text-sm text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
