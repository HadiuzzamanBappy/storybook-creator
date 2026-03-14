import React, { useState } from 'react';
import { Upload, FileText, Sparkles, ArrowRight } from 'lucide-react';
import { useStoryStore } from '../store/useStoryStore';
import { useNavigate } from 'react-router-dom';
import { processDocument } from '../services/documentProcessor';
import { analyzeStory } from '../services/narrativeAgent';

const Dashboard = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { setStoryText, setStoryData, setIsAnalyzing } = useStoryStore();
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    // Navigate immediately to show skeletons while processing
    setIsAnalyzing(true);
    setStoryData({}); // clear any previous data
    navigate('/planner');

    try {
      // 1. Process document locally
      const text = await processDocument(file);
      setStoryText(text);
      
      const analysis = await analyzeStory(text, (partial) => {
        setStoryData(partial);
      });
      setStoryData(analysis);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to process document';
      console.error('Error during processing/analysis:', error);
      alert(message || 'Failed to process document. Please try again.');
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900">
      <div className="max-w-3xl w-full text-center space-y-8">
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

        {file && (
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="btn-primary px-8 py-4 text-lg flex items-center gap-2 mx-auto disabled:opacity-50"
          >
            {isUploading ? 'Processing...' : 'Generate Story Plan'}
            <ArrowRight className="w-5 h-5" />
          </button>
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
