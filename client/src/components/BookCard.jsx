import { Link } from 'react-router-dom'
import BookCover from './BookCover'
import { useReadingList } from '../context/ReadingListContext'
import { StarDisplay } from './StarRating'

export default function BookCard({ book }) {
  const { has, add, remove } = useReadingList()
  const saved = has(book.id)
  const inStock = book.availableCopies > 0

  return (
    <div>
      <Link
        to={`/books/${book.id}`}
        className="block rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-4"
      >
        <BookCover book={book} />
      </Link>
      <p className="mt-2 text-sm text-slate-600">
        {inStock
          ? `${book.availableCopies} of ${book.totalCopies} available`
          : 'All copies out'}
      </p>
      <div className="mt-1">
        <StarDisplay value={book.averageRating} count={book.reviewCount} />
      </div>
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => (saved ? remove(book.id) : add(book))}
        className={`mt-2 w-full rounded-lg border px-3 py-1.5 text-sm font-semibold ${
          saved
            ? 'border-slate-300 bg-white text-slate-700'
            : 'border-slate-900 bg-slate-900 text-white'
        }`}
      >
        {saved ? 'Remove from list' : 'Add to reading list'}
      </button>
    </div>
  )
}