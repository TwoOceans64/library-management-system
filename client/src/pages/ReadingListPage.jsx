import { Link } from 'react-router-dom'
import BookCover from '../components/BookCover'
import { useReadingList } from '../context/ReadingListContext'

export default function ReadingListPage() {
  const { books, remove, clear } = useReadingList()

  if (books.length === 0) {
    return (
      <div className="py-6">
        <h1 className="font-serif text-3xl font-bold">Reading list</h1>
        <p className="mt-3 max-w-prose text-slate-600">
          Your list is empty. Open a book in the catalog and choose Add to reading list to
          save it here.
        </p>
        <Link to="/" className="mt-4 inline-block font-semibold underline">
          Browse the catalog
        </Link>
      </div>
    )
  }

  const handleClear = () => {
    if (window.confirm('Remove all books from your reading list?')) clear()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold">
          Reading list{' '}
          <span className="text-lg font-normal text-slate-500">({books.length})</span>
        </h1>
        <button
          onClick={handleClear}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold"
        >
          Clear list
        </button>
      </div>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {books.map((book) => (
          <div key={book.id}>
            <Link
              to={`/books/${book.id}`}
              className="block rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-4"
            >
              <BookCover book={book} />
            </Link>
            <button
              onClick={() => remove(book.id)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}