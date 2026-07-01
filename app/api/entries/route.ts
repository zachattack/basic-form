import { NextRequest } from 'next/server'
import db from '@/lib/db'
import { entrySchema } from '@/lib/schema'
import type { Entry } from '@/lib/schema'

const PAGE_SIZE = 25

export async function GET(request: NextRequest) {
  const page = Math.max(1, parseInt(request.nextUrl.searchParams.get('page') ?? '1', 10))
  const offset = (page - 1) * PAGE_SIZE

  const rows = db
    .prepare('SELECT * FROM entries ORDER BY id DESC LIMIT ? OFFSET ?')
    .all(PAGE_SIZE, offset) as Entry[]

  const { total } = db.prepare('SELECT COUNT(*) as total FROM entries').get() as { total: number }

  return Response.json({ rows, total })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const result = entrySchema.safeParse(body)

  if (!result.success) {
    return Response.json({ errors: result.error.flatten().fieldErrors }, { status: 422 })
  }

  const { first_name, last_name, email_address, phone_number, date_of_birth, country, terms_agreed } = result.data
  const now = new Date().toISOString()
  const toStr = (v: string | undefined) => (v == null || v === '' ? null : v)

  const { lastInsertRowid } = db
    .prepare(`
      INSERT INTO entries
        (first_name, last_name, email_address, phone_number, date_of_birth, country, terms_agreed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      first_name, last_name, email_address,
      toStr(phone_number),
      toStr(date_of_birth),
      toStr(country),
      terms_agreed != null ? (terms_agreed ? 1 : 0) : null,
      now, now
    )

  return Response.json({ id: Number(lastInsertRowid) }, { status: 201 })
}
