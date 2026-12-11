import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import BookCover from '../components/BookCover'
import ReviewSection from '../components/ReviewSection'
import { StarDisplay } from '../components/StarRating'
import { useReadingList } from '../context/ReadingListContext'

export default function BookDetail() {
  const { id } = useParams()
  const { has, add, remove } = useReadingList()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        setBook(res.data)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return
        const status = err.response?.status
        setError(
          status === 404 || status === 400
            ? 'This book does not exist.'
            : 'Could not load this book. Check that the API is running.',
        )
        setLoading(false)
      })

    return () => controller.abort()
  }, [id])

  // Refreshes the average rating after a review is posted or deleted
  const refreshBook = () =>
    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`)
      .then((res) => setBook(res.data))
      .catch(() => {})

  const back = (
    <Link to="/" className="mb-6 inline-block font-semibold text-slate-700 underline">
      Back to catalog
    </Link>
  )

  if (loading) {
    return (
      <div aria-busy="true">
        {back}
        <p className="text-slate-600">Loading book…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        {back}
        <p className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">{error}</p>
      </div>
    )
  }

  const saved = has(book.id)

  return (
    <div>
      {back}
      <div className="grid gap-8 sm:grid-cols-[220px_1fr]">
        <div className="max-w-55">
          <BookCover book={book} />
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold">{book.title}</h1>
          <p className="mt-1 text-lg text-slate-600">{book.author}</p>
          <div className="mt-2">
            <StarDisplay value={book.averageRating} count={book.reviewCount} />
          </div>
          <dl className="mt-6 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-slate-500">Genre</dt>
            <dd>{book.genre.name}</dd>
            <dt className="text-slate-500">ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt className="text-slate-500">Availability</dt>
            <dd>
              {book.availableCopies > 0
                ? `${book.availableCopies} of ${book.totalCopies} copies available`
                : 'All copies are out'}
            </dd>
          </dl>
          <p className="mt-6 max-w-prose text-slate-700">{book.description}</p>
          <button
            type="button"
            onClick={() => (saved ? remove(book.id) : add(book))}
            className={`mt-6 rounded-lg border px-4 py-2 font-semibold ${
              saved
                ? 'border-slate-300 bg-white text-slate-700'
                : 'border-slate-900 bg-slate-900 text-white'
            }`}
          >
            {saved ? 'Remove from reading list' : 'Add to reading list'}
          </button>
        </div>
      </div>

      <div className="mt-12 border-t border-slate-200 pt-8">
        <ReviewSection bookId={book.id} onChanged={refreshBook} />
      </div>
    </div>
  )
}