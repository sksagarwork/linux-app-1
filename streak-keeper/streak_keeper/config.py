import os
from pathlib import Path
from dotenv import load_dotenv

# Find the .env file in the current working directory, or look for it in the active script's project directory
def get_env_path():
    # Detect the directory of the installed script, or fallback to current directory
    cwd_env = Path.cwd() / ".env"
    if cwd_env.exists():
        return cwd_env
    
    # Try parent directory relative to this file (likely the cloned repository root if running locally)
    repo_env = Path(__file__).resolve().parent.parent / ".env"
    if repo_env.exists():
        return repo_env
        
    # Default to current directory .env for creation
    return cwd_env

def load_config():
    env_path = get_env_path()
    if env_path.exists():
        load_dotenv(dotenv_path=env_path)
    else:
        # Also try default load_dotenv
        load_dotenv()
        
    return {
        "ANTHROPIC_API_KEY": os.getenv("ANTHROPIC_API_KEY", ""),
        "GITHUB_TOKEN": os.getenv("GITHUB_TOKEN", ""),
        "GITHUB_USERNAME": os.getenv("GITHUB_USERNAME", ""),
        "REPO_NAME": os.getenv("REPO_NAME", "github-streak-keeper"),
        "COMMIT_TIME": os.getenv("COMMIT_TIME", "23:30"),
    }

def save_config(anthropic_key, github_token, username, repo_name, commit_time="23:30"):
    env_path = get_env_path()
    
    # Structure key-value pairs
    lines = [
        f"ANTHROPIC_API_KEY={anthropic_key}",
        f"GITHUB_TOKEN={github_token}",
        f"GITHUB_USERNAME={username}",
        f"REPO_NAME={repo_name}",
        f"COMMIT_TIME={commit_time}"
    ]
    
    # Write to .env
    with open(env_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
        
    # Reload environment to apply immediately
    load_dotenv(dotenv_path=env_path)
    return env_path
