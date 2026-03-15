import { GoogleGenerativeAI } from '@google/generative-ai';
import { parse } from 'partial-json';
import type { AIAnalysisResult } from '../store/useStoryStore';
import { useSettingsStore } from '../store/useSettingsStore';

// Fallback mock stream for when Gemini API fails or key is missing
async function streamMockData(onProgress?: (partial: Partial<AIAnalysisResult>) => void): Promise<AIAnalysisResult> {
  const mockJsonString = JSON.stringify({
    characters: [
      { id: 'c1', name: 'Alara', age: '24', role: 'Protagonist', traits: ['brave', 'curious'], appearance: 'Short dark hair, athletic build', clothing: 'Explorer gear', prompt: 'Character turnaround sheet: Alara, 24 years old, short dark hair, athletic build, wearing explorer gear. STYLE: 2D comic illustration, bold outlines, storybook style.' },
      { id: 'c2', name: 'Kael', age: '30', role: 'Guide', traits: ['mysterious'], appearance: 'Tall, scarred', clothing: 'Dark cloak', prompt: 'Character turnaround sheet: Kael, 30 years old, tall, scarred, wearing a dark cloak. STYLE: 2D comic illustration, bold outlines, storybook style.' }
    ],
    locations: [
      { id: 'l1', name: 'The Whispering Woods', description: 'A dense forest with glowing flora.', prompt: 'An establishing shot of The Whispering Woods, a dense forest with glowing flora. Epic cinematic lighting. STYLE: 2D comic illustration, bold outlines.' },
      { id: 'l2', name: 'Crystal Caves', description: 'Underground caverns illuminated by blue crystals.', prompt: 'An establishing shot of Crystal Caves, underground caverns illuminated by blue crystals. STYLE: 2D comic illustration, bold outlines.' }
    ],
    weather: ['Misty', 'Clear night'],
    scenes: [
      {
        id: 's1', scene_number: 1, scene_title: 'Entering the Woods', location: 'The Whispering Woods', weather: 'Misty', characters_present: ['Alara', 'Kael'], main_action: 'Alara and Kael step into the eerie forest.', emotion: 'Tension',
        recommended_shots: [
          { id: 'sh1', scene_id: 's1', title: 'Wide Shot', description: 'Forest edge', prompt: 'Two figures at the edge of a glowing misty forest. Epic cinematic lighting.' }
        ]
      }
    ]
  }, null, 2);

  let currentString = '';
  // Stream chunks to simulate network
  for (let i = 0; i < mockJsonString.length; i += 15) {
    const chunk = mockJsonString.slice(i, i + 15);
    currentString += chunk;
    if (onProgress) {
      try {
        const parsed = parse(currentString);
        if (parsed && typeof parsed === 'object') {
          onProgress(parsed as Partial<AIAnalysisResult>);
        }
      } catch { /* ignore partial parse errors */ }
    }
    await new Promise(r => setTimeout(r, 20)); // simulated delay
  }

  return JSON.parse(mockJsonString) as AIAnalysisResult;
}

export async function analyzeStory(text: string, storyLength: string, onProgress?: (partial: Partial<AIAnalysisResult>) => void): Promise<AIAnalysisResult> {
  const { provider, apiKeys } = useSettingsStore.getState();
  
  // Fall back to the environment variable ONLY for gemini if the user hasn't set one up, just for testing convenience
  const apiKey = apiKeys[provider] || (provider === 'gemini' ? import.meta.env.VITE_GEMINI_API_KEY : '');

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn(`Using mock streaming data because API key for ${provider} is missing.`);
    return streamMockData(onProgress);
  }

  const prompt = `
    Analyze the following narrative and extract structured story information for a storyboard planning tool.
    
    CRITICAL INSTRUCTIONS:
    1. Treat the input text as a proper script flow.
    2. Do NOT summarize or skip any parts of the story. 
    3. You MUST extract EVERY SINGLE SCENE present in the narrative. Break down the narrative comprehensively so no action, dialogue, or setting change is missed.
    4. Maintain the exact chronological order of events.
    5. TARGET SCENE COUNT: This is a "${storyLength}" story. You MUST plan your extraction to match this length constraint before generating the output:
       - "short": 5-6 scenes
       - "medium": 6-8 scenes
       - "film": 20+ scenes
    6. PROMPT GENERATION: You MUST provide a standalone, highly detailed AI image generation prompt for EVERY Character, EVERY Location, and EVERY Scene Shot.
    
    Return ONLY a JSON object containing characters, locations, weather, and scenes.
    
    Structure:
    {
      "characters": [
        {
          "id": "char1",
          "name": "Name",
          "age": "Age",
          "appearance": "Appearance description",
          "clothing": "Clothing description",
          "role": "Role in story",
          "traits": ["trait1", "trait2"],
          "prompt": "Standalone AI image generation prompt for a character turnaround/reference sheet. ALWAYS append this exact string: 'STYLE: 2D comic illustration, bold outlines, storybook style, South Asian rural Bangladesh setting. CONSTRAINTS: consistent character design, no text, white background.'"
        }
      ],
      "locations": [
        {
          "id": "loc1",
          "name": "Location Name",
          "description": "Visual description for image prompt",
          "prompt": "Standalone AI image generation prompt for an establishing shot of this environment. ALWAYS append this exact string: 'STYLE: 2D comic illustration, bold outlines, storybook style, South Asian rural Bangladesh setting. CONSTRAINTS: no text, 16:9 frame.'"
        }
      ],
      "weather": ["Weather state 1", "Weather state 2"],
      "scenes": [
        {
          "id": "scene1",
          "scene_number": 1,
          "scene_title": "Title",
          "location": "Location Name",
          "weather": "Weather state",
          "characters_present": ["Character Name 1", "Character Name 2"],
          "main_action": "Main action taking place",
          "emotion": "Dominant emotion",
          "recommended_shots": [
            {
              "id": "shot1",
              "title": "Establishing Shot",
              "description": "Short description of what happens in this shot",
              "prompt": "Full AI image generation prompt following this structure: [WHO + expression] doing [WHAT ACTION] in [LOCATION DESCRIPTION]. [WEATHER]. [LIGHTING]. STYLE: 2D comic illustration, bold outlines, storybook style, South Asian rural Bangladesh setting. CONSTRAINTS: consistent character design, no text, 16:9 frame."
            }
          ]
        }
      ]
    }

    Story Text:
    ${text}
  `;

  if (provider === 'gemini') {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Defaulting to a widely available model to prevent 404s for new users
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    try {
      const result = await model.generateContentStream(prompt);
      let accumulatedText = '';
      for await (const chunk of result.stream) {
        accumulatedText += chunk.text();
        if (onProgress) {
          let cleanText = accumulatedText;
          if (cleanText.includes('```json')) cleanText = cleanText.split('```json')[1];
          if (cleanText.includes('```')) cleanText = cleanText.split('```')[0];
          try {
            const parsed = parse(cleanText.trim());
            if (parsed && typeof parsed === 'object') {
              onProgress(parsed as Partial<AIAnalysisResult>);
            }
          } catch { /* ignore */ }
        }
      }
      let responseText = accumulatedText;
      if (responseText.includes('```json')) responseText = responseText.split('```json')[1].split('```')[0].trim();
      else if (responseText.includes('```')) responseText = responseText.split('```')[1].split('```')[0].trim();
      return JSON.parse(responseText.trim()) as AIAnalysisResult;
    } catch (error) {
      console.warn('Gemini API failed, falling back to mock streaming:', error);
      return streamMockData(onProgress);
    }
  } else {
    // OpenAI-compatible streaming
    let endpoint = '';
    let modelName = '';
    
    switch (provider) {
      case 'openai':
        endpoint = 'https://api.openai.com/v1/chat/completions';
        modelName = 'gpt-4o-mini';
        break;
      case 'grok':
        endpoint = 'https://api.x.ai/v1/chat/completions';
        modelName = 'grok-beta';
        break;
      case 'openrouter':
        endpoint = 'https://openrouter.ai/api/v1/chat/completions';
        modelName = 'google/gemini-2.5-flash'; // OpenRouter default
        break;
      case 'zai':
        // Placeholder endpoint for ZAI, assuming it is openai-compatible
        endpoint = 'https://api.zai.chat/v1/chat/completions'; 
        modelName = 'zai-model';
        break;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          ...(provider === 'openrouter' ? {
            'HTTP-Referer': window.location.origin,
            'X-Title': 'Storybook Creator',
          } : {})
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: prompt }],
          stream: true,
          response_format: { type: "json_object" } // Enforce JSON response if supported
        })
      });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              const delta = data.choices[0]?.delta?.content || '';
              accumulatedText += delta;

              if (onProgress) {
                let cleanText = accumulatedText;
                if (cleanText.includes('```json')) cleanText = cleanText.split('```json')[1];
                if (cleanText.includes('```')) cleanText = cleanText.split('```')[0];
                
                try {
                  const parsed = parse(cleanText.trim());
                  if (parsed && typeof parsed === 'object') {
                    onProgress(parsed as Partial<AIAnalysisResult>);
                  }
                } catch { /* ignore */ }
              }
            } catch {
              // ignore parse errors for broken chunks
            }
          }
        }
      }

      // Final full parse
      let responseText = accumulatedText;
      if (responseText.includes('```json')) responseText = responseText.split('```json')[1].split('```')[0].trim();
      else if (responseText.includes('```')) responseText = responseText.split('```')[1].split('```')[0].trim();
      
      return JSON.parse(responseText.trim()) as AIAnalysisResult;

    } catch (error) {
       console.warn(`${provider} API failed, falling back to mock streaming:`, error);
       return streamMockData(onProgress);
    }
  }
}
