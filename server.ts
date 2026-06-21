import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini API client safely and lazily
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Warning: GEMINI_API_KEY is not configured inside server secrets.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoints
// Simple health checker
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Mock builder for high-fidelity fallback commits representation over last 30 days
function getMockCommits(username: string, repo: string) {
  const now = new Date();
  const generateDate = (daysAgo: number, hour: number, minute: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const projectTopics = [
    "ASCII interactive game loop parser",
    "Markdown to HTML blog parser builder",
    "Secure key-value sqlite credentials manager",
    "File compression Huffman coding analyzer",
    "Network speed-test analytics parser",
    "Tailwind CSS theme engine visualizer",
    "Automatic SVG optimization microservice",
    "Local offline database sync manager",
    "Docker container containerized health monitor",
    "Redis caching driver mockup"
  ];

  const list: any[] = [];
  
  // Let's generate a rich series of commits for the last 30 days
  for (let d = 0; d < 30; d++) {
    let commitCount = 0;
    if (d === 0) {
      commitCount = 1; // 1 commit today to keep streak hot
    } else if (d === 1) {
      commitCount = 2; // 2 commits yesterday
    } else if (d === 2) {
      commitCount = 1;
    } else {
      // For other days, some have 1, 2, 3 or 0 commits consistently
      const hash = (d * 7) % 10;
      if (hash < 4) {
        commitCount = 0; // Some days have no contributions
      } else if (hash < 8) {
        commitCount = 1;
      } else {
        commitCount = 2;
      }
    }

    for (let c = 0; c < commitCount; c++) {
      const topic = projectTopics[(d + c) % projectTopics.length];
      const hour = 10 + ((d * 3 + c * 7) % 13);
      const minute = (d * 11 + c * 17) % 60;
      const sha = "48fa" + Math.floor(Math.random() * 1000000000000).toString(16).padStart(36, 'a');
      const isAutomated = (d % 3 === 0);
      const message = isAutomated 
        ? `Auto-commit: Maintain GitHub streak - updated ${topic}` 
        : `Refactor ${topic} modular configuration`;

      list.push({
        sha: sha,
        commit: {
          message: message,
          author: {
            name: username || "octocat",
            date: generateDate(d, hour, minute),
          },
        },
        author: {
          login: username || "octocat",
          avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
          html_url: `https://github.com/${username || "octocat"}`,
        },
      });
    }
  }

  // Sort by date descending
  list.sort((a, b) => new Date(b.commit.author.date).getTime() - new Date(a.commit.author.date).getTime());
  return list;
}

// Secure GitHub proxy to avoid exposing credentials on client browser
app.post("/api/github-commits", async (req, res) => {
  const { token, username, repo } = req.body;
  if (!username || !repo) {
    return res.status(400).json({ error: "Username and repository name are required." });
  }

  // If token is obviously a mock/sample prefix placeholder, immediately bypass to mock data
  if (!token || token.trim() === "" || token.startsWith("ghp_z9K6Xm7") || username === "octocat") {
    return res.json({
      isMock: true,
      commits: getMockCommits(username, repo),
      warning: "Showing simulated stream because the configuration parameters are set to default placeholders.",
    });
  }

  const headers: Record<string, string> = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "streak-keeper-web-client",
  };
  headers["Authorization"] = `token ${token}`;

  const url = `https://api.github.com/repos/${username}/${repo}/commits?per_page=100`;

  try {
    const gitResponse = await fetch(url, { headers });
    
    if (gitResponse.status === 404) {
      return res.json({
        isMock: true,
        commits: getMockCommits(username, repo),
        warning: `Repository '${username}/${repo}' was not found (404). Showing simulated stream.`,
      });
    }

    if (!gitResponse.ok) {
      const errTxt = await gitResponse.text();
      return res.json({
        isMock: true,
        commits: getMockCommits(username, repo),
        warning: `GitHub authentication failed (HTTP ${gitResponse.status}). Showing simulated stream.`,
      });
    }

    const data = await gitResponse.json();
    return res.json({
      isMock: false,
      commits: Array.isArray(data) ? data : [],
    });
  } catch (error: any) {
    console.error("Error communicating with GitHub API:", error);
    return res.json({
      isMock: true,
      commits: getMockCommits(username, repo),
      warning: `Network failed to access GitHub live APIs. Showing simulated stream.`,
    });
  }
});

// Endpoint to fetch contents of created CLI tool files for client display
app.get("/api/local-files", (req, res) => {
  const filePaths: Record<string, string> = {
    "requirements.txt": path.join(process.cwd(), "streak-keeper", "requirements.txt"),
    "setup.py": path.join(process.cwd(), "streak-keeper", "setup.py"),
    "streak_keeper/__init__.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "__init__.py"),
    "streak_keeper/config.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "config.py"),
    "streak_keeper/checker.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "checker.py"),
    "streak_keeper/generator.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "generator.py"),
    "streak_keeper/git_ops.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "git_ops.py"),
    "streak_keeper/cron.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "cron.py"),
    "streak_keeper/cli.py": path.join(process.cwd(), "streak-keeper", "streak_keeper", "cli.py"),
    "README.md": path.join(process.cwd(), "streak-keeper", "README.md"),
    ".env.example": path.join(process.cwd(), "streak-keeper", ".env.example"),
    "streak-keeper.desktop": path.join(process.cwd(), "streak-keeper", "streak-keeper.desktop"),
    "streak-keeper-gui.sh": path.join(process.cwd(), "streak-keeper", "streak-keeper-gui.sh"),
  };

  const filesContent: Record<string, string> = {};

  for (const [key, filepath] of Object.entries(filePaths)) {
    try {
      if (fs.existsSync(filepath)) {
        filesContent[key] = fs.readFileSync(filepath, "utf-8");
      } else {
        filesContent[key] = `# ${key} - File does not exist locally.`;
      }
    } catch (err: any) {
      filesContent[key] = `# Error reading ${key}: ${err?.message || err}`;
    }
  }

  res.json(filesContent);
});

// Server-side AI project generator simulator endpoint
app.post("/api/generate-ai-preview", async (req, res) => {
  const { topic, type } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    return res.status(500).json({
      error: "Gemini API key is not configured. Go to Settings > Secrets to add GEMINI_API_KEY.",
    });
  }

  const projectType = type || "snippet";
  const projectTopic = topic || "interactive cli timer";

  const prompt = `You are the streak-keeper program simulator using Gemini. Please generate a Python 3 code script matching the request type: "${projectType}" on theme: "${projectTopic}".

Format requirements:
- Do NOT output any markdown backticks such as \`\`\`python or text fences.
- Return ONLY valid, executable, well-commented Python 3 codebase ready to be run.
- Add meta comments at the top:
  # SUGGESTED_FILENAME: ...
  # COMMIT_MESSAGE: ...
  # IDEA_EXPLANATION: ...
- Provide dummy test cases inside 'if __name__ == "__main__":' block.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.82,
      },
    });

    const outputText = response.text || "";
    // Robustly clean off any occasional wrapping markdown code blocks if the fallback fails
    let cleanedCode = outputText.trim();
    if (cleanedCode.startsWith("```")) {
      // Find index of first newline
      const firstNewline = cleanedCode.indexOf("\n");
      if (firstNewline !== -1) {
        cleanedCode = cleanedCode.substring(firstNewline + 1);
      }
      if (cleanedCode.endsWith("```")) {
        cleanedCode = cleanedCode.substring(0, cleanedCode.length - 3);
      }
    }

    // Extract basic details for displaying in the card UI
    let filename = `utility_tool.py`;
    let commitMessage = `Add automated ${projectType} commit`;
    let explanation = `A daily Python script generated to protect contribution timeline.`;

    const lines = cleanedCode.split("\n");
    for (const line of lines.slice(0, 10)) {
        if (line.includes("SUGGESTED_FILENAME:")) {
            filename = line.split("SUGGESTED_FILENAME:", 2)[1].trim();
        } else if (line.includes("COMMIT_MESSAGE:")) {
            commitMessage = line.split("COMMIT_MESSAGE:", 2)[1].trim();
        } else if (line.includes("IDEA_EXPLANATION:")) {
            explanation = line.split("IDEA_EXPLANATION:", 2)[1].trim();
        }
    }

    res.json({
      filename,
      commitMessage,
      explanation,
      code: cleanedCode,
    });
  } catch (error: any) {
    console.error("Gemini invocation error:", error);
    res.status(500).json({ error: error?.message || "An unexpected error occurred during code generation." });
  }
});

// Configure Vite middleware and SPA routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port http://0.0.0.0:${PORT}`);
  });
}

startServer();
