import os
import json
import random
from pathlib import Path
from typing import Dict, Any, List, Tuple

# Try to find the idea_log.json relative to current running script
def get_idea_log_path() -> Path:
    # Check current directory
    log_path = Path.cwd() / "idea_log.json"
    if log_path.exists():
        return log_path
    
    # Check parent of streak_keeper module
    lib_path = Path(__file__).resolve().parent.parent / "idea_log.json"
    return lib_path

def load_idea_log() -> List[Dict[str, Any]]:
    path = get_idea_log_path()
    if path.exists():
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []
    return []

def save_to_idea_log(idea: Dict[str, Any]):
    path = get_idea_log_path()
    log = load_idea_log()
    log.append(idea)
    try:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(log, f, indent=2)
    except Exception as e:
        print(f"Warning: Could not save to idea_log.json: {str(e)}")

def generate_project_idea(api_key: str, last_ideas: List[str], project_type: str) -> Tuple[str, str, str, str]:
    """
    Calls Anthropic Claude API to generate a unique python project.
    Returns (suggested_filename, file_content, commit_message, idea_description).
    """
    if not api_key:
        raise ValueError("Missing ANTHROPIC_API_KEY inside config or .env environment.")
    
    # Import anthropic inside the function to avoid errors if python sdk is not installed
    from anthropic import Anthropic
    
    client = Anthropic(api_key=api_key)
    
    previous_ideas_str = ", ".join(last_ideas) if last_ideas else "None"
    
    system_prompt = (
        "You are an expert full-time Python developer automated bot. "
        "Your task is to generate valid, robust, executable, clean Python 3 code with excellent documentation and comments.\n"
        "Crucial formatting rules:\n"
        "1. Do NOT put markdown code blocks around your Python code. No ```python or ``` ticks. "
        "Your output must be absolutely raw Python code. It must be directly executable without pre-processing.\n"
        "2. Do NOT output any conversational text or conversational greeting before or after the code. No explanation. "
        "Only Python code and standard Python comments.\n"
        "3. Provide rich examples of usage inside the file (e.g. inside an `if __name__ == '__main__':` block or inline comments)."
    )
    
    if project_type == "snippet":
        prompt = (
            f"Generate a unique and complete, self-contained single-file Python script utility "
            f"(e.g. text word-count parser, file batch renamer, JSON formatting validator, base64 encoder-decoder, or secure password manager CLI).\n"
            f"Do not repeat these previous projects: {previous_ideas_str}.\n\n"
            f"Requirements:\n"
            f"- It must have a docstring at the top explaining the tool, authors, and options.\n"
            f"- It must contain helper functions, proper error protection, and look professional.\n"
            f"- First line of code MUST be a Python hash comment stating the SUGGESTED_FILENAME: `<filename>.py` and visual title.\n"
            f"- Second line of code MUST be a Python hash comment stating the COMMIT_MESSAGE: `<message>` describing the commit in detail.\n"
            f"- Third line of code MUST be a Python hash comment stating IDEA_EXPLANATION: `<one-sentence-description>`."
        )
    elif project_type == "mini_tool":
        prompt = (
            f"Generate an interactive, slightly larger Python CLI mini-tool (e.g. an offline list TODO app, a custom markdown-to-HTML interpreter parser, "
            f"a Pomodoro clock timer with terminal visual progress bars, or a custom logs filtering parser).\n"
            f"Do not repeat these previous projects: {previous_ideas_str}.\n\n"
            f"Requirements:\n"
            f"- It should make great use of standard arguments or inputs.\n"
            f"- Must contain clear logic and elegant formatting.\n"
            f"- First line of code MUST be a Python hash comment stating the SUGGESTED_FILENAME: `<filename>.py` and visual title.\n"
            f"- Second line of code MUST be a Python hash comment stating the COMMIT_MESSAGE: `<message>` describing the commit in detail.\n"
            f"- Third line of code MUST be a Python hash comment stating IDEA_EXPLANATION: `<one-sentence-description>`."
        )
    else: # auto_commit update patch
        prompt = (
            f"Generate a complete Python module update update to enrich an existing script utility.\n"
            f"Do not repeat these previous projects: {previous_ideas_str}.\n\n"
            f"Requirements:\n"
            f"- Provide a fully developed updated Python file with code refinements, extra modular routines, and enhanced logging/usage indicators.\n"
            f"- Include a dynamic feature addition (e.g., encryption to clipboard, CSV reporting export, or multi-format output validation).\n"
            f"- First line of code MUST be a Python hash comment stating the SUGGESTED_FILENAME: `<existing_filename_to_update>.py`.\n"
            f"- Second line of code MUST be a Python hash comment stating the COMMIT_MESSAGE: `<message>` describing the refactor in detail.\n"
            f"- Third line of code MUST be a Python hash comment stating IDEA_EXPLANATION: `<one-sentence-description>`."
        )

    # API call to Claude
    # We use model as requested by the user: "claude-sonnet-4-6".
    # Just in case this model string is rejected by Anthropic SDK in active environments of the user, we'll try that first, 
    # but fall back to the production alias claude-3-5-sonnet-20241022 if a validation error occurs.
    try:
        message = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=2000,
            system=system_prompt,
            messages=[{"role": "user", "content": prompt}]
        )
        raw_code = message.content[0].text
    except Exception as e:
        # Fallback to standard model name
        try:
            message = client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=2000,
                system=system_prompt,
                messages=[{"role": "user", "content": prompt}]
            )
            raw_code = message.content[0].text
        except Exception as fallback_err:
            raise RuntimeError(f"Anthropic API call failed: {str(e)} (Fallback error: {str(fallback_err)})")

    # Parse suggested filename, commit message, and explanation from raw code comments
    suggested_filename = f"utility_{random.randint(100, 999)}.py"
    commit_msg = f"Add new automated {project_type} contribution"
    explanation = "Automated code insertion"
    
    # Read the first few lines to find comments with meta info
    lines = raw_code.splitlines()
    cleaned_lines = []
    
    meta_found = 0
    for line in lines:
        stripped = line.strip()
        # Clean off any stray backticks or markdown markers that Claude could have accidentally attached
        if stripped.startswith("```") or stripped == "```":
            continue
            
        cleaned_lines.append(line)
        
        if stripped.startswith("# SUGGESTED_FILENAME:") or stripped.startswith("# SUGGESTED_FILENAME"):
            try:
                suggested_filename = stripped.split(":", 1)[1].strip()
            except IndexError:
                pass
            meta_found += 1
        elif stripped.startswith("# COMMIT_MESSAGE:") or stripped.startswith("# COMMIT_MESSAGE"):
            try:
                commit_msg = stripped.split(":", 1)[1].strip()
            except IndexError:
                pass
            meta_found += 1
        elif stripped.startswith("# IDEA_EXPLANATION:") or stripped.startswith("# IDEA_EXPLANATION"):
            try:
                explanation = stripped.split(":", 1)[1].strip()
            except IndexError:
                pass
            meta_found += 1

    clean_content = "\n".join(cleaned_lines)
    return suggested_filename, clean_content, commit_msg, explanation
