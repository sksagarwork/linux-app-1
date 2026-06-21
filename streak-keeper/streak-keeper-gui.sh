#!/bin/bash
# Streak Keeper Desktop Click-to-Run Launcher
# This script executes the automated streak keeper and pushes native Linux desktop notifications.

# Obtain the directory of this launcher
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

# Check if streak-keeper package is installed, if not try activating local virtual env or relative execution
if ! command -v streak-keeper &> /dev/null; then
    # Try current python environment alias path
    if [ -f "venv/bin/streak-keeper" ]; then
        STREAK_BIN="venv/bin/streak-keeper"
    elif [ -f ".venv/bin/streak-keeper" ]; then
        STREAK_BIN=".venv/bin/streak-keeper"
    else
        STREAK_BIN="python3 -m streak_keeper.cli"
    fi
else
    STREAK_BIN="streak-keeper"
fi

# Visual feedback: Notify the user that streak-keeper is starting
if command -v notify-send &> /dev/null; then
    notify-send "🔥 Streak Keeper" "Initiating automated contribution check..." -i utilities-terminal
fi

# Execute the run command, capturing output to a temporary log file
LOG_FILE="/tmp/streak_keeper_gui_run.log"
$STREAK_BIN run > "$LOG_FILE" 2>&1
EXIT_CODE=$?

# Parse output for suitable notifications
OUTPUT_TXT=$(cat "$LOG_FILE")

if [ $EXIT_CODE -eq 0 ]; then
    if [[ "$OUTPUT_TXT" == *"already maintained"* ]]; then
        MSG="Streak already protected today. No commit was necessary."
    else
        MSG="Contribution generated and pushed successfully! 🚀"
    fi
    if command -v notify-send &> /dev/null; then
        notify-send -u normal "✓ Streak Keeper Succeeded" "$MSG" -i emblem-success
    fi
else
    # Failed
    ERR_MSG="Check failed. Open log: $LOG_FILE"
    if [[ "$OUTPUT_TXT" == *"Configuration Error"* ]]; then
        ERR_MSG="Missing credentials. Please run setup first."
    fi
    if command -v notify-send &> /dev/null; then
        notify-send -u critical "❌ Streak Keeper Failed" "$ERR_MSG" -i dialog-error
    fi
fi
