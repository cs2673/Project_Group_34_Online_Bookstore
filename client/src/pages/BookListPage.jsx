import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchBooks } from '../api.js';
import BookCard from '../components/BookCard.jsx';

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    title: searchParams.get('title') || '',
    author: searchParams.get('author') || '',
    genre: searchParams.get('genre') || '',
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError('');
      try {
        const params = Object.fromEntries(
          [...searchParams.entries()].filter(([, v]) => v)
        );
        const data = await fetchBooks(params);
        setBooks(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [searchParams]);

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v) next[k] = v;
    });
    setSearchParams(next);
  }

  function handleClear() {
    setFilters({ title: '', author: '', genre: '' });
    setSearchParams({});
  }

  return (
    <div className="book-list-page">
      <section className="search-section">
        <h1>Explore Books</h1>
        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Search by title"
            value={filters.title}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="author"
            placeholder="Search by author"
            value={filters.author}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="genre"
            placeholder="Search by genre"
            value={filters.genre}
            onChange={handleInputChange}
          />
          <button type="submit">Search</button>
          <button type="button" className="secondary" onClick={handleClear}>
            Clear
          </button>
        </form>
      </section>

      <section className="results-section">
        {loading && <p>Loading books…</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && books.length === 0 && (
          <p>No books found. Try adjusting your filters.</p>
        )}

        <div className="book-grid">
          {books.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      </section>
    </div>
  );
}