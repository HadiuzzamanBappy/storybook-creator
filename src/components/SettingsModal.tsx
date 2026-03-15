import React, { useEffect, useState } from 'react';
import { useSettingsStore, type AIProvider } from '../store/useSettingsStore';
import { Settings, Key, Zap, X, ShieldAlert, Check } from 'lucide-react';

const PROVIDERS: { id: AIProvider; name: string; icon: React.ReactNode; link: string; color: string }[] = [
  { id: 'gemini', name: 'Google Gemini', icon: <Zap className="w-5 h-5" />, link: 'https://aistudio.google.com/app/apikey', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
  { id: 'openai', name: 'OpenAI (ChatGPT)', icon: <Zap className="w-5 h-5" />, link: 'https://platform.openai.com/api-keys', color: 'text-green-500 bg-green-500/10 border-green-500/20' },
  { id: 'grok', name: 'Grok (xAI)', icon: <Zap className="w-5 h-5" />, link: 'https://console.x.ai/', color: 'text-white bg-white/10 border-white/20' },
  { id: 'openrouter', name: 'OpenRouter', icon: <Zap className="w-5 h-5" />, link: 'https://openrouter.ai/keys', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
  { id: 'zai', name: 'ZAI', icon: <Zap className="w-5 h-5" />, link: '#', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
];

export const SettingsModal = () => {
  const { provider, setProvider, apiKeys, setApiKey, isModalOpen, setIsModalOpen, getApiKey } = useSettingsStore();
  const [localKey, setLocalKey] = useState(apiKeys[provider] || '');
  const [showSavedMsg, setShowSavedMsg] = useState(false);

  // Auto-open if blocking
  const hasValidKey = !!getApiKey().trim();
  const isBlocking = !hasValidKey;

  // Auto-open if blocking
  useEffect(() => {
    // Only auto-open if it's strictly blocking and it's not already open
    if (isBlocking && !isModalOpen) {
      setIsModalOpen(true);
    }
  }, [isBlocking, isModalOpen, setIsModalOpen]);

  if (!isModalOpen && hasValidKey) return null;

  const currentProviderConfig = PROVIDERS.find(p => p.id === provider);

  const handleSave = () => {
    setApiKey(provider, localKey.trim());
    setShowSavedMsg(true);
    setTimeout(() => setShowSavedMsg(false), 2000);

    // If it has a key now, we can allow closing
    if (localKey.trim() !== '') {
      setTimeout(() => setIsModalOpen(false), 600);
    }
  };

  const handleClose = () => {
    // Prevent closing if we are in blocking mode
    if (isBlocking) return;
    setIsModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-slate-800 ${isBlocking ? 'text-amber-500' : 'text-blue-500'}`}>
              {isBlocking ? <ShieldAlert className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {isBlocking ? 'API Configuration Required' : 'AI Settings'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isBlocking ? 'Please configure an AI provider to start.' : 'Manage your API providers and keys.'}
              </p>
            </div>
          </div>
          {!isBlocking && (
            <button
              onClick={handleClose}
              aria-label="Close settings"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          {/* Provider Selection */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4 text-slate-500" />
              1. Select Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  title={p.name}
                  aria-label={p.name}
                  onClick={() => {
                    setProvider(p.id);
                    setLocalKey(apiKeys[p.id] || '');
                  }}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all ${provider === p.id
                      ? `${p.color} border border-current shadow-lg`
                      : 'bg-slate-950/50 border-white/5 text-slate-400 hover:bg-slate-800 hover:text-white hover:border-white/10'
                    }`}
                >
                  <div className="mb-2">{p.icon}</div>
                  <span className="text-sm font-bold">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Key Input */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Key className="w-4 h-4 text-slate-500" />
                2. Enter API Key
              </label>
              {currentProviderConfig?.link !== '#' && (
                <a
                  href={currentProviderConfig?.link}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2"
                >
                  Get a key here
                </a>
              )}
            </div>
            <div className="relative group">
              <input
                type="password"
                value={localKey}
                onChange={(e) => setLocalKey(e.target.value)}
                placeholder={`sk-... (Paste your ${currentProviderConfig?.name} key here)`}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono text-sm"
              />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your key is stored <strong>locally in your browser</strong> and is never sent to our servers. It is securely transmitted directly to the AI provider.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-400 w-full sm:w-auto text-center sm:text-left">
            {showSavedMsg && (
              <span className="text-green-500 flex items-center justify-center sm:justify-start gap-1">
                <Check className="w-4 h-4" /> Key securely saved locally
              </span>
            )}
          </div>
          <button
            onClick={handleSave}
            disabled={!localKey.trim()}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isBlocking ? 'Save & Start' : 'Save Configuration'}
          </button>
        </div>
      </div>
    </div>
  );
};
