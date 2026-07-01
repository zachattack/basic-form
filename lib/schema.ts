import { z } from 'zod'
import { COUNTRY_CODES } from './countries'

const nameField = z.string().min(2).max(128)

const today = () => new Date().toISOString().slice(0, 10)

export const entrySchema = z.object({
  first_name: nameField,
  last_name: nameField,
  email_address: z.email(),
  phone_number: z.string().optional().refine(
    v => v == null || v === '' || /^\+?[1-9]\d{7,14}$/.test(v),
    { message: 'Must be a valid phone number (E.164)' }
  ),
  date_of_birth: z.string().optional().refine(v => {
    if (v == null || v === '') return true
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
    const d = new Date(v + 'T00:00:00Z')
    return !isNaN(d.getTime()) && v >= '1900-01-01' && v <= today()
  }, { message: 'Date must be between 1900-01-01 and today' }),
  country: z.string().optional().refine(
    v => v == null || v === '' || COUNTRY_CODES.includes(v),
    { message: 'Invalid country' }
  ),
  terms_agreed: z.boolean().optional(),
})

export type EntryInput = z.infer<typeof entrySchema>

export type Entry = {
  id: number
  first_name: string
  last_name: string
  email_address: string
  phone_number: string | null
  date_of_birth: string | null
  country: string | null
  terms_agreed: number | null
  created_at: string
  updated_at: string
}
