#!/bin/bash

# Default to the first argument if provided
SKILL_NAME=$1

# Prompt for the skill name if not provided
if [ -z "$SKILL_NAME" ]; then
    read -p "Enter skill name to install (e.g. personal-finance): " SKILL_NAME
fi

# Ensure a skill name was provided
if [ -z "$SKILL_NAME" ]; then
    echo -e "\033[31mError: No skill name provided.\033[0m"
    exit 1
fi

SOURCE_DIR="$(dirname "$0")/$SKILL_NAME"
TARGET_DIR="$HOME/.openclaw/skills"
TARGET_PATH="$TARGET_DIR/$SKILL_NAME"

# Check if the skill directory exists
if [ ! -d "$SOURCE_DIR" ]; then
    echo -e "\033[31mError: Skill folder '$SKILL_NAME' not found in the current directory.\033[0m"
    exit 1
fi

# Create target directory if it doesn't exist
if [ ! -d "$TARGET_DIR" ]; then
    echo "Creating OpenClaw skills directory at $TARGET_DIR..."
    mkdir -p "$TARGET_DIR"
fi

# Check if skill is already installed
if [ -d "$TARGET_PATH" ]; then
    echo -e "\033[33mSkill '$SKILL_NAME' is already installed at $TARGET_PATH. Overwriting...\033[0m"
    rm -rf "$TARGET_PATH"
fi

echo "Installing skill '$SKILL_NAME' to $TARGET_DIR..."
cp -r "$SOURCE_DIR" "$TARGET_PATH"

# Run npm install if package.json exists
if [ -f "$TARGET_PATH/package.json" ]; then
    echo -e "\033[36mFound package.json in skill '$SKILL_NAME'. Installing dependencies...\033[0m"
    cd "$TARGET_PATH" || exit 1
    npm install
    cd - > /dev/null || exit 1
fi

echo -e "\033[32mSkill '$SKILL_NAME' installed successfully!\033[0m"
echo -e "\033[36mRestart your OpenClaw agent for the new skill to take effect.\033[0m"
