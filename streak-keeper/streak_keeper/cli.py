import sys
import random
from pathlib import Path
import click
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.markdown import Markdown

# Local imports
from streak_keeper.config import load_config, save_config
from streak_keeper.checker import check_streak_maintained_today, get_streak_status
from streak_keeper.generator import load_idea_log, save_to_idea_log, generate_project_idea
from streak_keeper.git_ops import commit_and_push_project
from streak_keeper.cron import install_cron_job, remove_cron_job

console = Console()

@click.group()
def main():
    """
    Streak Keeper - Automatically maintain your GitHub contribution streak with AI projects!
    """
    pass

@main.command()
@click.option("--force", "-f", is_flag=True, help="Bypass the daily streak check and force code generation and commit.")
@click.option("--dry-run", "-d", is_flag=True, help="Perform a dry run: generate code and log info without writing to files or pushing.")
@click.option("--type", "-t", "project_type", type=click.Choice(["snippet", "mini_tool", "auto_commit"]), help="Force the project type generated.")
def run(force: bool, dry_run: bool, project_type: str):
    """
    Checks your GitHub streak and triggers automatic project generation + commit + push if needed.
    """
    console.print("[bold cyan]🔥 Streak Checker Initiated[/bold cyan]")
    config = load_config()
    
    # Validation checks
    github_token = config.get("GITHUB_TOKEN")
    github_username = config.get("GITHUB_USERNAME")
    repo_name = config.get("REPO_NAME", "github-streak-keeper")
    anthropic_key = config.get("ANTHROPIC_API_KEY")
    
    if not github_token or not github_username:
        console.print("[bold red]❌ Configuration Error: GitHub token and username are required.[/bold red]")
        console.print("Run [green]streak-keeper config[/green] to set up your integration.")
        sys.exit(1)
        
    if not anthropic_key and not dry_run:
        console.print("[bold red]❌ Configuration Error: ANTHROPIC_API_KEY is required for AI generation.[/bold red]")
        console.print("Run [green]streak-keeper config[/green] to set up your keys.")
        sys.exit(1)

    # 1. Check streak status
    if not force:
        console.print("Checking GitHub contributions today...")
        already_committed, message = check_streak_maintained_today(github_username, repo_name, github_token)
        if already_committed:
            console.print(Panel(f"[bold green]✓ Streak already maintained today![/bold green]\n{message}", border_style="green"))
            return
        else:
            console.print(f"[yellow]⚠️ {message}[/yellow]")
    else:
        console.print("[yellow]⚡ Force override: Skipping daily streak check.[/yellow]")

    # 2. Determine random project type if not overridden
    if not project_type:
        # Determine if we can do an auto-commit by checking if there's any file to modify
        local_repo_path = Path.cwd() / repo_name
        python_files = []
        if local_repo_path.exists():
            python_files = list(local_repo_path.glob("**/*.py"))
            
        allowed_types = ["snippet", "mini_tool"]
        if python_files:
            allowed_types.append("auto_commit")
            
        project_type = random.choice(allowed_types)
        
    console.print(f"Project Type chosen: [bold purple]{project_type.upper()}[/bold purple]")

    # 3. Retrieve log of previously generated ideas to prevent duplicate work
    ideas_log = load_idea_log()
    previous_titles = [idea.get("title", "") for idea in ideas_log]
    
    console.print("[yellow]Generating unique python code via Anthropic Claude SDK...[/yellow]")
    
    # In dry-run without key, we generate a mock project so they can test commands easily
    if dry_run and not anthropic_key:
        filename = "dry_run_tool.py"
        code_content = (
            "# SUGGESTED_FILENAME: dry_run_tool.py\n"
            "# COMMIT_MESSAGE: Add simulated dry run terminal tool\n"
            "# IDEA_EXPLANATION: A mocked console application for local testing.\n\n"
            "def main():\n"
            "    print('This is a simulated python script for dry run validation.')\n\n"
            "if __name__ == '__main__':\n"
            "    main()\n"
        )
        commit_msg = "Add simulated dry run terminal tool"
        explanation = "A mocked console application for local testing."
    else:
        # If auto_commit is chosen, let's inject file context to Claude
        if project_type == "auto_commit":
            local_repo_path = Path.cwd() / repo_name
            python_files = list(local_repo_path.glob("**/*.py"))
            if python_files:
                target_file = random.choice(python_files)
                relative_target = target_file.relative_to(local_repo_path)
                console.print(f"Targeting existing file for modifications: [bold]{relative_target}[/bold]")
                try:
                    with open(target_file, "r", encoding="utf-8") as f:
                        existing_content = f.read()
                    # Append file context to titles to guide Claude
                    previous_titles.append(f"Modify existing file {relative_target} with content: {existing_content[:600]}...")
                except Exception as e:
                    console.print(f"[yellow]Warning: Could not read {relative_target}, falling back to snippet project structure.[/yellow]")
                    project_type = "snippet"
                    
        try:
            filename, code_content, commit_msg, explanation = generate_project_idea(
                api_key=anthropic_key,
                last_ideas=previous_titles,
                project_type=project_type
            )
        except Exception as e:
            console.print(f"[bold red]❌ AI Generation failed:[/bold red] {str(e)}")
            sys.exit(2)

    console.print(f"Generated Project Title/Desc: [bold green]'{explanation}'[/bold green]")
    console.print(f"Suggested File Target: [bold cyan]'{filename}'[/bold cyan]")
    
    # 4. Integrate Git and push
    success, git_message = commit_and_push_project(
        username=github_username,
        repo_name=repo_name,
        token=github_token,
        filename=filename,
        file_content=code_content,
        commit_msg=commit_msg,
        dry_run=dry_run
    )
    
    if success:
        if not dry_run:
            # Save our successful idea to log
            save_to_idea_log({
                "title": explanation[:50],
                "filename": filename,
                "commit_message": commit_msg,
                "project_type": project_type,
                "timestamp": click.DateTime().convert("now", None, None).isoformat() if hasattr(click, "DateTime") else "now"
            })
            console.print(Panel(f"[bold green]🚀 Contribution Successful![/bold green]\n{git_message}", border_style="green"))
        else:
            console.print(Panel(f"[bold yellow]🧬 Dry Run Succeeded[/bold yellow]\n{git_message}", border_style="yellow"))
    else:
        console.print(Panel(f"[bold red]❌ GitHub operations failed[/bold red]\n{git_message}", border_style="red"))
        sys.exit(3)


@main.command()
def preview():
    """
    Generate an AI project idea preview and print it to the terminal without committing.
    """
    console.print("[bold cyan]🔮 Creating Streak Project Preview[/bold cyan]")
    config = load_config()
    anthropic_key = config.get("ANTHROPIC_API_KEY")
    
    if not anthropic_key:
        console.print("[bold red]❌ API Key Error: ANTHROPIC_API_KEY is not defined.[/bold red]")
        console.print("Run [green]streak-keeper config[/green] first to set keys, or define it in your environment.")
        return
        
    ideas_log = load_idea_log()
    previous_titles = [idea.get("title", "") for idea in ideas_log]
    
    project_type = random.choice(["snippet", "mini_tool"])
    console.print(f"Selected type: [bold purple]{project_type.upper()}[/bold purple]")
    console.print("Querying Claude for experimental code...")
    
    try:
        filename, code_content, commit_msg, explanation = generate_project_idea(
            api_key=anthropic_key,
            last_ideas=previous_titles,
            project_type=project_type
        )
        
        console.print(Panel(
            f"[bold green]💡 {explanation}[/bold green]\n"
            f"[bold cyan]Suggested Filename:[/bold cyan] {filename}\n"
            f"[bold cyan]Commit Message:[/bold cyan] {commit_msg}",
            title="Generated Ideas Info",
            border_style="cyan"
        ))
        
        console.print("\n[bold yellow]--- Generated Source Preview ---[/bold yellow]")
        console.print(code_content[:1500] + ("\n...(truncated preview)..." if len(code_content) > 1500 else ""))
        
    except Exception as e:
        console.print(f"[bold red]❌ Preview generation failed:[/bold red] {str(e)}")


@main.command()
def status():
    """
    Verify and display your current contributing streak and stats from GitHub.
    """
    console.print("[bold cyan]📊 Streak Stats Assessment[/bold cyan]")
    config = load_config()
    
    github_token = config.get("GITHUB_TOKEN")
    github_username = config.get("GITHUB_USERNAME")
    repo_name = config.get("REPO_NAME", "github-streak-keeper")
    
    if not github_token or not github_username:
        console.print("[bold red]❌ Auth error: Token and Username are not configured.[/bold red]")
        console.print("Run [green]streak-keeper config[/green] first.")
        return
        
    console.print(f"Connecting to database repository: [bold]{github_username}/{repo_name}[/bold]")
    stats = get_streak_status(github_username, repo_name, github_token)
    
    if stats.get("error"):
        console.print(f"[bold red]Error checking repository: {stats['error']}[/bold red]")
        return
        
    table = Table(title="🤖 Streak-Keeper Stats Overview", title_style="bold magenta")
    table.add_column("Property", style="cyan", no_wrap=True)
    table.add_column("Value", style="green")
    
    table.add_row("GitHub Username", github_username)
    table.add_row("Target Repository", repo_name)
    table.add_row("Last Pushed Commit", stats["last_commit_date"])
    table.add_row("Commits This Month", str(stats["commits_this_month"]))
    
    console.print(table)
    
    # Advise next action
    now = click.DateTime().convert("now", None, None) if hasattr(click, "DateTime") else "today"
    console.print(f"[dim]Stats polled successfully at {now}[/dim]")


@main.command()
@click.option("--token", "-t", help="GitHub Personal Access Token.")
@click.option("--username", "-u", help="GitHub username.")
@click.option("--repo", "-r", help="Repository name.")
@click.option("--anthropic", "-a", "anthropic_key", help="Anthropic API key.")
@click.option("--time", "commit_time", help="Preferred commit daily time (e.g. 23:30).")
def config(token, username, repo, anthropic_key, commit_time):
    """
    Interactively setup or edit your credentials and system environment parameters.
    """
    console.print("[bold magenta]⚙️ Streak Keeper Interactive wizard[/bold magenta]")
    env_config = load_config()
    
    # Gather interactive values if option triggers not explicitly given
    if not token:
        token = click.prompt("Enter your GitHub Personal Access Token (hidden)", default=env_config.get("GITHUB_TOKEN", ""), hide_input=True)
    if not username:
        username = click.prompt("Enter your GitHub Username", default=env_config.get("GITHUB_USERNAME", ""))
    if not repo:
        repo = click.prompt("Enter your Target Repository Name", default=env_config.get("REPO_NAME", "github-streak-keeper"))
    if not anthropic_key:
        anthropic_key = click.prompt("Enter your Anthropic Claude API Key (hidden)", default=env_config.get("ANTHROPIC_API_KEY", ""), hide_input=True)
    if not commit_time:
        commit_time = click.prompt("Enter daily commit preferred time (HH:MM format)", default=env_config.get("COMMIT_TIME", "23:30"))
        
    env_path = save_config(
        anthropic_key=anthropic_key,
        github_token=token,
        username=username,
        repo_name=repo,
        commit_time=commit_time
    )
    
    console.print(Panel(
        f"[bold green]✓ Environment SAVED successfully![/bold green]\n"
        f"Config file loaded at: [cyan]{env_path}[/cyan]\n\n"
        f"• GitHub Username: {username}\n"
        f"• Repository: {repo}\n"
        f"• Daily scheduling time: {commit_time}",
        border_style="green"
    ))


@main.command()
@click.option("--time", "-t", default=None, help="Trigger time. Defaults to GITHUB config parameter or 23:30.")
def install_cron(time):
    """
    Installs a local daily Linux crontab scheduler for automatic triggering.
    """
    console.print("[bold cyan]⌛ Setting up Linux daily cron cron-scheduler...[/bold cyan]")
    config_vals = load_config()
    
    trigger_time = time or config_vals.get("COMMIT_TIME") or "23:30"
    
    success, message = install_cron_job(trigger_time)
    if success:
        console.print(Panel(f"[bold green]✓ Cron service installed successfully![/bold green]\n{message}", border_style="green"))
    else:
        console.print(Panel(f"[bold red]❌ Setup failed[/bold red]\n{message}", border_style="red"))


@main.command()
def remove_cron():
    """
    Uninstalls the streak-keeper daily cron scheduler from your Linux crontab.
    """
    console.print("[bold yellow]🗑️ Disabling daily cron cron-scheduler...[/bold yellow]")
    success, message = remove_cron_job()
    if success:
        console.print(Panel(f"[bold green]✓ Cron service deactivated[/bold green]\n{message}", border_style="green"))
    else:
        console.print(Panel(f"[bold red]❌ Removal failed[/bold red]\n{message}", border_style="red"))


if __name__ == "__main__":
    main()
