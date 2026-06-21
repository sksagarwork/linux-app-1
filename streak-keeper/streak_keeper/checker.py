import datetime
import requests
from typing import Dict, Any, Tuple

def check_streak_maintained_today(username: str, repo: str, token: str) -> Tuple[bool, str]:
    """
    Checks if a commit was already pushed to the repository today.
    Returns (already_committed, message).
    """
    if not username or not repo:
        return False, "Missing username or repository config."
    
    headers = {
        "Accept": "application/vnd.github+json",
    }
    if token:
        headers["Authorization"] = f"token {token}"
        
    # Get local start of today setup
    now = datetime.datetime.now()
    today_start = datetime.datetime(now.year, now.month, now.day, 0, 0, 0)
    today_end = datetime.datetime(now.year, now.month, now.day, 23, 59, 59)
    
    # ISO 8601 format expected by GitHub: YYYY-MM-DDTHH:MM:SSZ
    # We query using the commits endpoint
    url = f"https://api.github.com/repos/{username}/{repo}/commits"
    params = {
        "since": today_start.isoformat() + "Z", # Approximating UTC limit
        "until": today_end.isoformat() + "Z",
        "author": username,
        "per_page": 1
    }
    
    try:
        response = requests.get(url, headers=headers, params=params, timeout=10)
        
        # If repo doesn't exist, we'll return False (so it gets auto-created later in git_ops)
        if response.status_code == 404:
            return False, f"Repository '{username}/{repo}' not found or is private/unauthorized (will attempt to create)."
            
        if response.status_code != 200:
            return False, f"GitHub search failed with status {response.status_code}: {response.text}"
            
        commits = response.json()
        if isinstance(commits, list) and len(commits) > 0:
            return True, "✓ Streak already maintained today."
            
        return False, "No commits found on GitHub for today yet."
        
    except requests.exceptions.RequestException as e:
        return False, f"Network error checking streak: {str(e)}"

def get_streak_status(username: str, repo: str, token: str) -> Dict[str, Any]:
    """
    Gathers some quick stats from the repo for status commands:
    - Last commit date
    - Total commits this calendar month
    """
    headers = {
        "Accept": "application/vnd.github+json",
    }
    if token:
        headers["Authorization"] = f"token {token}"
        
    url = f"https://api.github.com/repos/{username}/{repo}/commits"
    
    stats = {
        "last_commit_date": "No commits yet",
        "commits_this_month": 0,
        "error": None
    }
    
    try:
        # Fetch the last 100 commits to calculate stats
        response = requests.get(url, headers=headers, params={"per_page": 100}, timeout=10)
        if response.status_code == 404:
            stats["error"] = "Repository not found."
            return stats
        elif response.status_code != 200:
            stats["error"] = f"GitHub API returned {response.status_code}"
            return stats
            
        commits = response.json()
        if not isinstance(commits, list) or not commits:
            return stats
            
        # Last commit
        last_commit = commits[0]
        commit_date_str = last_commit.get("commit", {}).get("author", {}).get("date", "")
        if commit_date_str:
            # Parse ISO string
            try:
                dt = datetime.datetime.strptime(commit_date_str, "%Y-%m-%dT%H:%M:%SZ")
                stats["last_commit_date"] = dt.strftime("%Y-%m-%d %H:%M:%S UTC")
            except ValueError:
                stats["last_commit_date"] = commit_date_str
                
        # Commits this month
        now = datetime.datetime.utcnow()
        month_start_utc = datetime.datetime(now.year, now.month, 1)
        
        count = 0
        for commit in commits:
            c_date_str = commit.get("commit", {}).get("author", {}).get("date", "")
            if c_date_str:
                try:
                    dt = datetime.datetime.strptime(c_date_str, "%Y-%m-%dT%H:%M:%SZ")
                    if dt >= month_start_utc:
                        count += 1
                except ValueError:
                    pass
        stats["commits_this_month"] = count
        
    except requests.exceptions.RequestException as e:
        stats["error"] = f"Connection error: {str(e)}"
        
    return stats
