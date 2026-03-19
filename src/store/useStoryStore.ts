import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Character {
  id: string;
  name: string;
  age?: string;
  gender?: string;
  appearance?: string;
  clothing?: string;
  role?: string;
  traits: string[];
  prompt?: string;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  prompt?: string;
}

export interface ImageShot {
  id: string;
  scene_id: string;
  title: string;
  description: string;
  prompt: string;
}

export interface Scene {
  id: string;
  scene_number: number;
  scene_title: string;
  location: string;
  weather: string;
  characters_present: string[];
  main_action: string;
  emotion: string;
  recommended_shots: ImageShot[];
}

export interface AIAnalysisResult {
  characters: Character[];
  locations: Location[];
  weather: string[];
  scenes: Scene[];
}

interface StoryState {
  storyText: string;
  characters: Character[];
  locations: Location[];
  weathers: string[];
  scenes: Scene[];
  isAnalyzing: boolean;
  storyLength: string;
  
  setStoryText: (text: string) => void;
  setStoryLength: (length: string) => void;
  setStoryData: (data: Partial<AIAnalysisResult>) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  updateLocation: (id: string, updates: Partial<Location>) => void;
  updateScene: (id: string, updates: Partial<Scene>) => void;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
}

export const useStoryStore = create<StoryState>()(
  persist(
    (set) => ({
  storyText: '',
  characters: [],
  locations: [],
  weathers: [],
  scenes: [],
  storyLength: 'medium',
  isAnalyzing: false,

  setStoryText: (text) => set({ storyText: text }),
  setStoryLength: (length) => set({ storyLength: length }),
  
  setStoryData: (data) => set({
    characters: Array.isArray(data.characters) ? data.characters : [],
    locations: Array.isArray(data.locations) ? data.locations : [],
    weathers: Array.isArray(data.weather) ? data.weather : [],
    scenes: Array.isArray(data.scenes) ? data.scenes : [],
  }),

  updateCharacter: (id, updates) => set((state) => ({
    characters: state.characters.map((char) => char.id === id ? { ...char, ...updates } : char)
  })),

  updateLocation: (id, updates) => set((state) => ({
    locations: state.locations.map((loc) => loc.id === id ? { ...loc, ...updates } : loc)
  })),

  updateScene: (id, updates) => set((state) => ({
    scenes: state.scenes.map((scene) => scene.id === id ? { ...scene, ...updates } : scene)
  })),

    setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  }),
  {
    name: 'story-storage', // unique name for local storage
    storage: createJSONStorage(() => ({
      getItem: (name) => localStorage.getItem(name),
      setItem: (name, value) => {
        try {
          const parsed = JSON.parse(value);
          // Atomic commit: Only physically save to local storage if the AI is NOT currently analyzing/streaming
          // This prevents empty resets or partial streams from destroying the user's last valid storyboard across reloads
          if (!parsed.state.isAnalyzing) {
            localStorage.setItem(name, value);
          }
        } catch {
          // If parse fails inexplicably, safe fallback
          localStorage.setItem(name, value);
        }
      },
      removeItem: (name) => localStorage.removeItem(name),
    })),
    merge: (persistedState: unknown, currentState) => {
      const state = persistedState as Partial<StoryState>;
      return {
        ...currentState,
        ...state,
        characters: Array.isArray(state?.characters) ? state.characters : [],
        locations: Array.isArray(state?.locations) ? state.locations : [],
        weathers: Array.isArray(state?.weathers) ? state.weathers : [],
        scenes: Array.isArray(state?.scenes) ? state.scenes : [],
        isAnalyzing: false // Always ensure it boots safely
      };
    },
  }
));
