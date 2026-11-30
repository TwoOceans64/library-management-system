import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useReadingList } from '../context/ReadingListContext'

const linkClass = ({ isActive }) =>
  `rounded-md px-2 py-1 text-sm font-semibold ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
  }`

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { count } = useReadingList()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link to="/" className="font-serif text-2xl font-bold">
          Library catalog
        </Link>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
          <NavLink to="/" end className={linkClass}>
            Catalog
          </NavLink>
          <NavLink to="/reading-list" className={linkClass}>
            Reading list{count > 0 ? ` (${count})` : ''}
          </NavLink>
          <NavLink to="/book-space" className={linkClass}>
            Book a space
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2 text-sm">
          {isAuthenticated ? (
            <>
              <span className="text-slate-600">{user?.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}