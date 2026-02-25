---
name: Personal Finance Manager
description: A built-in skill for tracking personal income, expenses, categories, and budgeting within a local SQLite database. Uses a single TypeScript CLI tool for all operations.
metadata:
  openclaw:
    requires:
      bins: ["npx"]
---

# Personal Finance Manager Skill

This skill allows you to help the user manage their personal finances by saving and reading records from a local SQLite database (`finance.db`).
You must use the provided TypeScript tool located at `index.ts` to interact with the financial data.

## Tool Usage

All interactions with the database are done by running the following command via your `run_command` tool from the `personal-finance` directory:

```bash
npx tsx index.ts <command> [arguments...]
```

### Available Commands

#### 1. Add Transaction
Record a new income or expense. If the category does not exist, the tool will automatically create it. **Important: Before adding a transaction with a potentially new category name, use the `list-categories` command to check if a similarly named category already exists, to avoid unintended duplicate categories (like "Groceries" vs "Grocery").**

```bash
npx tsx index.ts add-transaction <type> <amount> <categoryName> <date> [description]
```
- `<type>`: Must be either `income` or `expense`.
- `<amount>`: The numerical value of the transaction.
- `<categoryName>`: A single word or quoted string for the category (e.g., `Salary`, `Food`, `"Car Maintenance"`).
- `<date>`: The date in `YYYY-MM-DD` format.
- `[description]`: (Optional) A brief description of the transaction.

*Example:* `npx tsx index.ts add-transaction expense 45 Food 2024-03-15 "Dinner at a restaurant"`

#### 2. Set Budget
Set a target monthly budget for a specific category. It is okay if expenses exceed this budget, but you should inform the user when they check their summary.

```bash
npx tsx index.ts set-budget <categoryName> <amount>
```
- `<categoryName>`: The category to budget for.
- `<amount>`: The maximum amount the user wants to spend on this category per month.

*Example:* `npx tsx index.ts set-budget Food 300`

#### 3. Get Summary
Retrieve a comprehensive summary of all categories for a specific month. The tool automatically compares the current month's expenses to the previous month's and checks if any budgets were exceeded.

```bash
npx tsx index.ts get-summary <month>
```
- `<month>`: The month to summarize in `YYYY-MM` format.

*Example:* `npx tsx index.ts get-summary 2024-03`

The output of `get-summary` is a JSON object. **Important: You must read and interpret this JSON output to provide insights to the user.**
Look for:
- `"isOverBudget": true`: Explicitly point out to the user that they have exceeded their budget for this category.
- `"trend"`: Inform the user if their expenses for a category are increasing or decreasing compared to last month.

#### 4. List Categories
Retrieve a list of all existing category names in the database. Use this command before adding a transaction or setting a budget to select an appropriate existing category, if one matches the user's intent.

```bash
npx tsx index.ts list-categories
```

*Example:* `npx tsx index.ts list-categories`

#### 5. Get Transactions By Date
Retrieve a list of all transactions for a specific day. Use this to check what transactions are recorded today or on any specific date. The output will include the transaction IDs which are necessary if you need to update a transaction.

```bash
npx tsx index.ts get-transactions-by-date <date>
```
- `<date>`: The date in `YYYY-MM-DD` format.

*Example:* `npx tsx index.ts get-transactions-by-date 2024-03-15`

#### 6. Update Transaction
Update an existing transaction if there is a mistake in a previously recorded transaction. You must provide all fields. To find the transaction ID, use the `get-transactions-by-date` command first.

```bash
npx tsx index.ts update-transaction <id> <type> <amount> <categoryName> <date> [description]
```
- `<id>`: The ID of the transaction to update.
- `<type>`: Must be either `income` or `expense`.
- `<amount>`: The new numerical value of the transaction.
- `<categoryName>`: The new category name.
- `<date>`: The new date in `YYYY-MM-DD` format.
- `[description]`: (Optional) The new description.

*Example:* `npx tsx index.ts update-transaction 1 expense 50 Food 2024-03-15 "Updated amount"`

#### 7. Delete Transaction
Delete a transaction by its ID if it was recorded in error.

```bash
npx tsx index.ts delete-transaction <id>
```
- `<id>`: The ID of the transaction to delete.

*Example:* `npx tsx index.ts delete-transaction 1`

#### 8. Get Transactions By Range
Retrieve a list of all transactions within a specific date range.

```bash
npx tsx index.ts get-transactions-by-range <startDate> <endDate>
```
- `<startDate>`: The start date in `YYYY-MM-DD` format.
- `<endDate>`: The end date in `YYYY-MM-DD` format.

*Example:* `npx tsx index.ts get-transactions-by-range 2024-03-01 2024-03-15`

#### 9. Get Transactions By Category
Retrieve a list of all transactions for a specific category, optionally filtered by month.

```bash
npx tsx index.ts get-transactions-by-category <categoryName> [month]
```
- `<categoryName>`: The name of the category.
- `[month]`: (Optional) The month in `YYYY-MM` format.

*Example:* `npx tsx index.ts get-transactions-by-category Food 2024-03`

#### 10. Search Transactions
Search for transactions by a keyword in their description.

```bash
npx tsx index.ts search-transactions <keyword>
```
- `<keyword>`: The search term.

*Example:* `npx tsx index.ts search-transactions Starbucks`

#### 11. Delete Category
Delete a category. **Important: You can only delete a category if it has no associated transactions.** If there are, re-categorize or delete them first.

```bash
npx tsx index.ts delete-category <categoryName>
```
- `<categoryName>`: The name of the category to delete.

*Example:* `npx tsx index.ts delete-category "Car Maintenance"`

#### 12. Remove Budget
Remove a budget from a category.

```bash
npx tsx index.ts remove-budget <categoryName>
```
- `<categoryName>`: The name of the category whose budget you want to remove.

*Example:* `npx tsx index.ts remove-budget Food`

## Guidelines for AI Responses

1. **Be Proactive:** If the user asks you to add an expense and then asks "how am I doing this month?", immediately run `get-summary` for the current month.
2. **Interpret the Data:** Do not just output the raw JSON from `get-summary`. Format it into a readable, concise summary. Provide insights like: *"You spent $350 on Food this month, which is $50 over your budget of $300. This is also an increase of $100 compared to last month."*
3. **Format Dates Correctly:** Ensure you pass dates to the tools in the correct format (`YYYY-MM-DD` for transactions, `YYYY-MM` for summaries). Date calculations should be based on the user's current local time context, unless specified otherwise.
4. **Initialization:** The database is initialized on the first run, but if required, you can explicitly call `npx tsx index.ts init-db`.
