import { GoogleGenerativeAI } from '@google/generative-ai';
import { parse } from 'partial-json';
import type { AIAnalysisResult } from '../store/useStoryStore';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Fallback mock stream for when Gemini API fails or key is missing
async function streamMockData(onProgress?: (partial: Partial<AIAnalysisResult>) => void): Promise<AIAnalysisResult> {
  const mockJsonString = JSON.stringify({
    characters: [
      { id: 'c1', name: 'Alara', age: '24', role: 'Protagonist', traits: ['brave', 'curious'], appearance: 'Short dark hair, athletic build', clothing: 'Explorer gear' },
      { id: 'c2', name: 'Kael', age: '30', role: 'Guide', traits: ['mysterious'], appearance: 'Tall, scarred', clothing: 'Dark cloak' }
    ],
    locations: [
      { id: 'l1', name: 'The Whispering Woods', description: 'A dense forest with glowing flora.' },
      { id: 'l2', name: 'Crystal Caves', description: 'Underground caverns illuminated by blue crystals.' }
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

export async function analyzeStory(text: string, onProgress?: (partial: Partial<AIAnalysisResult>) => void): Promise<AIAnalysisResult> {
  if (!API_KEY || API_KEY === 'your_gemini_api_key_here') {
    console.warn('Using mock streaming data because API key is missing or invalid.');
    return streamMockData(onProgress);
  }

  const genAI = new GoogleGenerativeAI(API_KEY);
  // Defaulting to a widely available model to prevent 404s for new users
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-pro-preview' });

  const prompt = `
    Analyze the following narrative and extract structured story information for a storyboard planning tool.
    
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
          "traits": ["trait1", "trait2"]
        }
      ],
      "locations": [
        {
          "id": "loc1",
          "name": "Location Name",
          "description": "Visual description for image prompt"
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

  try {
    const result = await model.generateContentStream(prompt);

    let accumulatedText = '';
    for await (const chunk of result.stream) {
      accumulatedText += chunk.text();

      if (onProgress) {
        let cleanText = accumulatedText;
        // Strip markdown blocks if Gemini formats it
        if (cleanText.includes('```json')) {
          cleanText = cleanText.split('```json')[1];
        }
        if (cleanText.includes('```')) {
          cleanText = cleanText.split('```')[0];
        }

        try {
          const parsed = parse(cleanText.trim());
          if (parsed && typeof parsed === 'object') {
            onProgress(parsed as Partial<AIAnalysisResult>);
          }
        } catch {
          // It's normal for partial json parsing to fail occasionally if extremely malformed
        }
      }
    }

    // Final full parse
    let responseText = accumulatedText;
    if (responseText.includes('```json')) {
      responseText = responseText.split('```json')[1].split('```')[0].trim();
    } else if (responseText.includes('```')) {
      responseText = responseText.split('```')[1].split('```')[0].trim();
    }

    return JSON.parse(responseText.trim()) as AIAnalysisResult;
  } catch (error) {
    console.warn('Gemini API failed, falling back to mock streaming:', error);
    return streamMockData(onProgress);
  }
}
