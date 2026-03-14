# Storybook Scene Planner 📖✨

A locally run, pure-frontend React application that converts narrative documents (PDF, DOCX, TXT) into a structured story plan and ready-to-use AI image generation prompts for tools like Midjourney.

## 🚀 Features

*   **Pure Frontend Architecture**: Zero backend required! The entire application runs in the browser, relying only on Vite for local development and bundling.
*   **Local Document Parsing**: Upload `.pdf`, `.docx`, and `.txt` files securely. The browser extracts the text locally using `pdfjs-dist` and `mammoth` without sending your sensitive documents to an external parsing server.
*   **Real-time AI Streaming**: Utilizes the Google Gemini API (`gemini-2.5-flash` / `gemini-1.5-pro`) to analyze your story. The application parses the incoming JSON stream instantly, displaying characters, locations, and scenes in real-time.
*   **Beautiful Animated UI**: Built with TailwindCSS and Framer Motion, featuring dynamic skeleton loaders that gracefully transition into loaded content.
*   **Robust Mock Fallback**: Don't have a Gemini API key yet, or experiencing a `404` model error? The application seamlessly falls back to a high-quality simulated streaming mode so you can test the UI and export features without interruption.
*   **1-Click Exports**: Export your generated Storybook Planner to Markdown or JSON instantly.

## 🛠 Tech Stack

*   **Framework**: React 18 + Vite
*   **Language**: TypeScript (Strict Typing enforced)
*   **Styling**: Tailwind CSS + custom glassmorphism utilities
*   **State Management**: Zustand
*   **Routing**: React Router DOM
*   **Icons**: Lucide React
*   **AI Integration**: `@google/generative-ai` SDK
*   **JSON Streaming**: `partial-json`
*   **File Parsing**: `mammoth` (DOCX), `pdfjs-dist` (PDF)

## 📦 Local Setup

1. **Clone the repository** and navigate to the project folder:
   ```bash
   cd storybook-creator
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (alongside `package.json`):
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *Note: If you leave this blank or invalid, the app will safely fall back to the built-in mock streamer for UI testing!*

4. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open your browser to `http://localhost:5173/`

## 🌍 Deployment

Because this is a pure frontend application with no server-side logic or functions required, deploying is incredibly trivial.

1. Run the build command:
   ```bash
   npm run build
   ```
2. Upload the `dist/` folder to any static hosting provider (Vercel, Netlify, GitHub Pages, AWS S3). 
3. *Don't forget to inject `VITE_GEMINI_API_KEY` into your hosting provider's environment variables if you want live AI parsing in production.*
