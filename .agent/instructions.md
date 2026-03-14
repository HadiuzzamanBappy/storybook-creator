# Storybook Scene Planner: AI Agent Instructions & Rules

You are assisting the user in developing the **Storybook Scene Planner** application. 
This file contains the strict architectural, stylistic, and coding conventions for this specific project.

## 🏗️ 1. Architecture: Pure Frontend
- **No Backend**: This application was explicitly refactored to a **pure frontend architecture**. There is no backend, Express server, or Vercel serverless API folder.
- **Client-Side Processing**: All document parsing (PDF, DOCX, TXT) and AI calls (Gemini API) happen directly in the browser.
- **Vite & React**: Developed with Vite, React 18, and TypeScript.
- **Routing**: `react-router-dom` is used for navigation (currently `/` for Dashboard and `/planner` for the StoryPlanner).

## 🔒 2. TypeScript & Type Safety
- **Strict Typing Only**: Do **NOT** use `any` types. 
- **Interfaces**: Always rely on the strict interfaces defined in `src/store/useStoryStore.ts` (e.g., `Character`, `Location`, `Scene`, `ImageShot`, `AIAnalysisResult`). 
- **Error Handling**: Use `try/catch` and type-check `error instanceof Error` instead of casting errors to `any`.

## 📦 3. State Management
- **Zustand**: Global state is managed exclusively via Zustand (`src/store/useStoryStore.ts`).
- **Data Flow**: Use the `useStoryStore` hook to access or update globally shared data such as parsed `storyText`, extracted `characters`, `scenes`, etc.
- **Partial Updates**: The store is designed to accept `Partial<AIAnalysisResult>` to support real-time data streaming.

## 🎨 4. Styling & UI Components
- **Tailwind CSS**: Use Tailwind CSS for 100% of the styling. Do not write vanilla CSS classes unless adding a global utility to `index.css`.
- **Glassmorphism & Gradients**: The app heavily uses a sleek, premium, dark-mode design. You will find custom utility classes like `.premium-card`, `.btn-primary`, and `.btn-secondary` in `index.css`.
- **Icons**: Exclusively use `lucide-react`. Do not mix icon libraries.
- **Animations**: Prefer Tailwind's `transition-all`, `animate-pulse`, and `group-hover` for micro-interactions to create a dynamic, modern feel.

## ⚡ 5. Real-Time Streaming UX Rules
- **Immediate Feedback**: The UI must **never block** the user with a loading spinner for AI generation. 
- **Skeleton Placeholders**: When in an `isAnalyzing` state with empty arrays, tabs must render animated (`animate-pulse`) skeleton layouts immediately.
- **`partial-json` Integration**: The AI analysis uses the `partial-json` library in `src/services/narrativeAgent.ts` to parse incomplete JSON chunks as they stream in. As data streams, skeletons should be replaced instantly with actual content.

## 🤖 6. AI SDK Integration
- **Gemini Specifics**: The app uses `@google/generative-ai`.
- **Environment Variables**: Access keys via `import.meta.env.VITE_GEMINI_API_KEY`.
- **Streaming & Fallbacks**: Provide graceful mock fallbacks when API keys are missing, invalid, or throw 404s. The app is designed to degrade elegantly into "mock streaming mode" so the UI logic can still be tested locally.

**CRITICAL DIRECTIVE:** Whenever you suggest refactoring or new code, review these rules beforehand. Maintain the established *premium dark mode aesthetic* and the *pure-frontend streaming* paradigm.
