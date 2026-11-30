import { useReducer, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import FormField, { inputClass } from '../components/FormField'

const SPACES = [
  { id: 'quiet-desk', name: 'Quiet desk', capacity: 1 },
  { id: 'study-room', name: 'Study room', capacity: 4 },
  { id: 'group-room', name: 'Group room', capacity: 8 },
  { id: 'computer-lab', name: 'Computer lab', capacity: 12 },
]
const START_TIMES = Array.from({ length: 12 }, (_, i) => `${String(i + 9).padStart(2, '0')}:00`)
const DURATIONS = [1, 2, 3]
const CLOSING_HOUR = 21

const today = () => new Date().toLocaleDateString('en-CA')

const initialForm = {
  spaceId: '',
  date: '',
  startTime: '',
  duration: '1',
  attendees: '1',
  notes: '',
}

function formReducer(state, action) {
  switch (action.type) {
    case 'change':
      return { ...state, [action.field]: action.value }
    case 'reset':
      return initialForm
    default:
      return state
  }
}

function validate(form) {
  const errors = {}
  const space = SPACES.find((s) => s.id === form.spaceId)

  if (!space) errors.spaceId = 'Choose a space.'

  if (!form.date) errors.date = 'Choose a date.'
  else if (form.date < today()) errors.date = 'Choose today or a later date.'

  if (!form.startTime) {
    errors.startTime = 'Choose a start time.'
  } else {
    const startHour = Number(form.startTime.slice(0, 2))
    if (startHour + Number(form.duration) > CLOSING_HOUR) {
      errors.duration = 'Bookings must end by 21:00. Choose an earlier start or a shorter stay.'
    }
    if (form.date === today() && startHour <= new Date().getHours()) {
      errors.startTime = 'That time has already started. Choose a later time.'
    }
  }

  const people = Number(form.attendees)
  if (!Number.isInteger(people) || people < 1) {
    errors.attendees = 'Enter at least 1 person.'
  } else if (space && people > space.capacity) {
    errors.attendees = `${space.name} holds up to ${space.capacity} people.`
  }

  return errors
}

// Next week this becomes: axios.post(`${import.meta.env.VITE_API_URL}/bookings`, payload)
async function submitBooking(payload) {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return { ...payload, reference: `LB-${Date.now().toString(36).toUpperCase()}` }
}

export default function BookingPage() {
  const { user } = useAuth()
  const [form, dispatch] = useReducer(formReducer, initialForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const space = SPACES.find((s) => s.id === form.spaceId)

  const handleChange = (e) =>
    dispatch({ type: 'change', field: e.target.name, value: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const startHour = Number(form.startTime.slice(0, 2))
    const payload = {
      spaceId: form.spaceId,
      date: form.date,
      startTime: form.startTime,
      endTime: `${String(startHour + Number(form.duration)).padStart(2, '0')}:00`,
      attendees: Number(form.attendees),
      notes: form.notes.trim(),
    }

    setSubmitting(true)
    const booking = await submitBooking(payload)
    setSubmitting(false)
    setConfirmation(booking)
    dispatch({ type: 'reset' })
  }

  if (confirmation) {
    const booked = SPACES.find((s) => s.id === confirmation.spaceId)
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-3xl font-bold">Booking request ready</h1>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-white p-5">
          <dt className="text-slate-500">Reference</dt>
          <dd>{confirmation.reference}</dd>
          <dt className="text-slate-500">Space</dt>
          <dd>{booked?.name}</dd>
          <dt className="text-slate-500">Date</dt>
          <dd>{confirmation.date}</dd>
          <dt className="text-slate-500">Time</dt>
          <dd>
            {confirmation.startTime} to {confirmation.endTime}
          </dd>
          <dt className="text-slate-500">People</dt>
          <dd>{confirmation.attendees}</dd>
          {confirmation.notes && (
            <>
              <dt className="text-slate-500">Notes</dt>
              <dd>{confirmation.notes}</dd>
            </>
          )}
        </dl>
        <p className="mt-4 text-sm text-slate-600">
          This is the form only. The request is not sent to the server yet, because the
          bookings endpoint arrives next week.
        </p>
        <button
          onClick={() => setConfirmation(null)}
          className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold"
        >
          Make another booking
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-3xl font-bold">Book a space</h1>
      <p className="mt-1 text-slate-600">Booking as {user?.email}. The library is open 09:00 to 21:00.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <FormField label="Space" htmlFor="spaceId" error={errors.spaceId}>
          <select
            id="spaceId"
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Choose a space</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (up to {s.capacity})
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Date" htmlFor="date" error={errors.date}>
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

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Start time" htmlFor="startTime" error={errors.startTime}>
            <select
              id="startTime"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Choose a time</option>
              {START_TIMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="How long" htmlFor="duration" error={errors.duration}>
            <select
              id="duration"
              name="duration"
              value={form.duration}
              onChange={handleChange}
              className={inputClass}
            >
              {DURATIONS.map((h) => (
                <option key={h} value={h}>
                  {h} {h === 1 ? 'hour' : 'hours'}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          label="People"
          htmlFor="attendees"
          error={errors.attendees}
          hint={space ? `${space.name} holds up to ${space.capacity}.` : undefined}
        >
          <input
            id="attendees"
            name="attendees"
            type="number"
            min="1"
            value={form.attendees}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <FormField label="Notes (optional)" htmlFor="notes">
          <textarea
            id="notes"
            name="notes"
            rows="3"
            value={form.notes}
            onChange={handleChange}
            className={inputClass}
          />
        </FormField>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {submitting ? 'Preparing request…' : 'Request booking'}
        </button>
      </form>
    </div>
  )
}