import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = path.join(process.cwd(), 'db', 'data.sqlite')
const SCHEMA_VERSION = 2

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined
}

function initDb(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  const db = new Database(DB_PATH)

  const { user_version } = db.prepare('PRAGMA user_version').get() as { user_version: number }
  if (user_version !== SCHEMA_VERSION) {
    db.exec('DROP TABLE IF EXISTS entries')
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email_address TEXT NOT NULL,
      phone_number TEXT,
      date_of_birth TEXT,
      country TEXT,
      terms_agreed INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `)

  db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`)

  const count = (db.prepare('SELECT COUNT(*) as n FROM entries').get() as { n: number }).n
  if (count === 0) {
    const now = new Date().toISOString()
    const insert = db.prepare(`
      INSERT INTO entries
        (first_name, last_name, email_address, phone_number, date_of_birth, country, terms_agreed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const seeds = [
      ['Alice', 'Anderson', 'alice@example.com', '+12025550101', '1990-03-15', 'US', 1],
      ['Bob', 'Baker', 'bob@example.com', '+14155550102', '1985-07-22', 'CA', 1],
      ['Carol', 'Clark', 'carol@example.com', '+447911123456', '1992-11-08', 'GB', 1],
      ['David', 'Davis', 'david@example.com', null, null, null, null],
      ['Eve', 'Evans', 'eve@example.com', '+4930123456789', '2000-06-14', 'DE', 0],
    ]
    for (const [first, last, email, phone, dob, country, terms] of seeds) {
      insert.run(first, last, email, phone, dob, country, terms, now, now)
    }
  }

  return db
}

const db: Database.Database = global.__db ?? (global.__db = initDb())

export default db
