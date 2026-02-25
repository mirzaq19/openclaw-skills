# Personal Finance Skill

A built-in skill for tracking personal income, expenses, categories, and budgeting within a local SQLite database using a single TypeScript CLI tool.

## Features
- **Record Transactions**: Add income or expense transactions with categories and descriptions.
- **Budgeting**: Set monthly budgets by category to track your spending.
- **Reporting**: Get comprehensive summaries of your finances for any given month, including budget adherence, comparison with previous months, and more.
- **Search & Filter**: Search transactions by keyword, date range, or category.
- **Manage Data**: Update or delete transactions and categories.

## Installation

You can easily install this skill to your OpenClaw agent using the installation scripts provided in the root of the repository. The scripts will automatically run `npm install` for you.

**Windows:**
```cmd
..\install-skill.cmd personal-finance
```

**Linux / macOS:**
```bash
../install-skill.sh personal-finance
```

Or, manually copy this `personal-finance` folder into your `~/.openclaw/skills/` directory.

## Commands

All commands are run using `npx tsx index.ts <command> [arguments...]` from the `personal-finance` directory.

### Quick Commands Reference
- `init-db`: Initialize the database schema
- `add-transaction <type> <amount> <categoryName> <date> [description]`: Add a new transaction
- `set-budget <categoryName> <amount>`: Set category budget
- `get-summary <month>`: Get detailed monthly summary
- `list-categories`: List all categories
- `get-transactions-by-date <date>`: Get transactions for a specific date
- `update-transaction <id> <type> <amount> <categoryName> <date> [description]`: Update an existing transaction
- `delete-transaction <id>`: Delete an existing transaction
- `get-transactions-by-range <startDate> <endDate>`: Get transactions within a date range
- `get-transactions-by-category <categoryName> [month]`: Get transactions for a category
- `search-transactions <keyword>`: Search transactions by description
- `delete-category <categoryName>`: Delete a category (must have no transactions)
- `remove-budget <categoryName>`: Remove a budget

### How it Works
The tools operate on a local `finance.db` SQLite database file within the project directory.

Enjoy managing your personal finances!
