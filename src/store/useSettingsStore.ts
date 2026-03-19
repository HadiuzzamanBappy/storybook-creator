import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AIProvider = 'gemini' | 'openai' | 'grok' | 'openrouter' | 'zai';

export interface ProviderCapability {
  supported: boolean;
  model?: string;
  details?: string;
  type?: 'success' | 'warning' | 'error';
}

export interface ProviderCapabilities {
  text: ProviderCapability;
  image: ProviderCapability;
  video: ProviderCapability;
}

interface SettingsState {
  provider: AIProvider;
  apiKeys: Record<string, string>;
  providerCapabilities: Record<string, ProviderCapabilities>;
  isModalOpen: boolean;
  
  setProvider: (provider: AIProvider) => void;
  setApiKey: (provider: string, key: string) => void;
  setProviderCapabilities: (provider: string, caps: ProviderCapabilities) => void;
  setIsModalOpen: (isOpen: boolean) => void;
  getApiKey: () => string;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      provider: 'gemini',
      apiKeys: {},
      providerCapabilities: {},
      isModalOpen: false,

      setProvider: (provider) => set({ provider }),
      
      setApiKey: (provider, key) => set((state) => ({
        apiKeys: {
          ...state.apiKeys,
          [provider]: key
        }
      })),

      setProviderCapabilities: (provider, caps) => set((state) => ({
        providerCapabilities: {
          ...state.providerCapabilities,
          [provider]: caps
        }
      })),

      setIsModalOpen: (isOpen) => set({ isModalOpen: isOpen }),

      getApiKey: () => {
        const state = get();
        return state.apiKeys[state.provider] || '';
      }
    }),
    {
      name: 'storybook-creator-settings',
    }
  )
);
