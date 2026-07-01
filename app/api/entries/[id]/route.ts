import { NextRequest } from 'next/server'
import db from '@/lib/db'
import { entrySchema } from '@/lib/schema'

type Params = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params
  const body = await request.json()
  const result = entrySchema.safeParse(body)

  if (!result.success) {
    return Response.json({ errors: result.error.flatten().fieldErrors }, { status: 422 })
  }

  const { first_name, last_name, email_address, phone_number, date_of_birth, country, terms_agreed } = result.data
  const now = new Date().toISOString()
  const toStr = (v: string | undefined) => (v == null || v === '' ? null : v)

  const info = db
    .prepare(`
      UPDATE entries
      SET first_name = ?, last_name = ?, email_address = ?,
          phone_number = ?, date_of_birth = ?, country = ?,
          terms_agreed = ?, updated_at = ?
      WHERE id = ?
    `)
    .run(
      first_name, last_name, email_address,
      toStr(phone_number),
      toStr(date_of_birth),
      toStr(country),
      terms_agreed != null ? (terms_agreed ? 1 : 0) : null,
      now, id
    )

  if (info.changes === 0) {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  return Response.json({ ok: true })
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params

  const info = db.prepare('DELETE FROM entries WHERE id = ?').run(id)

  if (info.changes === 0) {
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  return Response.json({ ok: true })
}
