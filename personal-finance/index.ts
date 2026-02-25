import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command) {
    console.error('Available commands: init-db, add-transaction, set-budget, get-summary, list-categories, get-transactions-by-date, update-transaction, delete-transaction, get-transactions-by-range, get-transactions-by-category, search-transactions, delete-category, remove-budget');
    process.exit(1);
  }

  try {
    switch (command) {
      case 'init-db':
        await handleInitDb();
        break;
      case 'add-transaction':
        await handleAddTransaction(args.slice(1));
        break;
      case 'set-budget':
        await handleSetBudget(args.slice(1));
        break;
      case 'get-summary':
        await handleGetSummary(args.slice(1));
        break;
      case 'list-categories':
        await handleListCategories();
        break;
      case 'get-transactions-by-date':
        await handleGetTransactionsByDate(args.slice(1));
        break;
      case 'update-transaction':
        await handleUpdateTransaction(args.slice(1));
        break;
      case 'delete-transaction':
        await handleDeleteTransaction(args.slice(1));
        break;
      case 'get-transactions-by-range':
        await handleGetTransactionsByRange(args.slice(1));
        break;
      case 'get-transactions-by-category':
        await handleGetTransactionsByCategory(args.slice(1));
        break;
      case 'search-transactions':
        await handleSearchTransactions(args.slice(1));
        break;
      case 'delete-category':
        await handleDeleteCategory(args.slice(1));
        break;
      case 'remove-budget':
        await handleRemoveBudget(args.slice(1));
        break;
      default:
        console.error(`Unknown command: ${command}`);
        console.error('Available commands: init-db, add-transaction, set-budget, get-summary, list-categories, get-transactions-by-date, update-transaction, delete-transaction, get-transactions-by-range, get-transactions-by-category, search-transactions, delete-category, remove-budget');
        process.exit(1);
    }
  } catch (err: any) {
    console.error(`Error executing ${command}:`, err.message);
    process.exit(1);
  }
}

let dbInstance: Database | null = null;

async function initializeSchema(db: Database) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT CHECK(type IN ('income', 'expense')) NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER,
      date TEXT NOT NULL,
      description TEXT,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER UNIQUE NOT NULL,
      amount REAL NOT NULL,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    );
  `);
}

export async function getDb(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await open({
    filename: './finance.db',
    driver: sqlite3.Database
  });

  await initializeSchema(dbInstance);

  return dbInstance;
}



async function handleInitDb() {
  console.log('Initializing database...');
  await getDb();
  console.log('Database initialized successfully.');
}

async function handleAddTransaction(args: string[]) {
  if (args.length < 4) {
    console.error('Usage: add-transaction <type: income|expense> <amount> <categoryName> <date: YYYY-MM-DD> [description]');
    process.exit(1);
  }
  const [type, amountStr, categoryName, date, ...descArgs] = args;
  const description = descArgs.join(' ');
  const amount = parseFloat(amountStr!);

  if (type !== 'income' && type !== 'expense') {
    throw new Error("Type must be 'income' or 'expense'");
  }
  if (isNaN(amount)) {
    throw new Error('Amount must be a number');
  }

  const db = await getDb();

  // Create category if not exists
  let cat = await db.get('SELECT id FROM categories WHERE name = ?', categoryName);
  if (!cat) {
    const res = await db.run('INSERT INTO categories (name) VALUES (?)', categoryName);
    cat = { id: res.lastID };
    console.log(`Created new category: '${categoryName}'`);
  }

  // Insert transaction
  await db.run(
    'INSERT INTO transactions (type, amount, category_id, date, description) VALUES (?, ?, ?, ?, ?)',
    type, amount, cat.id, date, description || null
  );

  console.log(`Successfully added ${type} of ${amount} to category '${categoryName}' on ${date}.`);
}

async function handleSetBudget(args: string[]) {
  if (args.length < 2) {
    console.error('Usage: set-budget <categoryName> <amount>');
    process.exit(1);
  }
  const [categoryName, amountStr] = args;
  const amount = parseFloat(amountStr!);

  if (isNaN(amount)) {
    throw new Error('Amount must be a number');
  }

  const db = await getDb();

  let cat = await db.get('SELECT id FROM categories WHERE name = ?', categoryName);
  if (!cat) {
    const res = await db.run('INSERT INTO categories (name) VALUES (?)', categoryName);
    cat = { id: res.lastID };
    console.log(`Created new category: '${categoryName}'`);
  }

  // Insert or replacing budget
  await db.run(`
    INSERT INTO budgets (category_id, amount) VALUES (?, ?)
    ON CONFLICT(category_id) DO UPDATE SET amount=excluded.amount
  `, cat.id, amount);

  console.log(`Successfully set budget for '${categoryName}' to ${amount}.`);
}

async function handleGetSummary(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: get-summary <month: YYYY-MM>');
    process.exit(1);
  }
  const month = args[0]; // Format: YYYY-MM

  const db = await getDb();

  // 1. Get transactions grouped by category for the current month
  const currentMonthTotals = await db.all(`
    SELECT
      c.name as category,
      SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END) as total_income,
      SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as total_expense
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.date LIKE ?
    GROUP BY c.id
  `, `${month}%`);

  // 2. Get previous month totals for comparison
  const [yearStr, monthStr] = month?.split('-') ?? [];
  let prevYear = parseInt(yearStr!);
  let prevMonth = parseInt(monthStr!) - 1;
  if (prevMonth === 0) {
    prevMonth = 12;
    prevYear--;
  }
  const prevMonthStr = `${prevYear}-${prevMonth.toString().padStart(2, '0')}`;
  
  const prevMonthTotals = await db.all(`
    SELECT
      c.name as category,
      SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END) as total_income,
      SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END) as total_expense
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.date LIKE ?
    GROUP BY c.id
  `, `${prevMonthStr}%`);

  // Map previous month totals by category for quick lookup
  const prevTotalsMap: Record<string, any> = {};
  for (const t of prevMonthTotals) {
    prevTotalsMap[t.category] = t;
  }

  // 3. Get budgets
  const budgets = await db.all(`
    SELECT c.name as category, b.amount
    FROM budgets b
    JOIN categories c ON b.category_id = c.id
  `);
  const budgetsMap: Record<string, number> = {};
  for (const b of budgets) {
    budgetsMap[b.category] = b.amount;
  }

  const result = {
    month,
    summary: currentMonthTotals.map(t => {
      const budget = budgetsMap[t.category];
      const prevData = prevTotalsMap[t.category];
      const isOverBudget = budget !== undefined ? t.total_expense > budget : false;
      const expenseChange = prevData ? t.total_expense - prevData.total_expense : 0;
      let trend = 'No previous data';
      if (prevData) {
        if (expenseChange > 0) trend = `Increased by ${expenseChange} compared to last month`;
        else if (expenseChange < 0) trend = `Decreased by ${Math.abs(expenseChange)} compared to last month`;
        else trend = `Same as last month`;
      }

      return {
        category: t.category,
        income: t.total_income,
        expense: t.total_expense,
        budget: budget || null,
        isOverBudget,
        trend
      };
    })
  };

  console.log(JSON.stringify(result, null, 2));
}

async function handleListCategories() {
  const db = await getDb();
  const categories = await db.all('SELECT name FROM categories ORDER BY name ASC');
  console.log(JSON.stringify({ categories: categories.map(c => c.name) }, null, 2));
}

async function handleGetTransactionsByDate(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: get-transactions-by-date <date: YYYY-MM-DD>');
    process.exit(1);
  }
  const date = args[0];

  const db = await getDb();
  const transactions = await db.all(`
    SELECT t.id, t.type, t.amount, c.name as category, t.date, t.description
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.date = ?
    ORDER BY t.id ASC
  `, date);

  console.log(JSON.stringify({ date, transactions }, null, 2));
}

async function handleUpdateTransaction(args: string[]) {
  if (args.length < 5) {
    console.error('Usage: update-transaction <id> <type: income|expense> <amount> <categoryName> <date: YYYY-MM-DD> [description]');
    process.exit(1);
  }
  const [idStr, type, amountStr, categoryName, date, ...descArgs] = args;
  const id = parseInt(idStr!);
  const description = descArgs.join(' ');
  const amount = parseFloat(amountStr!);

  if (isNaN(id)) {
    throw new Error('Transaction ID must be a number');
  }
  if (type !== 'income' && type !== 'expense') {
    throw new Error("Type must be 'income' or 'expense'");
  }
  if (isNaN(amount)) {
    throw new Error('Amount must be a number');
  }

  const db = await getDb();
  
  // Check if transaction exists
  const existing = await db.get('SELECT id FROM transactions WHERE id = ?', id);
  if (!existing) {
    throw new Error(`Transaction with ID ${id} not found.`);
  }

  // Create category if not exists
  let cat = await db.get('SELECT id FROM categories WHERE name = ?', categoryName);
  if (!cat) {
    const res = await db.run('INSERT INTO categories (name) VALUES (?)', categoryName);
    cat = { id: res.lastID };
    console.log(`Created new category: '${categoryName}'`);
  }

  await db.run(
    'UPDATE transactions SET type = ?, amount = ?, category_id = ?, date = ?, description = ? WHERE id = ?',
    type, amount, cat.id, date, description || null, id
  );

  console.log(`Successfully updated transaction ${id}.`);
}

async function handleDeleteTransaction(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: delete-transaction <id>');
    process.exit(1);
  }
  const id = parseInt(args[0]!);
  if (isNaN(id)) throw new Error('Transaction ID must be a number');

  const db = await getDb();
  const existing = await db.get('SELECT id FROM transactions WHERE id = ?', id);
  if (!existing) {
    throw new Error(`Transaction with ID ${id} not found.`);
  }

  await db.run('DELETE FROM transactions WHERE id = ?', id);
  console.log(`Successfully deleted transaction ${id}.`);
}

async function handleGetTransactionsByRange(args: string[]) {
  if (args.length < 2) {
    console.error('Usage: get-transactions-by-range <startDate: YYYY-MM-DD> <endDate: YYYY-MM-DD>');
    process.exit(1);
  }
  const [startDate, endDate] = args;
  
  const db = await getDb();
  const transactions = await db.all(`
    SELECT t.id, t.type, t.amount, c.name as category, t.date, t.description
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.date >= ? AND t.date <= ?
    ORDER BY t.date ASC, t.id ASC
  `, startDate, endDate);

  console.log(JSON.stringify({ startDate, endDate, transactions }, null, 2));
}

async function handleGetTransactionsByCategory(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: get-transactions-by-category <categoryName> [month: YYYY-MM]');
    process.exit(1);
  }
  const categoryName = args[0];
  const month = args[1];

  const db = await getDb();
  
  let query = `
    SELECT t.id, t.type, t.amount, c.name as category, t.date, t.description
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE c.name = ?
  `;
  const params: any[] = [categoryName];

  if (month) {
    query += ` AND t.date LIKE ?`;
    params.push(`${month}%`);
  }

  query += ` ORDER BY t.date ASC, t.id ASC`;

  const transactions = await db.all(query, ...params);
  console.log(JSON.stringify({ category: categoryName, month: month || 'all', transactions }, null, 2));
}

async function handleSearchTransactions(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: search-transactions <keyword>');
    process.exit(1);
  }
  const keyword = args.join(' ');
  
  const db = await getDb();
  const transactions = await db.all(`
    SELECT t.id, t.type, t.amount, c.name as category, t.date, t.description
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.description LIKE ?
    ORDER BY t.date DESC
  `, `%${keyword}%`);

  console.log(JSON.stringify({ keyword, transactions }, null, 2));
}

async function handleDeleteCategory(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: delete-category <categoryName>');
    process.exit(1);
  }
  const categoryName = args[0];

  const db = await getDb();
  const cat = await db.get('SELECT id FROM categories WHERE name = ?', categoryName);
  
  if (!cat) {
    throw new Error(`Category '${categoryName}' not found.`);
  }

  // Check for existing transactions
  const txCount = await db.get('SELECT COUNT(*) as count FROM transactions WHERE category_id = ?', cat.id);
  if (txCount.count > 0) {
    throw new Error(`Cannot delete category '${categoryName}' because it has ${txCount.count} transactions. Please reassign or delete them first.`);
  }

  // Delete budget if exists
  await db.run('DELETE FROM budgets WHERE category_id = ?', cat.id);
  
  // Delete category
  await db.run('DELETE FROM categories WHERE id = ?', cat.id);

  console.log(`Successfully deleted category '${categoryName}'.`);
}

async function handleRemoveBudget(args: string[]) {
  if (args.length < 1) {
    console.error('Usage: remove-budget <categoryName>');
    process.exit(1);
  }
  const categoryName = args[0];

  const db = await getDb();
  const cat = await db.get('SELECT id FROM categories WHERE name = ?', categoryName);
  
  if (!cat) {
    throw new Error(`Category '${categoryName}' not found.`);
  }

  const res = await db.run('DELETE FROM budgets WHERE category_id = ?', cat.id);
  if (res.changes && res.changes > 0) {
    console.log(`Successfully removed budget for category '${categoryName}'.`);
  } else {
    console.log(`No budget found for category '${categoryName}'.`);
  }
}

main();
