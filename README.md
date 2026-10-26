# 🏗️ Architecture to Laptop Scaffolder

> **Transform project architecture diagrams, whiteboard sketches, and folder specifications directly into ready-to-run projects on your laptop.**

An open-source developer productivity tool that uses Google Gemini AI to analyze architecture diagrams, screenshots, tree diagrams, or textual specifications and instantly generates production-grade project scaffolding, directory structures, configurations, and boilerplate code directly to your local file system or as a 1-click ZIP package.

---

## ✨ Features

- **Diagram to Code (Multimodal Vision)**: Upload architecture diagrams, microservice flowcharts, whiteboard sketches, or system design images.
- **Text & Tree Parsing**: Paste ASCII folder trees, specifications, or user stories to generate the matching structure.
- **Direct Laptop Disk Writing**: Uses the browser's native File System Access API to write files directly to your chosen local folder.
- **Universal 1-Click ZIP & Shell Scripts**: Download as `.zip` or generate one-liner Bash/PowerShell/Node scaffolders.
- **Offline / Local Fallback Scaffolder**: Built-in AST and heuristic parser guarantees scaffolding even without an internet connection or during API rate limits.
- **Runs Everywhere**: Run as a local web app or package as a standalone Electron desktop application.
- **Bring Your Own Key (BYOK)**: Supports your own Gemini API key for privacy and unlimited generation.

---

## 🚀 Quick Start (Running on Your Laptop)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/your-username/architecture-to-laptop-scaffolder.git
cd architecture-to-laptop-scaffolder
npm install
```

### 2. Configure Your Gemini API Key

Get a free API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3000
```

### 3. Start the Application

```bash
npm run dev
```

Open your browser and navigate to **[http://localhost:3000](http://localhost:3000)**.

---

## 💻 Running as a Native Desktop App (Electron)

You can launch this tool as a standalone native desktop window:

```bash
# Terminal 1: Start the server
npm run dev

# Terminal 2: Launch the Electron desktop window
npx electron electron.cjs
```

Or run directly with the helper script:
```bash
npm run desktop
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti
- **Backend**: Express, Vite, `@google/genai` TypeScript SDK
- **File Generators**: JSZip, Native File System Access API, Shell Script Generators
- **Desktop Runtime**: Electron

---

## 📄 License

MIT License. Feel free to use, modify, and contribute!
