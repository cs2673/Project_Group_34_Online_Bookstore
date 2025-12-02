import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchBooks, fetchSuggestions } from '../api.js';
import BookCard from '../components/BookCard.jsx';

const GENRE_OPTIONS = [
  'Fantasy',
  'Horror',
  'Romance',
  'Adventure',
  'Mystery',
  'Gothic',
  'Science Fiction',
  "Children's",
];

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    title: searchParams.get('title') || '',
    author: searchParams.get('author') || '',
    genre: searchParams.get('genre') || '',
    minRating: searchParams.get('minRating') || '',
    yearMin: searchParams.get('yearMin') || '',
    yearMax: searchParams.get('yearMax') || '',
  });

  const [selectedGenres, setSelectedGenres] = useState(() => {
    const genresParam = searchParams.get('genres');
    return genresParam ? genresParam.split(',').filter(Boolean) : [];
  });

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeField, setActiveField] = useState(null);
  const suggestTimerRef = useRef(null);

  const [showAdvanced, setShowAdvanced] = useState(false);

  //load books when query params change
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

  function toggleGenre(genre) {
    setSelectedGenres((prev) => {
      if (prev.includes(genre)) {
        return prev.filter((g) => g !== genre);
      }
      return [...prev, genre];
    });
  }

  async function loadSuggestions(value, field) {
    if (!value) {
      setSuggestions([]);
      return;
    }
    try {
      const data = await fetchSuggestions(value, field);
      setSuggestions(data);
    } catch (e) {
      console.error('Suggestion error', e);
    }
  }

  function handleFieldChange(e, field) {
    const { name, value } = e.target;
    handleInputChange(e);
    setActiveField(field);
    setShowSuggestions(true);

    if (suggestTimerRef.current) {
      clearTimeout(suggestTimerRef.current);
    }
    suggestTimerRef.current = setTimeout(() => {
      loadSuggestions(value, field);
    }, 200);
  }

  function applySuggestion(suggestion) {
    const { value, type } = suggestion;
    const nextFilters = { ...filters };

    if (type === 'title') {
      nextFilters.title = value;
    } else if (type === 'author') {
      nextFilters.author = value;
    } else if (type === 'genre') {
      nextFilters.genre = value;
    }

    setFilters(nextFilters);
    setShowSuggestions(false);
    setSuggestions([]);
    setActiveField(null);

    const params = {};
    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v) params[k] = v;
    });
    if (selectedGenres.length) {
      params.genres = selectedGenres.join(',');
    }
    setSearchParams(params);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params[k] = v;
    });
    if (selectedGenres.length) {
      params.genres = selectedGenres.join(',');
    }
    setSearchParams(params);
    setShowSuggestions(false);
    setActiveField(null);
  }

  function handleClear() {
    setFilters({
      title: '',
      author: '',
      genre: '',
      minRating: '',
      yearMin: '',
      yearMax: '',
    });
    setSelectedGenres([]);
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveField(null);
    setSearchParams({});
  }

  return (
    <div className="book-list-page">
      <section className="hero-section">
        <h1>Discover Classic Reads</h1>
        <p>
          Search, read, and review a selection of the world's classic wonders
        </p>
      </section>

      <section className="search-section">
        <div className="search-card">
          <form className="search-form" onSubmit={handleSubmit} autoComplete="off">
            <div className="search-row search-row-fields">
              {/* TITLE */}
              <div className="search-field-group">
                <label className="field-label">Title</label>
                <div className="field-with-suggestions">
                  <input
                    type="text"
                    name="title"
                    placeholder="Start typing a title…"
                    value={filters.title}
                    onChange={(e) => handleFieldChange(e, 'title')}
                    onFocus={() => {
                      setActiveField('title');
                      if (filters.title) setShowSuggestions(true);
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setShowSuggestions(false);
                        setActiveField(null);
                      }, 150);
                    }}
                  />
                  {activeField === 'title' &&
                    showSuggestions &&
                    suggestions.length > 0 && (
                      <ul className="suggestions-list">
                        {suggestions.map((s, idx) => (
                          <li
                            key={`${s.type}-${s.value}-${idx}`}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applySuggestion(s);
                            }}
                          >
                            <span className="suggestion-value">{s.value}</span>
                            <span className="suggestion-type">
                              {s.type}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              </div>

              {/* AUTHOR */}
              <div className="search-field-group">
                <label className="field-label">Author</label>
                <div className="field-with-suggestions">
                  <input
                    type="text"
                    name="author"
                    placeholder="Start typing an author…"
                    value={filters.author}
                    onChange={(e) => handleFieldChange(e, 'author')}
                    onFocus={() => {
                      setActiveField('author');
                      if (filters.author) setShowSuggestions(true);
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setShowSuggestions(false);
                        setActiveField(null);
                      }, 150);
                    }}
                  />
                  {activeField === 'author' &&
                    showSuggestions &&
                    suggestions.length > 0 && (
                      <ul className="suggestions-list">
                        {suggestions.map((s, idx) => (
                          <li
                            key={`${s.type}-${s.value}-${idx}`}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applySuggestion(s);
                            }}
                          >
                            <span className="suggestion-value">{s.value}</span>
                            <span className="suggestion-type">
                              {s.type}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              </div>

              {/* GENRE */}
              <div className="search-field-group">
                <label className="field-label">Genre</label>
                <div className="field-with-suggestions">
                  <input
                    type="text"
                    name="genre"
                    placeholder="Start typing a genre…"
                    value={filters.genre}
                    onChange={(e) => handleFieldChange(e, 'genre')}
                    onFocus={() => {
                      setActiveField('genre');
                      if (filters.genre) setShowSuggestions(true);
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setShowSuggestions(false);
                        setActiveField(null);
                      }, 150);
                    }}
                  />
                  {activeField === 'genre' &&
                    showSuggestions &&
                    suggestions.length > 0 && (
                      <ul className="suggestions-list">
                        {suggestions.map((s, idx) => (
                          <li
                            key={`${s.type}-${s.value}-${idx}`}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              applySuggestion(s);
                            }}
                          >
                            <span className="suggestion-value">{s.value}</span>
                            <span className="suggestion-type">
                              {s.type}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              </div>
            </div>

            {/* Buttons + advanced toggle */}
            <div className="search-row search-row-actions">
              <div className="search-actions">
                <button type="submit">Search</button>
                <button
                  type="button"
                  className="secondary"
                  onClick={handleClear}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="advanced-toggle"
                  onClick={() => setShowAdvanced((prev) => !prev)}
                >
                  {showAdvanced ? 'Hide filters' : 'More filters'}
                </button>
              </div>
            </div>

            {/* Advanced filters */}
            {showAdvanced && (
              <div className="advanced-filters">
                <div className="advanced-column">
                  <h3>Genres</h3>
                  <p className="advanced-hint">
                    Select multiple genres to narrow results.
                  </p>
                  <div className="genre-pills">
                    {GENRE_OPTIONS.map((g) => (
                      <button
                        key={g}
                        type="button"
                        className={
                          selectedGenres.includes(g) ? 'pill active' : 'pill'
                        }
                        onClick={() => toggleGenre(g)}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="advanced-column">
                  <h3>Rating</h3>
                  <label className="field-label">Minimum rating</label>
                  <select
                    name="minRating"
                    value={filters.minRating}
                    onChange={handleInputChange}
                  >
                    <option value="">Any</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="4.5">4.5+</option>
                  </select>
                </div>

                <div className="advanced-column">
                  <h3>Year range</h3>
                  <p className="advanced-hint">
                    Filter by original publication year.
                  </p>
                  <div className="year-range">
                    <input
                      type="number"
                      name="yearMin"
                      placeholder="From"
                      value={filters.yearMin}
                      onChange={handleInputChange}
                    />
                    <span>–</span>
                    <input
                      type="number"
                      name="yearMax"
                      placeholder="To"
                      value={filters.yearMax}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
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
