import React from 'react';
import { Zap } from 'lucide-react';
import type { AIProvider, ProviderCapabilities } from '../store/useSettingsStore';

export const PROVIDER_DETAILS: Record<AIProvider, { id: AIProvider; name: string; icon: React.ReactNode; link: string; color: string; chatEndpoint: string; modelsEndpoint?: string }> = {
  gemini: {
    id: 'gemini', name: 'Google Gemini', icon: <Zap className="w-5 h-5" />, link: 'https://aistudio.google.com/app/apikey', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    chatEndpoint: '', // Uses native SDK
    modelsEndpoint: '' // Native SDK handles models
  },
  openai: {
    id: 'openai', name: 'OpenAI (ChatGPT)', icon: <Zap className="w-5 h-5" />, link: 'https://platform.openai.com/api-keys', color: 'text-green-500 bg-green-500/10 border-green-500/20',
    chatEndpoint: 'https://api.openai.com/v1/chat/completions',
    modelsEndpoint: 'https://api.openai.com/v1/models'
  },
  grok: {
    id: 'grok', name: 'Grok (xAI)', icon: <Zap className="w-5 h-5" />, link: 'https://console.x.ai/', color: 'text-white bg-white/10 border-white/20',
    chatEndpoint: 'https://api.x.ai/v1/chat/completions',
    modelsEndpoint: 'https://api.x.ai/v1/models'
  },
  openrouter: {
    id: 'openrouter', name: 'OpenRouter', icon: <Zap className="w-5 h-5" />, link: 'https://openrouter.ai/keys', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    chatEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    modelsEndpoint: 'https://openrouter.ai/api/v1/models'
  },
  zai: {
    id: 'zai', name: 'ZAI', icon: <Zap className="w-5 h-5" />, link: '#', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    chatEndpoint: 'https://api.z.ai/api/coding/paas/v4/chat/completions',
    modelsEndpoint: 'https://api.z.ai/api/coding/paas/v4/models'
  },
};

export const DEFAULT_CAPABILITIES: Record<AIProvider, ProviderCapabilities> = {
  gemini: {
    text: { supported: true, model: 'gemini-2.5-flash', type: 'success' },
    image: { supported: true, model: 'imagen-3.0', details: 'Imagen 3', type: 'success' },
    video: { supported: true, model: 'veo-1.0', details: 'Veo (beta)', type: 'warning' },
  },
  openai: {
    text: { supported: true, model: 'gpt-4o-mini', type: 'success' },
    image: { supported: true, model: 'dall-e-3', details: 'DALL-E 3', type: 'success' },
    video: { supported: false, details: 'text only', type: 'error' },
  },
  grok: {
    text: { supported: true, model: 'grok-beta', type: 'success' },
    image: { supported: false, details: 'text only', type: 'error' },
    video: { supported: false, type: 'error' },
  },
  openrouter: {
    text: { supported: true, model: 'google/gemini-2.5-flash', details: 'Routing', type: 'success' },
    image: { supported: true, details: 'model-dependent', type: 'warning' },
    video: { supported: true, details: 'model-dependent', type: 'warning' },
  },
  zai: {
    text: { supported: true, model: 'glm-4.6', type: 'success' },
    image: { supported: true, model: 'cogview-3-plus', type: 'success' },
    video: { supported: false, details: 'model-dependent', type: 'warning' },
  }
};

export async function detectProviderCapabilities(provider: AIProvider, apiKey: string): Promise<ProviderCapabilities> {
  const defaultConfig = DEFAULT_CAPABILITIES[provider];
  const details = PROVIDER_DETAILS[provider];

  if (!details.modelsEndpoint) {
    // If no generic model endpoint exists (like Gemini SDK), just return the default mapped configs after simulation
    await new Promise(r => setTimeout(r, 600));
    return { ...defaultConfig };
  }

  try {
    const res = await fetch(details.modelsEndpoint, {
      headers: { Authorization: `Bearer ${apiKey}` }
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        return {
          text: { supported: false, details: 'Invalid API Key', type: 'error' },
          image: { supported: false, details: 'Invalid API Key', type: 'error' },
          video: { supported: false, details: 'Invalid API Key', type: 'error' }
        };
      }
      throw new Error(`Endpoint returned ${res.status}`);
    }

    const data = await res.json();
    const modelIds: string[] = data.data.map((m: { id: string }) => m.id);

    const caps = { ...defaultConfig };

    // 1. Detect Best Text Model
    // Preferences strictly ordered by desired selection priority
    const textPreferences = ['gpt-4o', 'gpt-4', 'claude-3.5-sonnet', 'claude-3-5-sonnet', 'gemini-1.5-pro', 'gemini-2.5-pro', 'glm-4.6', 'grok-2', 'gpt-4o-mini', 'claude-3-haiku', 'gemini-1.5-flash', 'gemini-2.5-flash'];

    // Attempt absolute exact match from top preferences, fallback to fuzzy keyword match, fallback to whatever is first.
    const foundText = modelIds.find(id => textPreferences.includes(id))
      || modelIds.find(id => id.includes('gpt-4') || id.includes('glm-4') || id.includes('gemini') || id.includes('claude') || id.includes('grok'))
      || modelIds[0];

    if (foundText) {
      caps.text = { supported: true, model: foundText, type: 'success' };
    } else {
      caps.text = { supported: false, details: 'No text models found', type: 'error' };
    }

    // 2. Detect Best Image Model
    const imagePreferences = ['dall-e-3', 'dall-e-2', 'cogview-3-plus', 'cogview-3', 'imagen-3.0', 'flux', 'midjourney'];
    const foundImage = modelIds.find(id => imagePreferences.includes(id))
      || modelIds.find(id => id.includes('dall-e') || id.includes('cogview') || id.includes('imagen') || id.includes('flux'));

    if (foundImage) {
      caps.image = { supported: true, model: foundImage, details: 'Detected', type: 'success' };
    } else {
      caps.image = { supported: false, details: 'text only', type: 'error' };
    }

    // 3. Detect Best Video Model
    const videoPreferences = ['veo-1.0', 'sora', 'runway', 'luma'];
    const foundVideo = modelIds.find(id => videoPreferences.includes(id))
      || modelIds.find(id => id.includes('veo') || id.includes('sora'));

    if (foundVideo) {
      caps.video = { supported: true, model: foundVideo, details: 'Detected', type: 'success' };
    } else {
      caps.video = { supported: false, details: 'text/image only', type: 'error' };
    }

    return caps;

  } catch (e) {
    console.error(`Capability check failed for ${provider}:`, e);
    // If we couldn't ping the logic dynamically, fail softly using defaults
    return { ...defaultConfig };
  }
}
