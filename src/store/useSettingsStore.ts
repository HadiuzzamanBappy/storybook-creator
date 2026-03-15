import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AIProvider = 'gemini' | 'openai' | 'grok' | 'openrouter' | 'zai';

interface SettingsState {
  provider: AIProvider;
  apiKeys: Record<string, string>;
  isModalOpen: boolean;
  
  setProvider: (provider: AIProvider) => void;
  setApiKey: (provider: string, key: string) => void;
  setIsModalOpen: (isOpen: boolean) => void;
  getApiKey: () => string;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      provider: 'gemini',
      apiKeys: {},
      isModalOpen: false,

      setProvider: (provider) => set({ provider }),
      
      setApiKey: (provider, key) => set((state) => ({
        apiKeys: {
          ...state.apiKeys,
          [provider]: key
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
