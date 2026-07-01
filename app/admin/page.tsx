'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { entrySchema, type Entry, type EntryInput } from '@/lib/schema'
import { COUNTRIES } from '@/lib/countries'

const PAGE_SIZE = 25

function useEntries(page: number) {
  const [data, setData] = useState<{ rows: Entry[]; total: number; loading: boolean }>({
    rows: [],
    total: 0,
    loading: true,
  })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetch(`/api/entries?page=${page}`)
      .then(r => r.json())
      .then(d => {
        if (!cancelled) setData({ rows: d.rows, total: d.total, loading: false })
      })
    return () => { cancelled = true }
  }, [page, tick])

  return { ...data, reload: () => setTick(t => t + 1) }
}

function CountrySelect({ registration, error }: { registration: object; error?: string }) {
  return (
    <>
      <select {...(registration as React.SelectHTMLAttributes<HTMLSelectElement>)}>
        <option value="">Select…</option>
        {COUNTRIES.map(c => (
          <option key={c.code} value={c.code}>{c.name}</option>
        ))}
      </select>
      {error && <span> {error}</span>}
    </>
  )
}

function CreateForm({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<EntryInput>({ resolver: zodResolver(entrySchema) })

  async function onSubmit(data: EntryInput) {
    await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    reset()
    onSave()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div>
        <label>First Name</label>
        <input type="text" {...register('first_name')} />
        {errors.first_name && <span> {errors.first_name.message}</span>}
      </div>
      <div>
        <label>Last Name</label>
        <input type="text" {...register('last_name')} />
        {errors.last_name && <span> {errors.last_name.message}</span>}
      </div>
      <div>
        <label>Email</label>
        <input type="email" {...register('email_address')} />
        {errors.email_address && <span> {errors.email_address.message}</span>}
      </div>
      <div>
        <label>Phone</label>
        <input type="tel" placeholder="+12025551234" {...register('phone_number')} />
        {errors.phone_number && <span> {errors.phone_number.message}</span>}
      </div>
      <div>
        <label>Date of Birth</label>
        <input type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} {...register('date_of_birth')} />
        {errors.date_of_birth && <span> {errors.date_of_birth.message}</span>}
      </div>
      <div>
        <label>Country</label>
        <CountrySelect registration={register('country')} error={errors.country?.message} />
      </div>
      <div>
        <label>
          <input type="checkbox" {...register('terms_agreed')} />
          {' '}Agrees to terms
        </label>
        {errors.terms_agreed && <span> {errors.terms_agreed.message}</span>}
      </div>
      <button type="submit" disabled={isSubmitting}>Save</button>
      {' '}
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  )
}

function EditRow({ entry, onSave, onCancel }: { entry: Entry; onSave: () => void; onCancel: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<EntryInput>({
      resolver: zodResolver(entrySchema),
      defaultValues: {
        first_name: entry.first_name,
        last_name: entry.last_name,
        email_address: entry.email_address,
        phone_number: entry.phone_number ?? undefined,
        date_of_birth: entry.date_of_birth ?? undefined,
        country: entry.country ?? undefined,
        terms_agreed: entry.terms_agreed != null ? Boolean(entry.terms_agreed) : undefined,
      },
    })

  async function onSubmit(data: EntryInput) {
    await fetch(`/api/entries/${entry.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    onSave()
  }

  return (
    <tr>
      <td>{entry.id}</td>
      <td>
        <input type="text" {...register('first_name')} />
        {errors.first_name && <span> {errors.first_name.message}</span>}
      </td>
      <td>
        <input type="text" {...register('last_name')} />
        {errors.last_name && <span> {errors.last_name.message}</span>}
      </td>
      <td>
        <input type="email" {...register('email_address')} />
        {errors.email_address && <span> {errors.email_address.message}</span>}
      </td>
      <td>
        <input type="tel" {...register('phone_number')} />
        {errors.phone_number && <span> {errors.phone_number.message}</span>}
      </td>
      <td>
        <input type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} {...register('date_of_birth')} />
        {errors.date_of_birth && <span> {errors.date_of_birth.message}</span>}
      </td>
      <td>
        <CountrySelect registration={register('country')} error={errors.country?.message} />
      </td>
      <td>
        <input type="checkbox" {...register('terms_agreed')} />
        {errors.terms_agreed && <span> {errors.terms_agreed.message}</span>}
      </td>
      <td>{entry.created_at}</td>
      <td>{entry.updated_at}</td>
      <td>
        <button onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>Save</button>
        {' | '}
        <button onClick={onCancel}>Cancel</button>
      </td>
    </tr>
  )
}

export default function AdminPage() {
  const [page, setPage] = useState(1)
  const { rows, total, loading, reload } = useEntries(page)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  const totalPages = Math.ceil(total / PAGE_SIZE)

  async function handleDelete(id: number) {
    await fetch(`/api/entries/${id}`, { method: 'DELETE' })
    reload()
  }

  return (
    <div className="w-auto bg-white signup p-8 m-8">
      <h1>Admin — {total} entries</h1>

      <button className='button text-lrg' onClick={() => setShowCreateForm(v => !v)}>
        {showCreateForm ? 'Cancel' : 'Add new entry'}
      </button>

      {showCreateForm && (
        <CreateForm
          onSave={() => { setShowCreateForm(false); reload() }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {loading ? (
        <p>Loading…</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Date of Birth</th>
              <th>Country</th>
              <th>Terms</th>
              <th>Created At</th>
              <th>Updated At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(entry =>
              editingId === entry.id ? (
                <EditRow
                  key={entry.id}
                  entry={entry}
                  onSave={() => { setEditingId(null); reload() }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <tr key={entry.id}>
                  <td>{entry.id}</td>
                  <td>{entry.first_name}</td>
                  <td>{entry.last_name}</td>
                  <td>{entry.email_address}</td>
                  <td>{entry.phone_number}</td>
                  <td>{entry.date_of_birth}</td>
                  <td>{entry.country}</td>
                  <td>{entry.terms_agreed ? 'Yes' : 'No'}</td>
                  <td>{entry.created_at}</td>
                  <td>{entry.updated_at}</td>
                  <td>
                    <button onClick={() => setEditingId(entry.id)}>Edit</button>
                    {' | '}
                    <button onClick={() => handleDelete(entry.id)}>Delete</button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      )}

      {totalPages > 1 && (
        <div>
          <button onClick={() => setPage(p => p - 1)} disabled={page <= 1}>Prev</button>
          {' '}
          <span>Page {page} of {totalPages}</span>
          {' '}
          <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>Next</button>
        </div>
      )}
    </div>
  )
}
