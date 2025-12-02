import React from 'react';
import { Routes, Route, Link, NavLink } from 'react-router-dom';
import BookListPage from './pages/BookListPage.jsx';
import BookDetailsPage from './pages/BookDetailsPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { useAuth } from './AuthContext.jsx';

export default function App() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="logo">
          Boundless Reads
        </Link>
        <nav className="main-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Browse
          </NavLink>

          <div className="nav-spacer" />

          {!isAuthenticated && (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                Log In
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  isActive ? 'nav-link active nav-cta' : 'nav-link nav-cta'
                }
              >
                Sign Up
              </NavLink>
            </>
          )}

          {isAuthenticated && (
            <div className="nav-user">
              <span className="nav-user-name">
                {user?.display_name || 'Account'}
              </span>

              {/* Profile link */}
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  isActive ? 'nav-link active' : 'nav-link'
                }
              >
                Profile
              </NavLink>

              <button className="nav-link nav-logout" onClick={logout}>
                Log Out
              </button>
            </div>
          )}
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<BookListPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/users/:id" element={<ProfilePage mode="public" />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <span>Boundless Reads · Chandler Silk &amp; Senna Kerstens</span>
      </footer>
    </div>
  );
}
