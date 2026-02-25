# OpenClaw Skills

A repository of custom skills designed to extend the capabilities of the OpenClaw agent.

## Installation

To install a skill into your OpenClaw agent's directory (`~/.openclaw/skills/`), use the provided installation scripts. The scripts will automatically install any necessary `npm` dependencies if a `package.json` file is present in the skill's folder.

**Windows:**
Run the `install-skill.cmd` script and follow the prompt, or pass the skill name directly:
```cmd
install-skill.cmd personal-finance
```
*(You can also use the `install-skill.ps1` script if you prefer working within PowerShell).*

**Linux / macOS:**
Run the `install-skill.sh` script:
```bash
./install-skill.sh personal-finance
```
*(Make sure the script is executable: `chmod +x install-skill.sh`)*

**Manual Installation:**
Copy the desired skill folder directly to your `~/.openclaw/skills/` or `<workspace>/.openclaw/skills/` directory.

## Available Skills

### 💰 Personal Finance
A comprehensive personal financial management skill. It operates on a local SQLite database and uses a TypeScript CLI tool to handle core tasks.

**Key Features:**
- **Record Transactions:** Add income or expense transactions with categories and descriptions.
- **Budgeting:** Set and track monthly budgets by category.
- **Reporting:** Get comprehensive summaries of your finances for any given month, including budget adherence, comparison with previous months, and more.
- **Search & Filter:** Search transactions by keyword, date range, or category.
- **Manage Data:** Update or delete transactions and categories.

[View the Personal Finance Skill Documentation](./personal-finance/README.md)
[View the Personal Finance Skill Reference](./personal-finance/SKILL.md)

## Repository Structure
Each skill resides in its own sub-directory and includes its own `README.md` (for user instructions), `SKILL.md` (for the AI agent), and any necessary implementation code.
