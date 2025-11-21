import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import BookListPage from './pages/BookListPage.jsx';
import BookDetailsPage from './pages/BookDetailsPage.jsx';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <Link to="/" className="logo">
          Boundless Reads
        </Link>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<BookListPage />} />
          <Route path="/books/:id" element={<BookDetailsPage />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <span>Chandler Silk & Senna Kerstens - 2025</span>
      </footer>
    </div>
  );
}
