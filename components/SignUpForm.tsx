'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { entrySchema, type EntryInput } from '@/lib/schema'
import { COUNTRIES } from '@/lib/countries'
import '@/components/form.css'

export default function SignUpForm() {
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EntryInput>({
    resolver: zodResolver(entrySchema),
  })

  async function onSubmit(data: EntryInput) {
    setServerError(null)
    const res = await fetch('/api/entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      setSubmitted(true)
    } else {
      setServerError('Something went wrong. Please try again.')
    }
  }

  if (submitted) {
    return (
      <section id="submitted" className="flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-xl shadow-md p-8 text-center">
          <p className="text-lg font-semibold text-gray-800 mb-4">You signed up!</p>
          <button
            className="submit-button hover:bg-blue-600 text-white text-lrg transition-colors"
            onClick={() => {
              reset()
              setSubmitted(false)
            }}
          >
            Sign up again
          </button>
        </div>
      </section>
    )
  }

  return (
    <section id="signup" className="flex items-center justify-center">
      <div className="w-full max-w-[974] max-lg:max-w-[328] bg-white signup">
        <h2 className="mb-2 text-lrg">Personal Information</h2>
        <p className="mb-2">Please fill in all mandatory fields</p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-[720]">

          <div className='field-wrapper'>
            <div className="flex flex-col relative">
              <label htmlFor="first_name" className="hidden-label">First Name</label>
              <input
                id="first_name"
                type="text"
                placeholder="*First Name"
                {...register('first_name')}
                className={`field ${errors.first_name ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.first_name && <span className="errors">{errors.first_name.message}</span>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="last_name" className="hidden-label">Last Name</label>
              <input
                id="last_name"
                type="text"
                placeholder="*Last Name"
                {...register('last_name')}
                className={`field ${errors.last_name ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.last_name && <span className="errors">{errors.last_name.message}</span>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="email_address" className="hidden-label">Email Address</label>
              <input
                id="email_address"
                type="email"
                placeholder="*Email"
                {...register('email_address')}
                className={`field ${errors.email_address ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.email_address && <span className="errors">{errors.email_address.message}</span>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="phone_number" className="hidden-label">Phone Number <span className="text-gray-400">(optional)</span></label>
              <input
                id="phone_number"
                type="tel"
                placeholder="Phone Number"
                {...register('phone_number')}
                className={`field ${errors.phone_number ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.phone_number && <span className="errors">{errors.phone_number.message}</span>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="country" className="hidden-label">Country <span className="text-gray-400">(optional)</span></label>
              <select
                id="country"
                {...register('country')}
                className={`field ${errors.country ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">Choose a Country</option>
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
              {errors.country && <span className="errors">{errors.country.message}</span>}
            </div>

            <div className="flex flex-col relative">
              <label htmlFor="date_of_birth" className="hidden-label">Date of Birth <span className="text-gray-400">(optional)</span></label>
              <input
                id="date_of_birth"
                type="date"
                placeholder="Date of Birth"
                min="1900-01-01"
                max={new Date().toISOString().slice(0, 10)}
                {...register('date_of_birth')}
                className={`field ${errors.date_of_birth ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.date_of_birth && <span className="errors">{errors.date_of_birth.message}</span>}
            </div>
          </div>

          <div className="flex flex-col relative">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                {...register('terms_agreed')}
                className="h-4 w-4"
              />
              <span>I have read and agree to the <a href="#" className="inline-link">Terms and Conditions</a> and the <a href="#" className="inline-link">Privacy Policy</a></span>
            </label>
            {errors.terms_agreed && <span className="errors">{errors.terms_agreed.message}</span>}
          </div>

          {serverError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full submit-button disabled:opacity-50 disabled:cursor-not-allowed text-lrg transition-colors mt-2"
          >
            {isSubmitting ? 'Submitting…' : 'Submit >'}
          </button>
        </form>
        <img className="signup-image" src="/signup-image.svg" alt="Signup form illustration" />
      </div>
    </section>
  )
}
