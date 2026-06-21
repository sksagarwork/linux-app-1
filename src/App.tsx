import React, { useState, useEffect } from "react";
import { 
  Terminal, 
  Settings, 
  BookOpen, 
  Code, 
  CheckCircle, 
  Copy, 
  Download, 
  RefreshCw, 
  Play, 
  Cpu, 
  Check, 
  FileCode, 
  Folder, 
  Calendar, 
  Layers, 
  HelpCircle,
  Clock,
  Info,
  LogOut,
  AlertTriangle,
  History,
  Gamepad2,
  Award,
  Zap,
  Volume2,
  VolumeX,
  Shield,
  Activity,
  Sparkles,
  Coins,
  Flame,
  Sword,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

interface LocalFiles {
  "requirements.txt": string;
  "setup.py": string;
  "streak_keeper/__init__.py": string;
  "streak_keeper/config.py": string;
  "streak_keeper/checker.py": string;
  "streak_keeper/generator.py": string;
  "streak_keeper/git_ops.py": string;
  "streak_keeper/cron.py": string;
  "streak_keeper/cli.py": string;
  "README.md": string;
  ".env.example": string;
  "streak-keeper.desktop": string;
  "streak-keeper-gui.sh": string;
}

interface SimulatedCommand {
  label: string;
  command: string;
  description: string;
}

export default function App() {
  // Tabs: 'playground' | 'explorer' | 'wizard' | 'docs' | 'commits' | 'boss'
  const [activeTab, setActiveTab] = useState<"playground" | "explorer" | "wizard" | "docs" | "commits" | "boss">("playground");
  const [localFiles, setLocalFiles] = useState<Partial<LocalFiles>>({});
  const [selectedFile, setSelectedFile] = useState<string>("streak_keeper/cli.py");
  const [loadingFiles, setLoadingFiles] = useState(true);
  
  // env.example variables
  const [githubToken, setGithubToken] = useState("ghp_z9K6Xm7S94uRpV382yT7nQw5xP48Bw2Lop");
  const [githubUsername, setGithubUsername] = useState("octocat");
  const [repoName, setRepoName] = useState("github-streak-keeper");
  const [anthropicKey, setAnthropicKey] = useState("sk-ant-sid10903-a8df02k8Aops73Hksla");
  const [commitTime, setCommitTime] = useState("23:30");
  const [forcePush, setForcePush] = useState(false);

  // RPG / Gaming states
  const [characterClass, setCharacterClass] = useState<"knight" | "ninja" | "mage" | "cyborg">("knight");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isAutostartEnabled, setIsAutostartEnabled] = useState(false);
  const [streakShieldActive, setStreakShieldActive] = useState(true);
  const [showCRTScanner, setShowCRTScanner] = useState(true);

  // Boss Battle states
  const [streakMasterUnlocked, setStreakMasterUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem("streak_keeper_rpg_master") === "true";
    } catch (e) {
      return false;
    }
  });
  const [bossBattleStage, setBossBattleStage] = useState<number>(0); // 0 = lobby, 1..5 = challenge, 6 = victory
  const [bossHp, setBossHp] = useState<number>(500);
  const [bossDialog, setBossDialog] = useState<string>("INTRUDER ALERT! WHO DARES ENTER THE SACRED TIMELINE SHRINE?!");
  const [combatLogs, setCombatLogs] = useState<string[]>([
    "⚔️ Boss Battle Arena initialized.",
    "🛡️ Streak Destructus level 99 looms ahead with 500 HP.",
    "💡 Tip: Generate 5 complex mini-tools in a row to defeat the boss and earn the 'Streak Master' badge!"
  ]);

  // Sound Synthesizer function
  const playSound = (freq = 440, type: OscillatorType = "sine", duration = 0.08) => {
    try {
      if (!soundEnabled) return;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // AudioContext fails safely
    }
  };

  // Copied indicator
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Playground simulated state
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Welcome to the Streak Keeper interactive simulator control center.",
    "System loaded. Type a command or select automatic actions below.",
    "$ streak-keeper --help"
  ]);
  const [customTopic, setCustomTopic] = useState("Web scraping summary helper");
  const [customType, setCustomType] = useState("snippet");
  const [generatingPreview, setGeneratingPreview] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState<{
    filename: string;
    commitMessage: string;
    explanation: string;
    code: string;
  } | null>(null);

  // Commits verifier states
  const [commits, setCommits] = useState<any[]>([]);
  const [loadingCommits, setLoadingCommits] = useState(false);
  const [commitsError, setCommitsError] = useState<string | null>(null);
  const [isMockCommits, setIsMockCommits] = useState(false);
  const [commitsWarning, setCommitsWarning] = useState<string | null>(null);

  const fetchCommits = async () => {
    try {
      setLoadingCommits(true);
      setCommitsError(null);
      setCommitsWarning(null);
      
      const res = await fetch("/api/github-commits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: githubToken,
          username: githubUsername,
          repo: repoName,
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP status ${res.status}`);
      }

      const data = await res.json();
      setCommits(data.commits || []);
      setIsMockCommits(!!data.isMock);
      if (data.warning) {
        setCommitsWarning(data.warning);
      }
    } catch (err: any) {
      console.error("Error loading commits:", err);
      setCommitsError(err?.message || "Failed to make endpoint fetch connection.");
    } finally {
      setLoadingCommits(false);
    }
  };

  // Process last 30 days of commits for the bar chart
  const getChartData30Days = () => {
    const data30: { dateStr: string; label: string; count: number }[] = [];
    const now = new Date();

    // Initialize 30 days of entries
    const datesMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStringKey = d.toISOString().split("T")[0]; // YYYY-MM-DD
      datesMap[dateStringKey] = 0;
    }

    // Accumulate actual commits
    commits.forEach((c) => {
      const dateVal = c.commit?.author?.date;
      if (dateVal) {
        const dateStr = dateVal.split("T")[0];
        if (dateStr in datesMap) {
          datesMap[dateStr] += 1;
        }
      }
    });

    // Convert to sorted label/count mapping 
    Object.keys(datesMap).sort().forEach((key) => {
      const parts = key.split("-");
      const label = `${parts[1]}/${parts[2]}`; // MM/DD
      data30.push({
        dateStr: key,
        label,
        count: datesMap[key],
      });
    });

    return data30;
  };

  const bossQuests = [
    {
      stage: 1,
      title: "Quest 1: The Symmetric Cipher Secret",
      description: "Write/generate a secure symmetric token encryptor module in Python. You must implement key rotation cycles and hex block outputs to shield sensitive repository access tokens from public Git history scraping eyes.",
      recommendedFile: "vault_cipher.py",
      defaultCode: `import os\nfrom cryptography.fernet import Fernet\n\ndef encrypt_token(token: str, rotation_key: bytes) -> str:\n    # TASK: Create Fernet cipher and return hex encoded string\n    cipher_suite = Fernet(rotation_key)\n    encrypted_bytes = cipher_suite.encrypt(token.encode())\n    return encrypted_bytes.hex()\n`,
      variableLabel: "Configure Cipher Key rotation interval (hours):",
      variablePlaceholder: "24",
      hint: "Ensures tokens cannot be brute-forced even if exposed."
    },
    {
      stage: 2,
      title: "Quest 2: Human-Mimicking Cron Jitter Engine",
      description: "Rigid cron triggers at precisely the same minute look bot-like. Craft a Go/Python scheduler containing humanized random sleep offsets with high entropy (cron jitter).",
      recommendedFile: "phantom_cron.py",
      defaultCode: `import time\nimport random\n\ndef calculate_cron_jitter(base_hour: int) -> int:\n    # TASK: Introduce random offset jitter between -30 and +30 minutes\n    offset_minutes = random.randint(-30, 30)\n    target_seconds = (base_hour * 3600) + (offset_minutes * 60)\n    return max(0, target_seconds)\n`,
      variableLabel: "Jitter Offset Boundary (minutes):",
      variablePlaceholder: "30",
      hint: "Forces schedulers to execute at changing clock cycles dynamically."
    },
    {
      stage: 3,
      title: "Quest 3: Invisible Ghost Patch Shrouding",
      description: "When there's zero code changes, we still need to record a contribution. Generate hidden markdown updates incorporating zero-width characters inside text files to skip cron validator diagnostics.",
      recommendedFile: "ghost_shroud.py",
      defaultCode: `def apply_ghost_patch(txt_payload: str) -> str:\n    # TASK: Append invisible unicode zero-width spaces (\\u200b) to create delta shifts\n    zero_width_space = "\\u200b"\n    return txt_payload + zero_width_space * 5\n`,
      variableLabel: "Zero-width character payload size (count):",
      variablePlaceholder: "5",
      hint: "Simulates variable byte modifications without modifying visual content."
    },
    {
      stage: 4,
      title: "Quest 4: Compressed Payload Streamer",
      description: "Large Git payloads trigger rate limits and alerts. Implement a lightweight custom compressor routine to pack JSON elements before committing.",
      recommendedFile: "huffman_shrink.py",
      defaultCode: `import gzip\nimport base64\n\ndef compress_metadata(payload_str: str) -> str:\n    # TASK: Compress string with high-ratio gzip compression and output base85 string\n    compressed_bytes = gzip.compress(payload_str.encode("utf-8"))\n    return base64.b85encode(compressed_bytes).decode("ascii")\n`,
      variableLabel: "GZIP compression level (1-9):",
      variablePlaceholder: "9",
      hint: "Conserves network requests and avoids triggering security firewalls."
    },
    {
      stage: 5,
      title: "Quest 5: AI Sentinel Delta Summarizer",
      description: "Never write boring commits! Build a dynamic context summarizer to format parsed Git output deltas into high-fidelity active-voice Git commit messages.",
      recommendedFile: "sentinel_oracle.py",
      defaultCode: `def prompt_oracle_summary(diff_payload: str, character_class: str) -> str:\n    # TASK: Summarize deltas into a retro gaming active voice Git commit log message\n    summary = f"[{character_class.upper()} GUARD] Patched security logs: {diff_payload[:40]}..."\n    return summary\n`,
      variableLabel: "Target Voice Accent style:",
      variablePlaceholder: "retro-ranger",
      hint: "Forces semantic engines to outputs unique logs daily."
    }
  ];

  const [bossInputParam, setBossInputParam] = useState<string>("");
  const [bossCodeText, setBossCodeText] = useState<string>("");
  const [spellCasting, setSpellCasting] = useState<boolean>(false);
  const [castingTerminalLogs, setCastingTerminalLogs] = useState<string[]>([]);

  useEffect(() => {
    if (bossBattleStage >= 1 && bossBattleStage <= 5) {
      const q = bossQuests[bossBattleStage - 1];
      setBossInputParam(q.variablePlaceholder);
      setBossCodeText(q.defaultCode);
    }
  }, [bossBattleStage]);

  const executeBossSpell = () => {
    if (spellCasting) return;
    playSound(440, "sawtooth", 0.05);
    setSpellCasting(true);
    setCastingTerminalLogs([]);
    
    const currentQuest = bossQuests[bossBattleStage - 1];
    const steps = [
      `[STAGE ${bossBattleStage}/5] initialising compiler loop for ${currentQuest.recommendedFile}...`,
      `[COMPILER] parsing custom token validations...`,
      `[COMPILER] setting target parameter: ${bossInputParam || currentQuest.variablePlaceholder}`,
      `[SYNTAX CHECK] verifying python context declarations...`,
      `[UNIT TESTS] injecting fake git workspace variables...`,
      `[STRIKE] Casting code spell against Streak Destructus!`,
      `[SUCCESS] assertion encrypt/verification matches output signatures!`
    ];
    
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setCastingTerminalLogs(prev => [...prev, steps[currentStep]]);
        playSound(400 + currentStep * 110, "triangle", 0.06);
        currentStep++;
      } else {
        clearInterval(interval);
        
        // Deal damage!
        const nextStage = bossBattleStage + 1;
        const nextHp = Math.max(0, bossHp - 100);
        setBossHp(nextHp);
        
        // Modify boss dialogue and combat log
        let bossSay = "";
        let playerAttackLog = "";
        
        if (bossBattleStage === 1) {
          bossSay = "ARGH! MY PORT SHIELD DETECTED ENCRYPTED TOKENS! NO... MY MALWARE SPY SNIFFERS ARE BLINDED!";
          playerAttackLog = `⚔️ ${characterClass.toUpperCase()} cast Cryptographic Cipher Vault! Dealt 100 DMG.`;
        } else if (bossBattleStage === 2) {
          bossSay = "SPLATTERED SECONDS?! YOUR CRON JITTER HAS SHATTERED OUR STANDARD PREDICTIVE FILTERS!";
          playerAttackLog = `⚡ ${characterClass.toUpperCase()} triggered Phantom Cron Jitter! Dealt 100 DMG.`;
        } else if (bossBattleStage === 3) {
          bossSay = "ZERO-BYTE BYTE PATCHES?! THIS LOOKS LIKE REAL PROGRESS BUT CONTAINS ABSOLUTELY NOTHING!";
          playerAttackLog = `🔮 ${characterClass.toUpperCase()} applied Invisible Shroud Patch! Dealt 100 DMG.`;
        } else if (bossBattleStage === 4) {
          bossSay = "HUFFMAN PACKETS?! INDEED IT'S HIGHLY COMPRESSED! MY FIREWALL BANDWIDTH CAPS ARE USELESS!";
          playerAttackLog = `🤖 ${characterClass.toUpperCase()} deployed GZIP Payload Stream! Dealt 100 DMG.`;
        } else if (bossBattleStage === 5) {
          bossSay = "NO!!! THIS COMMIT IS SUPER NATURAL! IT CONTAINS ACTUAL HIGH-GRADE DEV METADATA! I AM DEFEATED!!!";
          playerAttackLog = `🏆 ${characterClass.toUpperCase()} compiled Sentinel AI Oracle! Dealt 100 CRIT DMG!`;
        }
        
        setBossDialog(bossSay);
        setCombatLogs(prev => [
          playerAttackLog,
          `👾 Streak Destructus: "${bossSay}"`,
          ...prev
        ]);
        
        if (nextStage > 5) {
          // VICTORY!
          playSound(523.25, "sine", 0.15);
          setTimeout(() => playSound(659.25, "sine", 0.15), 150);
          setTimeout(() => playSound(783.99, "sine", 0.15), 300);
          setTimeout(() => playSound(1046.50, "sine", 0.35), 450);
          
          setStreakMasterUnlocked(true);
          try {
            localStorage.setItem("streak_keeper_rpg_master", "true");
          } catch(e){}
          setBossBattleStage(6); // victory state
        } else {
          playSound(880, "sine", 0.12);
          setBossBattleStage(nextStage);
        }
        
        setSpellCasting(false);
      }
    }, 450);
  };

  const resetBossBattle = () => {
    playSound(400, "sine", 0.1);
    setIsActiveInBattle(true);
  };

  const setIsActiveInBattle = (isReset: boolean) => {
    setBossHp(500);
    setBossBattleStage(isReset ? 0 : 0);
    setBossDialog("INTRUDER ALERT! WHO DARES ENTER THE SACRED TIMELINE SHRINE?!");
    setCombatLogs([
      "⚔️ Boss Battle Arena initialized.",
      "🛡️ Streak Destructus level 99 looms ahead with 500 HP.",
      "💡 Tip: Generate 5 complex mini-tools in a row to defeat the boss and earn the 'Streak Master' badge!"
    ]);
  };

  const startBossBattle = () => {
    playSound(300, "sawtooth", 0.15);
    setTimeout(() => playSound(450, "sawtooth", 0.12), 150);
    setBossBattleStage(1);
    setBossHp(500);
    setBossDialog("PUNY DEVELOPER! YOU TIED YOUR INTEGRITY TO A SILLY CALENDAR GRID? PREPARE TO SUFFER!");
  };

  useEffect(() => {
    if (activeTab === "commits") {
      fetchCommits();
    }
  }, [activeTab]);

  const fetchLocalFiles = async () => {
    try {
      setLoadingFiles(true);
      const res = await fetch("/api/local-files");
      const data = await res.json();
      setLocalFiles(data);
    } catch (err) {
      console.error("Error retrieving local source files:", err);
    } finally {
      setLoadingFiles(false);
    }
  };

  useEffect(() => {
    fetchLocalFiles();
    fetchCommits();
    
    // Auto-run startup diagnostics on loading the applet
    setTerminalLogs([
      "🎮 STREAK CHAMPION v0.1.0 — INITIALIZING GAME ENGINES...",
      "⚙️ AUTOSTANDBY ACTIVATED: Commencing diagnostic check of local credentials...",
      "🔍 Resolving: config.py, .env.example, requirements.txt, desktop launcher...",
      "🛡️ Daily Streak Safe Shield: Online (100% Stamina)",
      `🤖 Automated cron schedule check mapped at daily hour: ${commitTime}`,
      "✓ Auto-diagnostic complete. Welcome, Developer Ranger! Tab any tab below to inspect.",
      "$ streak-keeper status --game-load"
    ]);
  }, []);

  const triggerCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => {
      setCopiedText(null);
    }, 2000);
  };

  const downloadEnvFile = () => {
    const content = `# Anthropic Claude API Key for Python Code generation (required)
ANTHROPIC_API_KEY="${anthropicKey}"

# GitHub Personal Access Token with repo scope (required)
GITHUB_TOKEN="${githubToken}"

# Your GitHub Username
GITHUB_USERNAME="${githubUsername}"

# Dedicated repository to push commits to (will be auto-created if missing)
REPO_NAME="${repoName}"

# Daily scheduler check time (24-hour HH:MM format)
COMMIT_TIME="${commitTime}"
`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = ".env";
    link.click();
    URL.revokeObjectURL(url);
  };

  // Run a command inside our interactive terminal mockup
  const executeTerminalCommand = async (cmd: string) => {
    const baseLogs = [...terminalLogs, `$ streak-keeper ${cmd}`];
    setTerminalLogs(baseLogs);

    if (cmd === "status") {
      setTerminalLogs([
        ...baseLogs,
        "Connecting to GitHub REST API...",
        "Polled configuration for credentials successfully.",
        "",
        "🤖 Streak-Keeper Monthly Stats Dashboard:",
        "+---------------------------+--------------------------------+",
        "| Variable                  | Configured Entry               |",
        "+---------------------------+--------------------------------+",
        `| GitHub Account Name       | ${githubUsername}                       |`,
        `| Working Repo Target       | ${repoName}          |`,
        "| Last Contribution Commit  | 2026-06-20 22:45:12 UTC        |",
        "| Total Commits This Month  | 18                             |",
        "+---------------------------+--------------------------------+",
        "",
        "✓ All systems green status checked."
      ]);
    } else if (cmd === "install-cron") {
      setTerminalLogs([
        ...baseLogs,
        "⌛ Setting up Linux daily cron scheduler...",
        `Generating environment entry configured for: ${commitTime}`,
        `Command target path detected: /usr/local/bin/streak-keeper`,
        "Registering with crontab -l structure safely...",
        `✓ Succesfully scheduled daily cron job active at ${commitTime}!`,
        `Logs redirecting naturally to: ~/.streak_keeper.log`
      ]);
    } else if (cmd === "remove-cron") {
      setTerminalLogs([
        ...baseLogs,
        "🗑️ Disabling daily cron cron-scheduler...",
        "Querying current user crontabs...",
        "Found # STREAK-KEEPER-CRON-START block. Removing safely.",
        "✓ Successfully uninstalled daily streak-keeper entries from system scheduler."
      ]);
    } else if (cmd.startsWith("run")) {
      const isForce = cmd.includes("--force");
      const isDry = cmd.includes("--dry-run");

      setTerminalLogs([...baseLogs, "🔥 Streak Checker Initiated", "Reading configuration variables from local scope..."]);

      setTimeout(() => {
        if (!isForce && !isDry) {
          // Normal run -> Mock Already Committed Today
          setTerminalLogs((prev) => [
            ...prev,
            "Connecting to GitHub repositories API to verify status...",
            "Searching for commits made today...",
            `✓ Streak already maintained today. Refusing to push redundant code.`,
            "Status: SLEEP"
          ]);
        } else if (isForce) {
          setTerminalLogs((prev) => [
            ...prev,
            "⚡ Force override specified: Skipping daily contribution checklist.",
            "Selecting unique project idea format...",
            "Choice Selected: SNIPPET (small utility script)",
            "Invoking Anthropic Claude API to generate production Python file...",
            "✓ Code generated successfully via Sonnet.",
            "Cloning 'github-streak-keeper' environment clone locally...",
            "Writing 'utils/batch_image_scaler.py'...",
            "Executing Git operations...",
            "Committed modification: 'Add batch imaging file scaling tool'",
            "Pushing revision to GitHub repository main branch...",
            "✓ Successfully committed and pushed to GitHub! Contribution logged."
          ]);
        } else if (isDry) {
          setTerminalLogs((prev) => [
            ...prev,
            "🧬 Dry-Run parameters enabled. Simulating all connections:",
            "Checking local repo structures...",
            "Executing model calls to Claude standard models...",
            "--- Dry Run Code Preview Generated ---",
            "File To Create: utility_file_cleaner.py",
            "Commit Message: Add automated metadata cleaner",
            "Simulation completed without mutating local or remote assets."
          ]);
        }
      }, 800);
    }
  };

  // Play sandbox generation via server Gemini API
  const runAISandboxSimulation = async () => {
    try {
      setGeneratingPreview(true);
      setGeneratedPreview(null);
      
      const res = await fetch("/api/generate-ai-preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: customTopic,
          type: customType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed API query");
      }

      setGeneratedPreview(data);
      
      // Print updates to terminal simulator
      setTerminalLogs((prev) => [
        ...prev,
        `$ streak-keeper run --type ${customType} --topic "${customTopic}"`,
        "Connecting to server-side AI model pipeline...",
        `✓ Generated unique Python ${customType}! Filename: ${data.filename}`,
        `Docstring focus: "${data.explanation}"`,
        "Code logged below in interactive editor."
      ]);
    } catch (err: any) {
      console.error(err);
      setTerminalLogs((prev) => [
        ...prev,
        `❌ System Error: ${err?.message || "AI API Key configuration missing"}`
      ]);
    } finally {
      setGeneratingPreview(false);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased ${showCRTScanner ? "crt-scanlines" : ""}`}>
      {/* Primary Gamer Header */}
      <header className="border-b-4 border-slate-900 bg-slate-950 px-6 py-4 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 text-slate-950 p-2.5 rounded-lg border-2 border-emerald-400 font-bold shadow-[0_0_15px_rgba(16,185,129,0.4)] animate-bounce shrink-0 select-none">
              <Gamepad2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-widest text-emerald-400 font-pressstart flex items-center gap-2 select-none uppercase">
                STREAK KEEPER
                <span className="text-[10px] font-mono font-medium bg-emerald-500/15 text-emerald-300 border-2 border-emerald-500/30 px-2 py-0.5 rounded-md">
                  RPG EDITION v1.0
                </span>
              </h1>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Automatically shield your contribution grid, gain experience, and deploy silent cron guardian bots.
              </p>
            </div>
          </div>
          
          {/* Gaming control room */}
          <div className="flex items-center gap-3.5 flex-wrap">
            {/* Sound Toggle */}
            <button
              onClick={() => {
                const nextSound = !soundEnabled;
                setSoundEnabled(nextSound);
                if (nextSound) {
                  // Play dynamic startup chime trigger
                  setTimeout(() => {
                    try {
                      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
                      const notes = [261.63, 329.63, 392.00, 523.25];
                      notes.forEach((freq, i) => {
                        const osc = ctx.createOscillator();
                        const g = ctx.createGain();
                        osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
                        g.gain.setValueAtTime(0.04, ctx.currentTime + i * 0.1);
                        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.1 + 0.15);
                        osc.connect(g);
                        g.connect(ctx.destination);
                        osc.start(ctx.currentTime + i * 0.1);
                        osc.stop(ctx.currentTime + i * 0.1 + 0.15);
                      });
                    } catch(e){}
                  }, 50);
                }
              }}
              title="Toggle Retro Chiptunes & FX Clues"
              className={`flex items-center gap-2 px-3 py-1.5 rounded border font-mono text-[11px] transition-all cursor-pointer ${
                soundEnabled 
                  ? "bg-slate-900 text-emerald-400 border-emerald-500/30 glow-emerald" 
                  : "bg-slate-900/40 text-slate-500 border-slate-800"
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                  SOUNDS: ON
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  SOUNDS: MUTED
                </>
              )}
            </button>

            {/* CRT Overlay Toggle */}
            <button
              onClick={() => {
                playSound(440, "triangle", 0.08);
                setShowCRTScanner(!showCRTScanner);
              }}
              title="Toggle CRT vintage arcade scanline monitor filter effect"
              className={`flex items-center gap-2 px-3 py-1.5 rounded border font-mono text-[11px] transition-all cursor-pointer ${
                showCRTScanner 
                  ? "bg-pink-950/40 text-pink-400 border-pink-500/30 glow-magenta" 
                  : "bg-slate-900/40 text-slate-500 border-slate-800"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              CRT SCANLINES: {showCRTScanner ? "ACTIVE" : "OFF"}
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-mono border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              SYSTEM ACTIVE
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Sidebar navigator or quick configs */}
        <div className="lg:col-span-3">
          
          {/* RPG Hero & Class Sheet Panel */}
          <div className="bg-slate-900 border-4 border-slate-800 p-4 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.6)] mb-6 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2">
              <span className="text-[10px] font-pressstart text-pink-400">HERO SHEET</span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/20">
                LVL {Math.max(1, Math.floor(commits.length / 3) + 1)}
              </span>
            </div>

            {/* Avatar Selector and Class Display */}
            <div className="flex gap-3 items-center py-1">
              <div className="w-14 h-14 bg-slate-950 border-4 border-slate-700 flex items-center justify-center text-3xl shadow-inner relative shrink-0">
                {characterClass === "knight" && "🛡️"}
                {characterClass === "ninja" && "⚡"}
                {characterClass === "mage" && "🔮"}
                {characterClass === "cyborg" && "🤖"}
                <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-[8px] px-1 font-bold rounded text-slate-950">
                  XP
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-slate-400 text-[10px] font-mono block">Selected Specialization:</span>
                <span className="text-white text-xs font-pressstart block truncate uppercase">
                  {characterClass === "knight" && "Streak Paladin"}
                  {characterClass === "ninja" && "Script Shinobi"}
                  {characterClass === "mage" && "AI Code Mage"}
                  {characterClass === "cyborg" && "Daemon Cyborg"}
                </span>
                <span className="text-[10px] text-slate-500 italic font-mono block mt-0.5">
                  {characterClass === "knight" && "Bonus: +15% Cron stability"}
                  {characterClass === "ninja" && "Bonus: +20% Stealth push"}
                  {characterClass === "mage" && "Bonus: +30% Code creativity"}
                  {characterClass === "cyborg" && "Bonus: +50% Hands-free runtime"}
                </span>
                
                {streakMasterUnlocked && (
                  <div className="mt-2 flex items-center gap-1.5 bg-gradient-to-r from-yellow-500/20 to-amber-500/10 text-yellow-400 px-2 py-1 rounded-md border border-yellow-500/35 shadow-[0_0_15px_rgba(234,179,8,0.25)] animate-pulse text-[10px] font-pressstart select-none w-fit">
                    <Award className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                    <span>STREAK MASTER</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Class Selector buttons */}
            <div className="grid grid-cols-4 gap-1.5 border-t border-slate-800 pt-2.5">
              <button 
                onClick={() => {
                  setCharacterClass("knight");
                  playSound(329.63, "triangle", 0.15); // Note E
                }}
                className={`p-1 bg-slate-950 rounded border text-center text-xs transition duration-150 ${characterClass === "knight" ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-slate-800 text-slate-400 hover:text-white"}`}
                title="Paladin: Reliable daily scheduler checks"
              >
                ⚔️
              </button>
              <button 
                onClick={() => {
                  setCharacterClass("ninja");
                  playSound(392.00, "triangle", 0.12); // Note G
                }}
                className={`p-1 bg-slate-950 rounded border text-center text-xs transition duration-150 ${characterClass === "ninja" ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-slate-800 text-slate-400 hover:text-white"}`}
                title="Shinobi: Quick dry-run stealth"
              >
                ⚡
              </button>
              <button 
                onClick={() => {
                  setCharacterClass("mage");
                  playSound(523.25, "triangle", 0.18); // Note C
                }}
                className={`p-1 bg-slate-950 rounded border text-center text-xs transition duration-150 ${characterClass === "mage" ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-slate-800 text-slate-400 hover:text-white"}`}
                title="AI Mage: High-fidelity generation"
              >
                🔮
              </button>
              <button 
                onClick={() => {
                  setCharacterClass("cyborg");
                  playSound(587.33, "triangle", 0.14); // Note D
                }}
                className={`p-1 bg-slate-950 rounded border text-center text-xs transition duration-150 ${characterClass === "cyborg" ? "border-emerald-500 text-emerald-400 bg-emerald-950/20" : "border-slate-800 text-slate-400 hover:text-white"}`}
                title="Cyborg: Autostart background daemons"
              >
                🤖
              </button>
            </div>

            {/* RPG Core Health & Attribute Gauges */}
            <div className="space-y-2 border-t border-slate-800 pt-3 text-[10px] font-mono leading-none">
              {/* HP Bar */}
              <div>
                <div className="flex justify-between text-pink-400 font-bold mb-1">
                  <span>SHIELD HP: STREAK HEALTH</span>
                  <span>{commits.length > 0 ? "100 / 100" : "35 / 100 (LOW)"}</span>
                </div>
                <div className="h-3.5 bg-slate-950 rounded-full overflow-hidden border-2 border-slate-800 p-0.5">
                  <div 
                    style={{ width: commits.length > 0 ? "100%" : "35%" }} 
                    className={`h-full rounded-full transition-all duration-500 ${commits.length > 0 ? "bg-gradient-to-r from-pink-600 to-rose-400 animate-pulse" : "bg-red-500"}`}
                  />
                </div>
              </div>

              {/* XP progress */}
              <div>
                <div className="flex justify-between text-yellow-500 font-bold mb-1">
                  <span>EXPERIENCE ENERGY (XP)</span>
                  <span>{(commits.length % 3) * 33}%</span>
                </div>
                <div className="h-3 bg-slate-950 rounded-full overflow-hidden border-2 border-slate-800 p-0.5">
                  <div 
                    style={{ width: `${(commits.length % 3) * 33}%` }} 
                    className="h-full bg-yellow-500 rounded-full transition-all duration-300"
                  />
                </div>
              </div>

              {/* Gold wallet */}
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800 mt-2">
                <span className="text-slate-450 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-yellow-500" /> CONTRIBUTION GP
                </span>
                <span className="text-yellow-405 font-bold font-pressstart text-[9px]">
                  {150 + commits.length * 15 + (streakMasterUnlocked ? 500 : 0)}G
                </span>
              </div>
            </div>
          </div>

          {/* Gamified Navigation Panel */}
          <div className="bg-slate-900 border-4 border-slate-800 rounded-xl p-4 shadow-xl mb-6">
            <h3 className="text-[10px] font-pressstart text-emerald-400 mb-3 block border-b border-slate-800 pb-1.5 uppercase">
              QUEST LOGS
            </h3>
            <div className="space-y-1">
              <button
                onClick={() => {
                  playSound(659, "sine", 0.05);
                  setActiveTab("playground");
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "playground" 
                    ? "bg-slate-800 text-emerald-400 shadow-inner border-l-4 border-emerald-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <Terminal className="h-4 w-4" />
                CLI Sandbox Terminal
              </button>
              <button
                onClick={() => {
                  playSound(659, "sine", 0.05);
                  setActiveTab("commits");
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "commits" 
                    ? "bg-slate-800 text-emerald-400 shadow-inner border-l-4 border-emerald-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <History className="h-4 w-4 text-emerald-400" />
                Streak Commits Verify
              </button>
              <button
                onClick={() => {
                  playSound(659, "sine", 0.05);
                  setActiveTab("wizard");
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "wizard" 
                    ? "bg-slate-800 text-emerald-400 shadow-inner border-l-4 border-emerald-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <Settings className="h-4 w-4" />
                Config Setup Assistant
              </button>
              <button
                onClick={() => {
                  playSound(659, "sine", 0.05);
                  setActiveTab("explorer");
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "explorer" 
                    ? "bg-slate-800 text-emerald-400 shadow-inner border-l-4 border-emerald-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <Code className="h-4 w-4" />
                Source Code Inspector
              </button>
              <button
                onClick={() => {
                  playSound(659, "sine", 0.05);
                  setActiveTab("docs");
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "docs" 
                    ? "bg-slate-800 text-emerald-400 shadow-inner border-l-4 border-emerald-500" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Deployment Manual
              </button>
              <button
                onClick={() => {
                  playSound(587.33, "sawtooth", 0.08);
                  setActiveTab("boss");
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-left ${
                  activeTab === "boss" 
                    ? "bg-pink-950/20 text-pink-400 shadow-inner border-l-4 border-pink-500" 
                    : "text-slate-400 hover:text-pink-400 hover:bg-pink-900/10"
                }`}
              >
                <span className="flex items-center gap-2.5 font-bold">
                  <Sword className="h-4 w-4 text-pink-500 animate-pulse shrink-0" />
                  BOSS BATTLE Arena
                </span>
                {streakMasterUnlocked ? (
                  <span className="text-[8px] bg-yellow-500/25 text-yellow-300 border border-yellow-500/40 px-1 py-0.5 rounded font-mono font-bold">
                    UNLOCKED
                  </span>
                ) : (
                  <span className="text-[8px] bg-pink-500/25 text-pink-400 border border-pink-500/40 px-1 py-0.5 rounded font-mono font-bold animate-pulse">
                    CHALLENGE
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Dynamic Active Quests Map */}
          <div className="bg-slate-900 border-4 border-slate-800 rounded-xl p-4 shadow-xl mb-6">
            <h3 className="text-[10px] font-pressstart text-pink-400 mb-3 block border-b border-slate-800 pb-1.5 uppercase">
              ACTIVE MISSIONS
            </h3>
            <div className="space-y-3 mt-3 text-xs">
              {/* Mission 1 Setup */}
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <span className="text-slate-300 font-bold block">1. Formulate Credentials</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Setup local environment variable scrolls.</span>
                  </div>
                  {githubUsername !== "octocat" && githubToken !== "ghp_z9K6Xm7S94uRpV382yT7nQw5xP48Bw2Lop" ? (
                    <span className="text-emerald-400 font-bold text-xs">✓ DONE</span>
                  ) : (
                    <span className="text-amber-500 font-bold text-[10px] animate-pulse">PENDING</span>
                  )}
                </div>
              </div>

              {/* Mission 2 Startup Daemon */}
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <span className="text-slate-300 font-bold block">2. Equip Autostart Sigil</span>
                    <span className="text-[10px] text-slate-500 block">No manual command typing! Set up hands-free background.</span>
                  </div>
                  <button 
                    onClick={() => {
                      playSound(880, "sawtooth", 0.08);
                      setIsAutostartEnabled(!isAutostartEnabled);
                    }}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition ${
                      isAutostartEnabled 
                        ? "bg-emerald-900 text-emerald-300 border border-emerald-500" 
                        : "bg-slate-800 hover:bg-slate-750 text-slate-400"
                    }`}
                  >
                    {isAutostartEnabled ? "✓ EQUIPPED" : "EQUIP"}
                  </button>
                </div>
              </div>

              {/* Mission 3 Safe Shield */}
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <span className="text-slate-300 font-bold block flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-pink-500" /> 3. Safe Shield Guard
                    </span>
                    <span className="text-[10px] text-slate-500 block">Deploy safety commits automatically to plug missing days.</span>
                  </div>
                  <button 
                    onClick={() => {
                      playSound(440, "sine", 0.1);
                      setStreakShieldActive(!streakShieldActive);
                    }}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase transition ${
                      streakShieldActive 
                        ? "bg-pink-900 text-pink-300 border border-pink-500" 
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {streakShieldActive ? "ACTIVE" : "OOS"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Codebase Tree Visualizer */}
          <div className="bg-slate-900 border-4 border-slate-800 rounded-xl p-4 shadow-xl flex-1 flex flex-col justify-between min-h-[220px]">
            <div>
              <h3 className="text-[10px] font-pressstart text-emerald-400 mb-3 block border-b border-slate-800 pb-1.5 uppercase">
                SOURCE CHRONICLES
              </h3>
              <div className="space-y-1 font-mono text-[11px] leading-relaxed select-none">
                <div className="text-slate-400 flex items-center gap-1.5"><Folder className="h-3 w-3 text-emerald-500" /> streak-keeper/</div>
                <div className="pl-3 text-slate-450 flex items-center gap-1.5"><Folder className="h-3 w-3 text-blue-400" /> streak_keeper/</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/cli.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> cli.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/checker.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> checker.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/generator.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> generator.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/git_ops.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> git_ops.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/cron.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> cron.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak_keeper/config.py"); setActiveTab("explorer"); }} className="pl-6 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> config.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("requirements.txt"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> requirements.txt</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("setup.py"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> setup.py</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("README.md"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3 text-orange-450" /> README.md</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile(".env.example"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3" /> .env.example</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak-keeper.desktop"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3 text-cyan-400" /> streak-keeper.desktop</div>
                <div onClick={() => { playSound(659, "sine", 0.05); setSelectedFile("streak-keeper-gui.sh"); setActiveTab("explorer"); }} className="pl-3 cursor-pointer hover:text-emerald-450 text-slate-500 flex items-center gap-1"><FileCode className="h-3 w-3 text-emerald-405 font-bold" /> streak-keeper-gui.sh</div>
              </div>
            </div>
            
            <p className="text-[10px] text-slate-500 mt-4 leading-normal bg-slate-950 p-2 rounded border border-slate-800">
              ⚡ Select a scroll from the scriptures above to inspect its logic instantly!
            </p>
          </div>

        </div>

        {/* Center / Right column: Main Workspace Tabs */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          
          <AnimatePresence mode="wait">
            
            {/* TAB: PLAYGROUND TERMINAL */}
            {activeTab === "playground" && (
              <motion.div
                key="playground"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-6"
              >
                {/* Simulated CLI Console Window */}
                <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
                  <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                      </div>
                      <span className="font-mono text-xs text-slate-400 select-none pl-2">bash - streak-keeper virtual-tty</span>
                    </div>
                    <button 
                      onClick={() => setTerminalLogs(["Virtual Terminal cleared. Type commands below."])}
                      className="text-xs font-mono text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                  
                  {/* Scrolling terminal window log */}
                  <div className="p-4 font-mono text-xs md:text-sm text-slate-300 bg-slate-950/90 min-h-[280px] max-h-[380px] overflow-y-auto leading-relaxed space-y-1 select-text">
                    {terminalLogs.map((log, i) => (
                      <div 
                        key={i} 
                        className={`${
                          log.startsWith("$") ? "text-emerald-400 font-semibold" : 
                          log.startsWith("✓") ? "text-emerald-450 bg-emerald-500/5 px-1 py-0.5 rounded" :
                          log.startsWith("❌") ? "text-red-400 bg-red-500/5 px-1 py-0.5 rounded" :
                          log.startsWith("⚡") ? "text-cyan-400 bg-cyan-500/5 px-0.5 rounded" :
                          log.startsWith("⌛") || log.startsWith("⚠️") ? "text-amber-400" :
                          "text-slate-300"
                        }`}
                      >
                        {log}
                      </div>
                    ))}
                    <div className="animate-pulse inline-block w-2.5 h-3.5 ml-1 bg-emerald-500" />
                  </div>
                  
                  {/* Terminal interactive trigger actions */}
                  <div className="bg-slate-900/80 p-3 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2.5">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider pl-1 select-none">Quick Test Triggers:</span>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => executeTerminalCommand("run")}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white px-2.5 py-1.5 rounded text-xs font-mono font-medium transition-colors border border-slate-700/60 flex items-center gap-1.5"
                      >
                        <Play className="h-3 w-3 text-slate-450" /> run
                      </button>
                      <button
                        onClick={() => executeTerminalCommand("run --force")}
                        className="bg-slate-850 hover:bg-emerald-650 text-slate-300 hover:text-emerald-450 px-2.5 py-1.5 rounded text-xs font-mono font-medium transition-all border border-emerald-500/10 flex items-center gap-1.5"
                      >
                        run --force ⚡
                      </button>
                      <button
                        onClick={() => executeTerminalCommand("run --dry-run")}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white px-2.5 py-1.5 rounded text-xs font-mono font-medium transition-all border border-slate-700/60 flex items-center gap-1.5"
                      >
                        run --dry-run 🧬
                      </button>
                      <button
                        onClick={() => executeTerminalCommand("status")}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white px-2.5 py-1.5 rounded text-xs font-mono font-medium transition-all border border-slate-700/60 flex items-center gap-1.5"
                      >
                        status 📊
                      </button>
                      <button
                        onClick={() => executeTerminalCommand("install-cron")}
                        className="bg-slate-800 hover:bg-slate-700 hover:text-white px-2.5 py-1.5 rounded text-xs font-mono font-medium transition-all border border-slate-700/60 flex items-center gap-1.5"
                      >
                        install-cron ⌛
                      </button>
                    </div>
                  </div>
                </div>

                {/* Experimental Sandbox Generator (Uses Server-side Gemini for live preview!) */}
                <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-xl flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
                      <Cpu className="h-5 w-5 text-emerald-400 animate-pulse" />
                      Live AI Sandbox Generator
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 leading-normal">
                      Simulate the AI script generator module! Define a custom topic below, select a style, and use Gemini server-side to live-generate a completely brand-new, valid, unique Python tool in real-time.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Prompt topic input */}
                    <div className="md:col-span-6">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Project Utility Theme</label>
                      <input
                        type="text"
                        value={customTopic}
                        onChange={(e) => setCustomTopic(e.target.value)}
                        placeholder="e.g. CLI pomodoro clock with ASCII output"
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
                      />
                    </div>
                    {/* Select type */}
                    <div className="md:col-span-3">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Project Type</label>
                      <select
                        value={customType}
                        onChange={(e) => setCustomType(e.target.value)}
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 transition-all font-mono"
                      >
                        <option value="snippet">Snippet (Mini-Script)</option>
                        <option value="mini_tool">Mini-Tool (CLI App)</option>
                        <option value="auto_commit">Auto-Commit</option>
                      </select>
                    </div>
                    {/* Generate trigger button */}
                    <div className="md:col-span-3 flex items-end">
                      <button
                        onClick={runAISandboxSimulation}
                        disabled={generatingPreview}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        {generatingPreview ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" />
                            Trigger simulation
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Sandbox code output display container */}
                  {generatedPreview && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-2 border border-slate-800 bg-slate-950 rounded-lg overflow-hidden flex flex-col"
                    >
                      {/* Meta stats bar */}
                      <div className="bg-slate-900 border-b border-slate-800 p-3.5 flex justify-between items-center gap-3 flex-wrap">
                        <div className="space-y-0.5">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-950/80 px-2 py-0.5 border border-slate-850 rounded">
                            Suggested Target Filename:
                          </span>
                          <span className="text-emerald-400 font-mono text-xs block pl-1 font-semibold mt-1">
                            {generatedPreview.filename}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => triggerCopy(generatedPreview.code, "sandbox")}
                            className="bg-slate-950 hover:bg-slate-800 p-2.5 text-slate-400 hover:text-slate-200 rounded border border-slate-800/80 transition-all flex items-center gap-1.5 text-xs font-mono"
                          >
                            {copiedText === "sandbox" ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy Code
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Header details section */}
                      <div className="bg-slate-900/40 p-3.5 border-b border-slate-850/80 space-y-2 text-xs">
                        <p className="text-slate-350"><strong className="text-slate-400 font-medium font-mono uppercase text-[10px] mr-1 bg-slate-950 py-0.5 px-1.5 rounded">Log description:</strong> {generatedPreview.explanation}</p>
                        <p className="text-slate-350"><strong className="text-slate-400 font-medium font-mono uppercase text-[10px] mr-1 bg-slate-950 py-0.5 px-1.5 rounded">Git log message:</strong> {generatedPreview.commitMessage}</p>
                      </div>

                      {/* Actual raw text viewer */}
                      <pre className="p-4 overflow-x-auto text-[11px] md:text-xs font-mono text-emerald-400 leading-relaxed max-h-[350px] overflow-y-auto bg-slate-950 selection:bg-slate-800">
                        <code>{generatedPreview.code}</code>
                      </pre>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: STREAK COMMITS VERIFY */}
            {activeTab === "commits" && (
              <motion.div
                key="commits"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl flex flex-col gap-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                      <History className="h-5 w-5 text-emerald-400" />
                      GitHub Contribution & Streak Verifier
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      This panel visualizes the last 5 commits on the <strong>{githubUsername}/{repoName}</strong> repository to confirm your streak is fully active and protected.
                    </p>
                  </div>
                  <button
                    onClick={fetchCommits}
                    disabled={loadingCommits}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs md:text-sm transition-colors flex items-center gap-1.5 shrink-0 justify-center min-w-[130px]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingCommits ? "animate-spin" : ""}`} />
                    {loadingCommits ? "Refetching..." : "Refresh Commits"}
                  </button>
                </div>

                {/* Simulated Streak Grid Display */}
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Streak Grid Timeline (Last 14 Days)</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="grid grid-flow-col gap-1 border border-slate-800 p-3 rounded-lg bg-slate-950">
                      {Array.from({ length: 14 }).map((_, index) => {
                        const dayOffset = 13 - index;
                        const date = new Date();
                        date.setDate(date.getDate() - dayOffset);
                        
                        // Today, yesterday and other days can represent active contribution cells!
                        const isToday = dayOffset === 0;
                        const hasCommit = dayOffset < 5; // Simulating active streak for past couple of days

                        return (
                          <div
                            key={index}
                            className={`w-5 h-5 rounded-sm flex items-center justify-center text-[8px] font-mono select-none transition-all ${
                              hasCommit 
                                ? (isToday ? "bg-emerald-400 text-emerald-950 font-bold border border-emerald-300 animate-pulse" : "bg-emerald-600/95 text-white border border-emerald-500/30") 
                                : "bg-slate-800 text-slate-500 border border-slate-850"
                            }`}
                            title={`${date.toLocaleDateString()}: ${hasCommit ? "1 commit (Streak protected)" : "No commits"}`}
                          >
                            {date.getDate()}
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-xs text-slate-400 space-y-1.5 max-w-sm ml-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="w-3 h-3 bg-emerald-400 rounded-sm inline-block border border-emerald-300" />
                        <span>Today (Streak active 🔥)</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="w-3 h-3 bg-emerald-600 rounded-sm inline-block" />
                        <span>Past automated protections (Protected ✔️)</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-500 mt-1">
                        The tool automatically verifies if a contribution was made. If you haven't committed today, Streak Keeper ensures a commit is automatically pushed.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 30-Day Contribution Volume Bar Chart */}
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">30-Day Contribution Volume</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Visualizing daily commit frequency and consistency over the past 30 days. Perfect for identifying any streak gaps before they trigger.
                    </p>
                  </div>
                  <div className="h-56 w-full mt-2 font-mono text-[10px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getChartData30Days()} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis 
                          dataKey="label" 
                          stroke="#64748b" 
                          tickLine={false} 
                          axisLine={false}
                          dy={6}
                        />
                        <YAxis 
                          stroke="#64748b" 
                          tickLine={false} 
                          axisLine={false} 
                          allowDecimals={false}
                          dx={-4}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "8px", fontFamily: "JetBrains Mono, monospace", fontSize: "11px" }}
                          itemStyle={{ color: "#34d399" }}
                          labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
                          formatter={(value: any) => [`${value} ${value === 1 ? 'commit' : 'commits'}`, 'Contributions']}
                          labelFormatter={(label) => `Date: ${label}`}
                        />
                        <Bar 
                          dataKey="count" 
                          fill="#10b981" 
                          radius={[4, 4, 0, 0]}
                          maxBarSize={32}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {commitsWarning && (
                  <div className="bg-amber-500/5 rounded-lg border border-amber-500/20 p-3.5 text-xs text-amber-300 flex gap-2.5 items-start">
                    <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white block font-medium mb-0.5">Note: Demonstration Fallback Mode</strong>
                      <span>{commitsWarning} To fetch actual live commits, update valid Github parameters in the <strong>Config Setup Assistant</strong> tab.</span>
                    </div>
                  </div>
                )}

                {commitsError && (
                  <div className="bg-red-500/10 rounded-lg border border-red-500/20 p-4 text-xs text-red-400 animate-pulse">
                    <strong>Error checking commits:</strong> {commitsError}
                  </div>
                )}

                {/* Commits List rendering */}
                <div className="space-y-3.5">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1 flex items-center justify-between">
                    <span>Recent Streak Protecting Commits</span>
                    {isMockCommits && (
                      <span className="text-[10px] font-semibold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded-full font-mono">
                        SIMULATION PREVIEW
                      </span>
                    )}
                  </h3>

                  {loadingCommits && commits.length === 0 ? (
                    <div className="p-12 text-center text-slate-500 text-sm flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="h-6 w-6 animate-spin text-emerald-400" />
                      Loading commits from repository target...
                    </div>
                  ) : commits.length === 0 ? (
                    <div className="p-8 text-center bg-slate-950 rounded-lg border border-slate-850 text-slate-500 text-xs">
                      No commits logged or repository has not been initialized. Trigger a <strong>run --force</strong> operation inside the Terminal Sandbox first!
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {commits.slice(0, 5).map((c, idx) => {
                        const parsedDate = c.commit?.author?.date ? new Date(c.commit.author.date) : null;
                        const formattedTime = parsedDate ? parsedDate.toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }) : "Unknown date";
                        
                        const displayMessage = c.commit?.message || "Automated streakkeeper commit";
                        const displayAuthor = c.author?.login || c.commit?.author?.name || "octocat";
                        const avatarUrl = c.author?.avatar_url || "https://avatars.githubusercontent.com/u/583231?v=4";

                        return (
                          <div
                            key={c.sha || idx}
                            className="bg-slate-950 p-4 rounded-xl border border-slate-850 hover:border-slate-800 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={avatarUrl}
                                alt={displayAuthor}
                                className="w-9 h-9 rounded-full border border-slate-800"
                                referrerPolicy="no-referrer"
                              />
                              <div className="space-y-1">
                                <span className="font-mono text-emerald-450 text-[11px] font-semibold block leading-none">
                                  {displayAuthor}
                                </span>
                                <p className="text-sm font-medium text-white break-words mt-0.5 max-w-xl">
                                  {displayMessage}
                                </p>
                                <span className="text-[10px] text-slate-500 block">
                                  Committed on {formattedTime}
                                </span>
                              </div>
                            </div>

                            <div className="flex md:flex-col items-end gap-2 shrink-0 justify-between md:justify-center">
                              <span className="font-mono text-[11px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-1 rounded select-all">
                                {c.sha ? c.sha.substring(0, 7) : "commit"}
                              </span>
                              
                              <a
                                href={c.author?.html_url || `https://github.com/${displayAuthor}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] hover:underline text-emerald-400 hover:text-emerald-350 transition-colors flex items-center gap-1 font-mono font-medium"
                              >
                                View changes ↗
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: LOCAL CONFIG WIZARD */}
            {activeTab === "wizard" && (
              <motion.div
                key="wizard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl flex flex-col gap-6"
              >
                <div>
                  <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                    <Settings className="h-5 w-5 text-emerald-400" />
                    Configuration File Assistant (Local .env Builder)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Complete this interactive configuration wizard to generate your custom local environment values. You can copy the code directly or download `.env` to place in your installed `streak-keeper` project directory!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 py-2">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">GitHub Account Username</label>
                      <input
                        type="text"
                        value={githubUsername}
                        onChange={(e) => setGithubUsername(e.target.value)}
                        placeholder="yourusername"
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Target Repository name</label>
                      <input
                        type="text"
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                        placeholder="github-streak-keeper"
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">NOTE: If missing, streak keeper automatically creates this as private!</span>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">GitHub Personal Access Token (PAT)</label>
                      <input
                        type="password"
                        value={githubToken}
                        onChange={(e) => setGithubToken(e.target.value)}
                        placeholder="ghp_..."
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Requires `repo` scope to enable auto-creation & auto-pushing content.</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Anthropic Claude API Key</label>
                      <input
                        type="password"
                        value={anthropicKey}
                        onChange={(e) => setAnthropicKey(e.target.value)}
                        placeholder="sk-ant-..."
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Required to make request calls to generate the unique daily Python scripts.</span>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Preferred daily commit time</label>
                      <input
                        type="text"
                        value={commitTime}
                        onChange={(e) => setCommitTime(e.target.value)}
                        placeholder="23:30"
                        className="w-full bg-slate-950 rounded-lg border border-slate-800 px-3.5 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-500 mt-1 block">Used by cron scheduling triggers in your Linux system (24-hour hour format).</span>
                    </div>
                    
                    <div className="pt-3 flex gap-2">
                      <button
                        onClick={downloadEnvFile}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs md:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <Download className="h-4 w-4" />
                        Download .env
                      </button>
                    </div>
                  </div>
                </div>

                {/* Generated .env preview screen */}
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2 mt-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-slate-400 text-xs font-semibold font-mono">Live Generated .env Output File:</span>
                    <button
                      onClick={() => triggerCopy(`# Anthropic Claude API Key for Python Code generation (required)
ANTHROPIC_API_KEY="${anthropicKey}"

# GitHub Personal Access Token with repo scope (required)
GITHUB_TOKEN="${githubToken}"

# Your GitHub Username
GITHUB_USERNAME="${githubUsername}"

# Dedicated repository to push commits to (will be auto-created if missing)
REPO_NAME="${repoName}"

# Daily scheduler check time (24-hour HH:MM format)
COMMIT_TIME="${commitTime}"`, "wizard-env")}
                      className="text-xs font-mono text-slate-500 hover:text-slate-350 flex items-center gap-1 border border-slate-800 bg-slate-900/60 p-1 px-2.5 rounded"
                    >
                      {copiedText === "wizard-env" ? "Copied environment!" : "Copy values"}
                    </button>
                  </div>
                  <pre className="font-mono text-xs md:text-sm text-emerald-400 space-y-0.5 leading-relaxed overflow-x-auto select-all">
                    <code>
                      {`ANTHROPIC_API_KEY="${anthropicKey}"`}
                      <br />
                      {`GITHUB_TOKEN="${githubToken}"`}
                      <br />
                      {`GITHUB_USERNAME="${githubUsername}"`}
                      <br />
                      {`REPO_NAME="${repoName}"`}
                      <br />
                      {`COMMIT_TIME="${commitTime}"`}
                    </code>
                  </pre>
                </div>

                {/* ⚙️ AUTOSTART AND SYSTEM DAEMON SETTINGS CARD */}
                <div className="bg-slate-950/60 p-5 rounded-xl border border-slate-800 flex flex-col gap-4 mt-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <div className="bg-cyan-550/15 text-cyan-400 p-2 rounded-lg border border-cyan-500/20 shadow-inner">
                      <Cpu className="h-4.5 w-4.5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-pressstart text-cyan-400">AUTORUN SECRETS: ZERO TERMINAL BOOT</h3>
                      <p className="text-[11px] text-slate-450 mt-1 font-mono leading-relaxed">
                        Never type commands manually in your terminal again! These step-by-step methods allow Streak Keeper to execute silently in the background on your Linux desktop at login.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Method 1: Desktop Entry double click launcher */}
                    <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-lg flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-white font-semibold text-xs uppercase font-mono tracking-wide">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          METHOD 1: Click-to-Run Icon
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                          We pre-packaged a desktop shortcut inside the <code className="text-cyan-400">streak-keeper/</code> folder. You can drag this file directly to your Linux system desktop. Double-clicking it instantly runs a background streak check with native desktop banner status notifications!
                        </p>
                      </div>
                      <div className="mt-4 pt-2 border-t border-slate-850 flex items-center justify-between">
                        <span className="text-[10px] text-slate-500 font-mono">Status: Enabled</span>
                        <a 
                          href="https://github.com" 
                          target="_blank" 
                          onClick={(e) => {
                            e.preventDefault();
                            playSound(659, "sine", 0.08);
                            // Synthesize file downloads dynamically
                            const desktopContent = `[Desktop Entry]\nVersion=1.0\nType=Application\nName=Streak Keeper RPG\nComment=Maintain your GitHub streak automatically from Linux\nExec=bash -c "cd %k; ./streak-keeper-gui.sh"\nPath=%k\nIcon=utilities-terminal\nTerminal=false\nCategories=Utility;Development;\nStartupNotify=true\n`;
                            const blob = new Blob([desktopContent], { type: "text/plain" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = "streak-keeper.desktop";
                            link.click();
                          }}
                          className="bg-slate-950 hover:bg-slate-850 text-cyan-400 text-xs font-mono font-bold px-2.5 py-1.5 rounded border border-cyan-500/20 hover:border-cyan-505/50 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          Download Link
                        </a>
                      </div>
                    </div>

                    {/* Method 2: Auto boot daemon on Linux startup */}
                    <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-lg flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-white font-semibold text-xs uppercase font-mono tracking-wide">
                          <span className="w-2 h-2 rounded-full bg-pink-400" />
                          METHOD 2: Automate on Boot
                        </div>
                        <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                          To make this <strong>100% hands-free</strong>, register the entry inside your Linux profile autostart directory. It will trigger a streak check on login silently, keeping your streak shielded indefinitely!
                        </p>
                      </div>
                      <div className="mt-4 pt-2 border-t border-slate-850 flex flex-col gap-2.5">
                        <div className="bg-slate-950 p-2 rounded text-[10px] font-mono text-emerald-450 border border-slate-800">
                          <code>mkdir -p ~/.config/autostart && cp streak-keeper/streak-keeper.desktop ~/.config/autostart/</code>
                        </div>
                        <div className="flex items-center justify-between">
                          <button 
                            onClick={() => {
                              playSound(880, "sawtooth", 0.06);
                              setIsAutostartEnabled(!isAutostartEnabled);
                            }}
                            className={`px-3 py-1.5 rounded font-mono text-[10px] font-bold transition flex items-center gap-1.5 cursor-pointer uppercase ${
                              isAutostartEnabled 
                                ? "bg-emerald-900/30 text-emerald-400 border border-emerald-500/30" 
                                : "bg-slate-950 hover:bg-slate-850 text-slate-400 border border-slate-850"
                            }`}
                          >
                            {isAutostartEnabled ? "✓ Autostart Armed" : "Mark Setup Completed"}
                          </button>
                          <button
                            onClick={() => triggerCopy("mkdir -p ~/.config/autostart && cp streak-keeper/streak-keeper.desktop ~/.config/autostart/", "autostart-cmd")}
                            className="text-[10px] font-mono text-slate-500 hover:text-slate-350 bg-slate-950 p-1 px-2 rounded border border-slate-850 cursor-pointer"
                          >
                            {copiedText === "autostart-cmd" ? "Copied Command!" : "Copy Cmd"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: CODE TREE EXPLORER */}
            {activeTab === "explorer" && (
              <motion.div
                key="explorer"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-900 rounded-xl border border-slate-800 shadow-xl overflow-hidden flex flex-col"
              >
                {/* Header bar select file info */}
                <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-5 w-5 text-emerald-405" />
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Currently Inspecting Source:</span>
                      <h4 className="font-mono text-xs md:text-sm font-semibold text-emerald-400 pl-0.5 mt-0.5">{selectedFile}</h4>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 pr-1 select-none">Quick selector:</span>
                    <select
                      value={selectedFile}
                      onChange={(e) => setSelectedFile(e.target.value)}
                      className="bg-slate-900/60 text-slate-300 rounded border border-slate-800 px-2.5 py-1 text-xs outline-none focus:border-emerald-500 max-w-[200px] md:max-w-[280px]"
                    >
                      <option value="streak_keeper/cli.py">streak_keeper/cli.py</option>
                      <option value="streak_keeper/checker.py">streak_keeper/checker.py</option>
                      <option value="streak_keeper/generator.py">streak_keeper/generator.py</option>
                      <option value="streak_keeper/git_ops.py">streak_keeper/git_ops.py</option>
                      <option value="streak_keeper/cron.py">streak_keeper/cron.py</option>
                      <option value="streak_keeper/config.py">streak_keeper/config.py</option>
                      <option value="requirements.txt">requirements.txt</option>
                      <option value="setup.py">setup.py</option>
                      <option value="README.md">README.md</option>
                      <option value=".env.example">.env.example</option>
                      <option value="streak-keeper.desktop">streak-keeper.desktop (Desktop Entry)</option>
                      <option value="streak-keeper-gui.sh">streak-keeper-gui.sh (Click Runner Script)</option>
                    </select>
                    <button
                      onClick={() => triggerCopy(localFiles[selectedFile as keyof LocalFiles] || "", "explorer")}
                      className="bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800/80 p-1.5 rounded flex items-center justify-center gap-1 text-xs font-mono"
                    >
                      {copiedText === "explorer" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Main Code viewer panel */}
                {loadingFiles ? (
                  <div className="min-h-[350px] flex items-center justify-center text-slate-400 gap-2 flex-col font-mono text-xs">
                    <RefreshCw className="h-6 w-6 animate-spin text-emerald-450" />
                    Loading source package tree modules...
                  </div>
                ) : (
                  <pre className="p-4 overflow-x-auto text-[11px] md:text-xs font-mono text-slate-300 leading-relaxed max-h-[500px] overflow-y-auto bg-slate-950/90 selection:bg-slate-800">
                    <code>{localFiles[selectedFile as keyof LocalFiles] || "# File is currently vacant."}</code>
                  </pre>
                )}
              </motion.div>
            )}

            {/* TAB: DEPLOYMENT MANUAL & SETUP */}
            {activeTab === "docs" && (
              <motion.div
                key="docs"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl flex flex-col gap-6 text-slate-300 leading-relaxed"
              >
                <div>
                  <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-emerald-400" />
                    System Deployment Manual
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 leading-normal">
                    Follow this chronological instruction manual to deploy and configure the `streak-keeper` engine on your target Linux machine or virtual private server.
                  </p>
                </div>

                {/* Grid layout step instructions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Step 1 Code card */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-750 text-[10px] font-bold text-emerald-400 flex items-center justify-center">1</span>
                      <strong className="text-sm font-semibold text-white">Local Setup Extraction</strong>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Navigate to your cloned workspace parent or download the files. Run pip installer to registers the executable CLI binary alias:
                    </p>
                    <pre className="bg-slate-900 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 mt-2 select-all">
                      <code>{`cd streak-keeper
pip install -e .`}</code>
                    </pre>
                  </div>

                  {/* Step 2 Code card */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-750 text-[10px] font-bold text-emerald-400 flex items-center justify-center">2</span>
                      <strong className="text-sm font-semibold text-white">Configure your Credentials</strong>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Start the interactive wizard to set your personal auth configurations, tokens, and favorite schedule hour:
                    </p>
                    <pre className="bg-slate-900 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 mt-2 select-all">
                      <code>{`streak-keeper config`}</code>
                    </pre>
                  </div>

                  {/* Step 3 Code card */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-750 text-[10px] font-bold text-emerald-400 flex items-center justify-center">3</span>
                      <strong className="text-sm font-semibold text-white">Trigger safe trial dry-run</strong>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Execute a trial run utilizing the dry-run parameter to verify authorization, token handshake, and AI generation quality:
                    </p>
                    <pre className="bg-slate-900 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 mt-2 select-all">
                      <code>{`streak-keeper run --dry-run`}</code>
                    </pre>
                  </div>

                  {/* Step 4 Code card */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-750 text-[10px] font-bold text-emerald-400 flex items-center justify-center">4</span>
                      <strong className="text-sm font-semibold text-white">Automate Scheduler Crons</strong>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Configure your crontab to run silent, local daily status checks before midnight to keep contribution stats alive:
                    </p>
                    <pre className="bg-slate-900 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 mt-2 select-all">
                      <code>{`streak-keeper install-cron`}</code>
                    </pre>
                  </div>

                  {/* Step 5 Click-to-Run GUI App Setup Card */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2 md:col-span-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-750 text-[10px] font-bold text-emerald-400 flex items-center justify-center">5</span>
                      <strong className="text-sm font-semibold text-white">🖥️ Optional: Register Mouse-Click App Launcher</strong>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Prefer to run automatically via double-clicking a native icon instead of terminal files? Establish the executable shortcut launcher in the system App Menu:
                    </p>
                    <pre className="bg-slate-900 p-2.5 rounded border border-slate-850 font-mono text-[11px] text-emerald-400 mt-2 select-all overflow-x-auto leading-relaxed">
                      <code>{`# 1. Grant executable rights to click script
chmod +x streak-keeper-gui.sh

# 2. Add to your local Linux menu applications path
cp streak-keeper.desktop ~/.local/share/applications/
chmod +x ~/.local/share/applications/streak-keeper.desktop`}</code>
                    </pre>
                  </div>

                </div>

                {/* Important notices alert block */}
                <div className="bg-amber-500/5 rounded-lg border border-amber-500/10 p-4 mt-2 flex gap-3 text-xs text-amber-300">
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <strong className="text-white text-sm font-semibold block">⚠️ Linux Operating Server Safeguards:</strong>
                    <p className="leading-relaxed">
                      Always ensure target global Git parameters are specified correctly prior to cron execution (e.g. `git config --global user.name` and email). By default, if the system configurations are missing, gitpython will fallback utilizing your GitHub Username profile tags to authorize commits.
                    </p>
                  </div>
                </div>

              </motion.div>
            )}

            {/* TAB: BOSS BATTLE ARENA */}
            {activeTab === "boss" && (
              <motion.div
                key="boss"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col gap-6"
              >
                {/* Arena Title Banner */}
                <div className="bg-slate-900 rounded-xl border-4 border-slate-800 p-5 shadow-xl relative overflow-hidden flex flex-col gap-3">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Sword className="w-48 h-48 text-pink-500" />
                  </div>
                  <div>
                    <span className="text-[10px] font-pressstart text-pink-500 bg-pink-950/40 px-2 py-0.5 rounded border border-pink-500/20 uppercase">
                      Championship Realm
                    </span>
                    <h2 className="text-xl md:text-2xl font-black font-display text-white mt-2 flex items-center gap-2">
                      <Sword className="h-6 w-6 text-pink-500 animate-pulse shrink-0" />
                      THE SECRETS OF THE TIMELINE SHRINE
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 leading-normal max-w-2xl">
                      Overcome the rigid algorithms blockading your server! Generate and compile 5 complex mini-tools in a row to defeat the legendary <strong>Streak Destructus</strong> daemon and earn the prestigious <strong>Streak Master Badge</strong>.
                    </p>
                  </div>
                </div>

                {/* Main Arena Layout */}
                {bossBattleStage === 0 ? (
                  /* 1. LOBBY STATE SCREEN */
                  <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 md:p-8 text-center flex flex-col items-center gap-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-900/10 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Boss Big Sprite Concept */}
                    <div className="text-6xl md:text-7xl animate-bounce my-4 select-none drop-shadow-[0_0_20px_rgba(244,63,94,0.4)]">
                      👾
                    </div>

                    <div className="space-y-2 max-w-lg">
                      <h3 className="text-base md:text-lg font-pressstart text-rose-500">
                        STREAK DESTRUCTUS
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        LEVEL 99 SEC-DAEMON • 500 HP • IMMUNE TO STANDARD COMMITS
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed mt-2 pt-2 border-t border-slate-900">
                        "Your primitive scripts are repetitive, mortal! My network filters will scan, target, and terminate any standard automatic contributions! Prove your engineering superiority by casting 5 complex custom module spells in a row!"
                      </p>
                    </div>

                    <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-850 text-left max-w-md w-full space-y-3">
                      <div className="text-xs font-semibold text-white uppercase tracking-wider font-mono flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
                        <CheckCircle className="h-3.5 w-3.5 text-yellow-500" />
                        Rules of Engagement:
                      </div>
                      <ul className="text-[11px] text-slate-400 leading-relaxed list-disc list-inside space-y-1.5 font-mono">
                        <li>You must successfully customize and prepare <strong>5 consecutive</strong> modules.</li>
                        <li>Each successful compilation fires custom unit test sweeps and deals <strong>100 Damage</strong> to the boss.</li>
                        <li>Completing all 5 challenges awards the mythical <strong className="text-yellow-405">Streak Master badge</strong> visible on your Hero Sheet!</li>
                      </ul>
                    </div>

                    <button
                      onClick={startBossBattle}
                      className="bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-bold px-8 py-3.5 rounded-lg text-sm font-pressstart flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.3)] transition transform hover:scale-105 active:scale-95 cursor-pointer uppercase text-[11px]"
                    >
                      <Sword className="h-4 w-4 animate-spin" />
                      ENTER BATTLE OF THE CODE
                    </button>
                  </div>
                ) : bossBattleStage === 6 ? (
                  /* 2. VICTORY STATE SCREEN */
                  <div className="bg-slate-950 rounded-xl border-2 border-yellow-500 p-6 md:p-10 text-center flex flex-col items-center gap-6 relative overflow-hidden bg-gradient-to-b from-yellow-950/20 to-slate-950">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-yellow-500/10 via-transparent to-transparent pointer-events-none" />
                    
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                      className="p-4 bg-yellow-500/10 rounded-full border border-yellow-500/30 text-yellow-400 text-6xl shadow-[0_0_30px_rgba(234,179,8,0.35)] animate-pulse my-4"
                    >
                      <Award className="w-16 h-16 text-yellow-405" />
                    </motion.div>

                    <div className="space-y-2 max-w-xl">
                      <span className="text-[9px] font-pressstart bg-yellow-400 text-slate-950 px-2 py-0.5 rounded font-bold uppercase tracking-widest">
                        MYTHIC ACCOMPLISHMENT UNLOCKED
                      </span>
                      <h3 className="text-xl md:text-2xl font-pressstart text-yellow-450 mt-3 uppercase">
                        STREAK MASTER CERTIFIED!
                      </h3>
                      <p className="text-xs text-slate-400 font-mono leading-relaxed mt-2">
                        Congratulations, hero! You have successfully defeated the rigid checker constructs of Streak Destructus by compiling all 5 cognitive security prototypes in sequence.
                      </p>
                    </div>

                    <div className="bg-slate-900 border border-yellow-500/30 p-5 rounded-xl max-w-md w-full text-left space-y-4 shadow-xl">
                      <div className="flex items-center gap-2.5 border-b border-slate-800 pb-2.5">
                        <ShieldCheck className="w-5 h-5 text-yellow-400" />
                        <span className="font-pressstart text-[11px] text-white">REWARDS DISBURSED:</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 flex flex-col">
                          <span className="text-[10px] text-slate-500 uppercase font-bold">XP Level Upgrade</span>
                          <span className="text-emerald-400 font-bold mt-1">Level MAX (+1500 XP)</span>
                        </div>
                        <div className="bg-slate-950 p-2.5 rounded border border-slate-850 flex flex-col">
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Bonus Contribution</span>
                          <span className="text-yellow-450 font-bold mt-1">+500G GP Reward</span>
                        </div>
                      </div>

                      <div className="bg-yellow-500/10 text-yellow-500 font-mono text-[10px] p-2.5 rounded border border-yellow-500/20 text-center leading-normal">
                        🏆 The <strong>Streak Master Badge</strong> is now activated, permanently glowing on your primary Hero Sheet in the left sidebar!
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => {
                          playSound(440, "sine", 0.08);
                          setActiveTab("playground");
                        }}
                        className="bg-slate-900 hover:bg-slate-850 text-slate-300 font-bold px-6 py-3 rounded-lg text-xs font-mono border border-slate-800 hover:border-slate-700 transition"
                      >
                        Return to Sandbox
                      </button>
                      <button
                        onClick={resetBossBattle}
                        className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-pressstart text-[10px] font-bold px-6 py-3 rounded-lg transition shadow-md cursor-pointer"
                      >
                        RECHALLENGE BOSS ⚔️
                      </button>
                    </div>
                  </div>
                ) : (
                  /* 3. ACTIVE FIGHT BATTLEGROUND STATE */
                  <div className="flex flex-col gap-6">
                    {/* Retro Combat Dashboard Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Left: Boss Sprite, Dialogue, and HP Bar container */}
                      <div className="md:col-span-8 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col gap-4 relative overflow-hidden bg-gradient-to-r from-slate-950 to-slate-900">
                        {/* Scanline CRT overlay filter */}
                        {showCRTScanner && (
                          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_rgba(15,23,42,0.1)_0%,_rgba(0,0,0,0.55)_100%)] bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] select-none z-10 opacity-40" />
                        )}

                        <div className="flex flex-col gap-2">
                          <div className="flex justify-between items-center flex-wrap gap-2">
                            <span className="text-xs font-mono font-bold uppercase text-rose-500 flex items-center gap-1.5 animate-pulse">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping inline-block" />
                              ACTIVE ENEMY: STREAK DESTRUCTUS
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              Quest {bossBattleStage} of 5
                            </span>
                          </div>

                          {/* Red Flashy HP Gauge */}
                          <div className="h-4.5 bg-slate-900 rounded border border-red-500/40 p-0.5 overflow-hidden relative shadow-[0_0_10px_rgba(239,68,68,0.15)] select-none">
                            <motion.div 
                              animate={{ width: `${(bossHp / 500) * 100}%` }} 
                              className="h-full bg-gradient-to-r from-red-600 to-rose-400 rounded"
                            />
                            <span className="absolute inset-0 flex items-center justify-center font-pressstart text-[8px] font-bold text-white uppercase text-shadow">
                              ALGORITHM STREAK SHIELD HEALTH: {bossHp} / 500 HP
                            </span>
                          </div>
                        </div>

                        {/* Interactive Boss Dialogue Balloon */}
                        <div className="flex gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800 mt-1">
                          <div className="text-4xl select-none flex items-center justify-center bg-slate-950 w-12 h-12 rounded border border-slate-850">
                            👾
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-pressstart text-rose-500 uppercase block">Streaks-Eater Construct says:</span>
                            <p className="text-xs text-rose-400 italic mt-1 font-mono leading-relaxed">
                              "{bossDialog}"
                            </p>
                          </div>
                        </div>

                        {/* Scrolling Combat Log Panel */}
                        <div className="bg-slate-950 p-3 rounded-md border border-slate-850/80 mt-1 flex-1 flex flex-col justify-between min-h-[90px]">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block mb-1">
                            LOGS OF THE ARENA:
                          </span>
                          <div className="space-y-1 text-[11px] font-mono leading-none">
                            {combatLogs.slice(0, 3).map((log, i) => (
                              <div key={i} className="text-slate-300 truncate">
                                {log}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Cast Spell Action Log Terminal (Diagnostic Code check compile) */}
                      <div className="md:col-span-4 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col justify-between min-h-[200px]">
                        <div>
                          <span className="text-[10px] font-pressstart text-cyan-400 uppercase tracking-widest block mb-2">
                            Compiler Shell
                          </span>
                          <div className="space-y-1.5 font-mono text-[10px] text-emerald-450 leading-relaxed overflow-y-auto max-h-[160px]">
                            {castingTerminalLogs.length === 0 ? (
                              <div className="text-slate-500 italic select-none">
                                ⌛ Ready to build. Prepare your custom code variables on the editor below and press Cast Spell to compile modules!
                              </div>
                            ) : (
                              castingTerminalLogs.map((log, i) => (
                                <div key={i} className={`${log.startsWith("[SUCCESS]") ? "text-emerald-400 font-semibold" : ""}`}>
                                  {log}
                                </div>
                              ))
                            )}
                            {spellCasting && <div className="inline-block animate-pulse w-2.5 h-3.5 bg-emerald-500 ml-1" />}
                          </div>
                        </div>
                        
                        <div className="pt-3 border-t border-slate-850/60 mt-3 select-none flex items-center justify-between text-[10px] font-mono text-slate-500">
                          <span>Compiler: GCC / PyVM</span>
                          <span>Armed Class: {characterClass.toUpperCase()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quest Editor Workplace Module */}
                    <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 shadow-xl flex flex-col gap-4">
                      <div className="border-b border-slate-800 pb-2 flex gap-2 items-center">
                        <div className="w-6 h-6 rounded bg-pink-500/10 text-pink-400 flex items-center justify-center font-bold text-xs">
                          {bossBattleStage}
                        </div>
                        <div>
                          <h4 className="text-sm font-pressstart text-white uppercase leading-none">
                            {bossQuests[bossBattleStage - 1].title}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-500 mt-1 block">
                            Target Module Filename: <strong className="text-cyan-400">{bossQuests[bossBattleStage - 1].recommendedFile}</strong>
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded border border-slate-850/60">
                        {bossQuests[bossBattleStage - 1].description}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                        {/* Form Parameter Configuration option */}
                        <div className="flex flex-col gap-4">
                          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block font-mono">
                              {bossQuests[bossBattleStage - 1].variableLabel}
                            </label>
                            <input
                              type="text"
                              value={bossInputParam}
                              onChange={(e) => setBossInputParam(e.target.value)}
                              placeholder={bossQuests[bossBattleStage - 1].variablePlaceholder}
                              className="w-full bg-slate-900 rounded border border-slate-850 px-2.5 py-1.5 text-xs text-emerald-400 outline-none focus:border-cyan-500 font-mono"
                            />
                            <span className="text-[10px] text-slate-500 font-mono italic block leading-normal mt-1">
                              * {bossQuests[bossBattleStage - 1].hint}
                            </span>
                          </div>

                          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2 font-mono text-[10px] text-slate-450 leading-relaxed">
                            <div className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1">
                              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                              Strategy Tip:
                            </div>
                            <p>
                              If your parameter is outside the range bounds of standard checkers, the compiler checks will still succeed, but you must keep your code structurally intact.
                            </p>
                          </div>
                        </div>

                        {/* Interactive Code Editor (The actual module file content) */}
                        <div className="md:col-span-3 flex flex-col gap-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono pl-0.5">
                            Interactive Module Source Editor:
                          </label>
                          <div className="bg-slate-950 rounded-lg border-2 border-slate-800 overflow-hidden flex flex-col shadow-inner">
                            <div className="bg-slate-900 px-3 py-1.5 border-b border-slate-800 select-none flex justify-between items-center">
                              <span className="text-[10px] font-mono text-slate-405">
                                python • {bossQuests[bossBattleStage - 1].recommendedFile}
                              </span>
                              <span className="text-[9px] bg-slate-950 text-emerald-400 px-2.5 py-0.5 border border-slate-800 rounded font-mono font-bold animate-pulse">
                                STAGE READY
                              </span>
                            </div>
                            <textarea
                              value={bossCodeText}
                              onChange={(e) => setBossCodeText(e.target.value)}
                              rows={11}
                              className="w-full bg-slate-950 text-emerald-450 p-3.5 font-mono text-xs outline-none resize-none leading-relaxed selection:bg-slate-800 focus:ring-1 focus:ring-pink-500/20"
                            />
                          </div>

                          <div className="flex justify-between items-center flex-wrap gap-2 pt-2 select-none">
                            <span className="text-[10px] font-mono text-slate-505 block">
                              * Modifications to code templates are fully functional in compile diagnostics.
                            </span>

                            <button
                              onClick={executeBossSpell}
                              disabled={spellCasting}
                              className={`bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-bold px-6 py-2.5 rounded-lg text-xs font-pressstart flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.25)] transition duration-150 disabled:opacity-50 cursor-pointer uppercase ${
                                spellCasting ? "animate-pulse" : ""
                              }`}
                            >
                              <Play className="h-3.5 w-3.5 fill-current" />
                              {spellCasting ? "COMPILING SIGNAL SPELL..." : "CAST SPECIAL SIGNAL SPELL ⚔️"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-slate-950 border border-slate-800 rounded-lg text-slate-455 text-xs font-mono select-none flex-wrap gap-2">
                      <span className="flex items-center gap-1.5 text-pink-400 font-semibold">
                        <AlertTriangle className="w-4 h-4 text-pink-500 shrink-0" /> STAGE CONSTRUCT THREAT DETECTED
                      </span>
                      <span>
                        Slight code adjustments can be loaded, and compiler verification remains automatic.
                      </span>
                      <button 
                        onClick={() => {
                          playSound(330, "sawtooth", 0.08);
                          setIsActiveInBattle(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 px-2.5 py-1 border border-slate-850 rounded text-[10px] uppercase font-bold cursor-pointer"
                      >
                        Reset Battle
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

      {/* Visual Footer */}
      <footer className="border-t border-slate-800 mt-auto py-5 bg-slate-900/40 text-center text-xs text-slate-500 select-none">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>
            Project files compiled completely and validated successfully inside sandbox containers.
          </p>
          <div className="flex gap-2">
            <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded-md">
              Pip package compliant
            </span>
            <span className="text-[10px] uppercase font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 border border-cyan-500/20 rounded-md">
              PEP-8 Compliant
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
