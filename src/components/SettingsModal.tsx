import React, { useEffect, useState } from 'react';
import { useSettingsStore, type ProviderCapabilities } from '../store/useSettingsStore';
import { Settings, Key, Zap, X, ShieldAlert, Check, Type, Image as ImageIcon, Film, Loader2, CheckCircle2 } from 'lucide-react';

import { PROVIDER_DETAILS, detectProviderCapabilities, DEFAULT_CAPABILITIES } from '../config/aiProviders';

const CapabilityRow = ({ icon, label, capability }: { icon: React.ReactNode, label: string, capability: ProviderCapabilities['text'] }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 gap-2 border-b border-white/5 last:border-0">
    <div className="flex items-center gap-3 text-slate-300">
      <div className="text-slate-500">{icon}</div>
      <span className="text-sm font-medium">{label}</span>
      
      {capability.model && (
        <span className="font-mono text-[10px] text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20 tracking-wider">
          {capability.model}
        </span>
      )}
    </div>
    <div className="flex items-center gap-2">
      {capability.supported ? (
        <Check className="w-4 h-4 text-green-500 shrink-0" />
      ) : (
        <X className="w-4 h-4 text-red-500 shrink-0" />
      )}
      {capability.details && (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 ${
          capability.type === 'warning' ? 'bg-amber-500/10 text-amber-500' :
          capability.type === 'success' ? 'bg-green-500/10 text-green-500' :
          capability.type === 'error' ? 'bg-red-500/10 text-red-500' :
          'bg-slate-800 text-slate-300'
        }`}>
          {capability.type === 'warning' && '⚡ '}
          {capability.details}
        </span>
      )}
    </div>
  </div>
);



export const SettingsModal = () => {
  const { provider, setProvider, apiKeys, setApiKey, setProviderCapabilities, isModalOpen, setIsModalOpen, getApiKey } = useSettingsStore();
  const [localKey, setLocalKey] = useState(apiKeys[provider] || '');
  const [step, setStep] = useState<'input' | 'checking' | 'capabilities'>('input');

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

  const currentProviderConfig = PROVIDER_DETAILS[provider];

  const handleSave = async () => {
    if (!localKey.trim()) return;
    
    setStep('checking');
    const keyToSave = localKey.trim();
    
    const detectedCaps = await detectProviderCapabilities(provider, keyToSave);
    
    setApiKey(provider, keyToSave);
    setProviderCapabilities(provider, detectedCaps);
    setStep('capabilities');
  };

  const handleContinue = () => {
    if (localKey.trim() !== '') {
      setIsModalOpen(false);
      setTimeout(() => setStep('input'), 300); // Reset UI after modal closes
    }
  };

  const handleClose = () => {
    // Prevent closing if we are in blocking mode
    if (isBlocking) return;
    setIsModalOpen(false);
    setTimeout(() => setStep('input'), 300); // Reset UI after modal closes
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
        {step === 'input' && (
          <div className="p-6 space-y-8">
          {/* Provider Selection */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4 text-slate-500" />
              1. Select Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Object.values(PROVIDER_DETAILS).map((p) => (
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
        )}

        {step === 'checking' && (
          <div className="p-16 flex flex-col items-center justify-center space-y-6">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-white">Detecting API Capabilities</h3>
              <p className="text-sm text-slate-400">Verifying features for {currentProviderConfig?.name}...</p>
            </div>
          </div>
        )}

        {step === 'capabilities' && (
          <div className="p-6 space-y-6">
            <div className="flex flex-col items-center justify-center space-y-3 mb-6">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">API Setup Complete</h3>
              <p className="text-sm text-slate-400 text-center">Your key has been securely saved locally.</p>
            </div>

            <div className="bg-slate-900 border border-white/5 shadow-inner rounded-xl p-5 relative mt-4">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4 bg-slate-900 border border-white/5 absolute -top-3 left-4 px-3 py-1 rounded-full">
                Provider Capability Map
              </h4>
              <div className="space-y-4 md:space-y-5 mt-2">
                <CapabilityRow 
                  icon={<Type className="w-4 h-4" />} 
                  label="Text Generation" 
                  capability={useSettingsStore.getState().providerCapabilities[provider]?.text || DEFAULT_CAPABILITIES[provider].text} 
                />
                <CapabilityRow 
                  icon={<ImageIcon className="w-4 h-4" />} 
                  label="Image Generation" 
                  capability={useSettingsStore.getState().providerCapabilities[provider]?.image || DEFAULT_CAPABILITIES[provider].image} 
                />
                <CapabilityRow 
                  icon={<Film className="w-4 h-4" />} 
                  label="Video Generation" 
                  capability={useSettingsStore.getState().providerCapabilities[provider]?.video || DEFAULT_CAPABILITIES[provider].video} 
                />
              </div>
            </div>
            
            <button
              onClick={handleContinue}
              className="w-full mt-4 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors shadow-lg shadow-blue-500/20"
            >
              Go to Home Page
            </button>
          </div>
        )}

        {/* Footer */}
        {step === 'input' && (
          <div className="p-6 border-t border-white/5 bg-slate-900/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-400 w-full sm:w-auto text-center sm:text-left">
          </div>
          <button
            onClick={handleSave}
            disabled={!localKey.trim()}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isBlocking ? 'Save & Continue' : 'Check Capabilities & Save'}
          </button>
        </div>
        )}
      </div>
    </div>
  );
};
