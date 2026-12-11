import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { StarInput } from './StarRating'
import { getErrorMessage } from '../utils/errors'

const API = import.meta.env.VITE_API_URL

export default function ReviewSection({ bookId, onChanged }) {
  const { user, isAuthenticated } = useAuth()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/books/${bookId}/reviews`)
      setReviews(res.data)
      setLoadError('')
    } catch (err) {
      setLoadError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [bookId])

  useEffect(() => {
    load()
  }, [load])

  const mine = reviews.find((r) => user && r.userId === Number(user.id))

  // Fill the form with the user's existing review so they can edit it
  useEffect(() => {
    setRating(mine?.rating ?? 0)
    setComment(mine?.comment ?? '')
  }, [mine?.id, mine?.rating, mine?.comment])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating < 1) {
      setFormError('Choose a star rating first.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await axios.post(`${API}/books/${bookId}/reviews`, {
        rating,
        comment: comment.trim() || undefined,
      })
      await load()
      onChanged?.()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/reviews/${id}`)
      await load()
      onChanged?.()
    } catch (err) {
      setFormError(getErrorMessage(err))
    }
  }

  return (
    <section aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-serif text-2xl font-bold">
        Reviews
      </h2>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mt-4 max-w-lg space-y-3" noValidate>
          <p className="text-sm font-semibold text-slate-700">
            {mine ? 'Your review' : 'Write a review'}
          </p>
          <StarInput value={rating} onChange={setRating} />
          <label htmlFor="comment" className="sr-only">
            Comment
          </label>
          <textarea
            id="comment"
            rows="3"
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you think? (optional)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
          />
          {formError && (
            <p className="text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Saving…' : mine ? 'Update review' : 'Post review'}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-slate-600">
          <Link to="/login" className="font-semibold underline">
            Log in
          </Link>{' '}
          to rate this book.
        </p>
      )}

      <div className="mt-8 space-y-5">
        {loading && <p className="text-slate-600">Loading reviews…</p>}
        {loadError && <p className="text-red-700">{loadError}</p>}
        {!loading && !loadError && reviews.length === 0 && (
          <p className="text-slate-600">No reviews yet. Be the first to share what you thought.</p>
        )}
        {reviews.map((r) => (
          <article key={r.id} className="max-w-prose border-b border-slate-200 pb-4">
            <p className="text-sm">
              <span
                aria-label={`${r.rating} out of 5 stars`}
                className="mr-2 text-amber-600"
              >
                {'★'.repeat(r.rating)}
                <span className="text-slate-300">{'★'.repeat(5 - r.rating)}</span>
              </span>
              <span className="font-semibold">{r.reviewer}</span>
              <span className="ml-2 text-slate-500">
                {new Date(r.createdAt).toLocaleDateString()}
              </span>
            </p>
            {r.comment && <p className="mt-1 text-slate-700">{r.comment}</p>}
            {user && (r.userId === Number(user.id) || user.role === 'LIBRARIAN') && (
              <button
                onClick={() => handleDelete(r.id)}
                className="mt-2 text-sm font-semibold text-red-700 underline"
              >
                Delete
              </button>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
