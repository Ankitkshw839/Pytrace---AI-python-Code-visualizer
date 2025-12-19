# PyTrace (International Edition)

A bold, AI-powered Python code execution visualizer that traces code execution line-by-line using the Google Gemini API.

Designed with a strict **Swiss International Style** aesthetic: high contrast, grid-based layout, and bold typography.

## Features

- **AI-Powered Tracing**: Uses Gemini 3 Flash to simulate and explain Python code execution.
- **Visual Debugger**: Step-by-step code walkthrough with a "Green Arrow" indicator.
- **Memory Stack**: Real-time tracking of variable state changes.
- **Swiss UI**: A minimalist, content-focused interface using the Space Grotesk and JetBrains Mono typefaces.
- **Syntax Highlighting**: Vibrant tokenization for Python code.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API Key**
   You must have a Google GenAI API Key.
   Set it in your environment variables:
   ```env
   API_KEY=your_gemini_api_key_here
   ```

3. **Run the Application**
   ```bash
   npm run dev
   ```

## Usage

1. Enter valid Python code in the editor on the left.
2. Click the **RUN TRACE** button in the header.
3. Once processed, use the bottom control panel to **Play**, **Pause**, or step **Next/Prev** through the execution.
4. Observe variables updating in the "Memory Stack" and print statements in "Standard Output".

## Technologies

- React 19
- TypeScript
- Tailwind CSS
- Google GenAI SDK (`@google/genai`)
- Lucide React (Icons)
