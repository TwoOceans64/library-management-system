import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'

const STORAGE_KEY = 'library_reading_list'
const ReadingListContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return state.some((b) => b.id === action.book.id)
        ? state
        : [...state, action.book]
    case 'remove':
      return state.filter((b) => b.id !== action.id)
    case 'clear':
      return []
    default:
      return state
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

// Keep only what the list needs, so saved data stays small
const pick = (book) => ({
  id: book.id,
  title: book.title,
  author: book.author,
  genreId: book.genreId,
  genreName: book.genre?.name ?? '',
  coverImage: book.coverImage ?? null,
})

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(reducer, [], load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
    } catch {
      /* storage unavailable */
    }
  }, [books])

  const value = useMemo(
    () => ({
      books,
      count: books.length,
      has: (id) => books.some((b) => b.id === id),
      add: (book) => dispatch({ type: 'add', book: pick(book) }),
      remove: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [books],
  )

  return (
    <ReadingListContext.Provider value={value}>{children}</ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext)
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>')
  return ctx
}