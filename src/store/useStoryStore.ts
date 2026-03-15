import { create } from 'zustand';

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

export const useStoryStore = create<StoryState>((set) => ({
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
    characters: data.characters || [],
    locations: data.locations || [],
    weathers: data.weather || [],
    scenes: data.scenes || [],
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
}));
