import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import FormField, { inputClass } from '../components/FormField'

const SPACES = [
  { id: 'quiet-desk', name: 'Quiet desk', capacity: 1 },
  { id: 'study-room', name: 'Study room', capacity: 4 },
  { id: 'group-room', name: 'Group room', capacity: 8 },
  { id: 'computer-lab', name: 'Computer lab', capacity: 12 },
]

const today = () => new Date().toISOString().split('T')[0]

export default function SpaceBookingPage() {
  const { user } = useAuth()

  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })

  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const validate = () => {
    const newErrors = {}

    if (!form.spaceId) {
      newErrors.spaceId = 'Please select a space.'
    }

    if (!form.date) {
      newErrors.date = 'Please select a date.'
    }

    if (!form.startTime) {
      newErrors.startTime = 'Please select a start time.'
    }

    if (!form.endTime) {
      newErrors.endTime = 'Please select an end time.'
    }

    if (
      form.startTime &&
      form.endTime &&
      form.endTime <= form.startTime
    ) {
      newErrors.endTime =
        'End time must be later than start time.'
    }

    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const validationErrors = validate()

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setSubmitted(true)
  }

  if (submitted) {
    const selectedSpace = SPACES.find(
      (space) => space.id === form.spaceId
    )

    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-3xl font-bold">
          Booking Request Submitted
        </h1>

        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
          <p>
            <strong>Space:</strong> {selectedSpace?.name}
          </p>

          <p>
            <strong>Date:</strong> {form.date}
          </p>

          <p>
            <strong>Start Time:</strong> {form.startTime}
          </p>

          <p>
            <strong>End Time:</strong> {form.endTime}
          </p>
        </div>

        <button
          onClick={() => setSubmitted(false)}
          className="mt-4 rounded-lg border border-slate-300 px-4 py-2 font-semibold"
        >
          Make Another Booking
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-3xl font-bold">
        Book a Space
      </h1>

      <p className="mt-2 text-slate-600">
        Booking as {user?.email}
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4"
        noValidate
      >
        <FormField
          label="Space"
          htmlFor="spaceId"
          error={errors.spaceId}
        >
          <select
            id="spaceId"
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Choose a space</option>

            {SPACES.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Date"
          htmlFor="date"
          error={errors.date}
        >
          <input
            id="date"
            name="date"
            type="date"
            min={today()}
            value={form.date}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="Start Time"
          htmlFor="startTime"
          error={errors.startTime}
        >
          <input
            id="startTime"
            name="startTime"
            type="time"
            value={form.startTime}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField
          label="End Time"
          htmlFor="endTime"
          error={errors.endTime}
        >
          <input
            id="endTime"
            name="endTime"
            type="time"
            value={form.endTime}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <button
          type="submit"
          className="w-full rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white"
        >
          Submit Booking
        </button>
      </form>
    </div>
  )
}