import { GoogleGenerativeAI } from '@google/generative-ai';
import { parse } from 'partial-json';
import type { AIAnalysisResult } from '../store/useStoryStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { PROVIDER_DETAILS } from '../config/aiProviders';

// Mock data fallback has been removed to surface actual API errors to the user.

export async function analyzeStory(text: string, storyLength: string, onProgress?: (partial: Partial<AIAnalysisResult>) => void): Promise<AIAnalysisResult> {
  const { provider, apiKeys, providerCapabilities } = useSettingsStore.getState();

  // Fall back to the environment variable ONLY for gemini if the user hasn't set one up, just for testing convenience
  const apiKey = apiKeys[provider] || (provider === 'gemini' ? import.meta.env.VITE_GEMINI_API_KEY : '');

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error(`API key for ${provider} is missing. Please click the Settings icon to configure your AI provider.`);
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
    7. JSON STRICTNESS: You MUST return ONLY valid, parseable JSON. 
       - NEVER forget to wrap string values in double quotes. 
       - NEVER use single quotes for JSON keys or values.
       - The output MUST start with an opening curly brace "{" and end with a closing curly brace "}". Do NOT start directly with "characters".
    
    Return ONLY A RAW, VALID JSON OBJECT. Do NOT wrap it in markdown block quotes. Do NOT add conversational text. Do NOT add trailing commas.
    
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
    const modelId = providerCapabilities['gemini']?.text?.model || 'gemini-2.5-flash';
    const model = genAI.getGenerativeModel({ model: modelId });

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
      responseText = responseText.trim();
      
      // Auto-heal missing opening bracket caused by hallucination
      if (responseText.startsWith('"characters"')) {
        responseText = '{' + responseText;
      }
      if (!responseText.endsWith('}')) {
        responseText = responseText + '}';
      }

      try {
        return JSON.parse(responseText.trim()) as AIAnalysisResult;
      } catch (parseError) {
        throw new Error(`AI returned invalid JSON sequence: ${(parseError as Error).message}. Raw Output: ${responseText.slice(0, 150)}...`);
      }
    } catch (error) {
      console.error('Gemini API failed:', error);
      throw error;
    }
  } else {
    // OpenAI-compatible streaming
    const endpoint = PROVIDER_DETAILS[provider]?.chatEndpoint;
    let modelName = providerCapabilities[provider]?.text?.model || '';

    // Assign fallback models if detection failed
    if (!modelName) {
      if (provider === 'openai') modelName = 'gpt-4o-mini';
      else if (provider === 'grok') modelName = 'grok-beta';
      else if (provider === 'openrouter') modelName = 'google/gemini-2.5-flash';
      else if (provider === 'zai') modelName = 'glm-4.6';
    }

    if (!endpoint) {
      throw new Error(`No valid endpoint configured for provider ${provider}.`);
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

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error ${response.status}: ${errorText}`);
      }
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
                
                // Sanitize literal control characters (like unescaped newlines/tabs) that crash JSON parsers
                // eslint-disable-next-line no-control-regex
                cleanText = cleanText.replace(/[\u0000-\u001F]+/g, " ");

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
      responseText = responseText.trim();
      
      // Auto-heal missing opening bracket caused by hallucination
      if (responseText.startsWith('"characters"')) {
        responseText = '{' + responseText;
      }
      if (!responseText.endsWith('}')) {
        responseText = responseText + '}';
      }
      
      // Sanitize literal control characters before final parse
      // eslint-disable-next-line no-control-regex
      responseText = responseText.replace(/[\u0000-\u001F]+/g, " ");

      try {
        return JSON.parse(responseText.trim()) as AIAnalysisResult;
      } catch (parseError) {
        throw new Error(`AI returned invalid JSON sequence: ${(parseError as Error).message}. Raw Output: ${responseText.slice(0, 150)}...`);
      }

    } catch (error) {
      console.error(`${provider} API failed:`, error);
      throw error;
    }
  }
}
