import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchBookDetails, addReview } from '../api.js';
import ReviewForm from '../components/ReviewForm.jsx';
import ReviewList from '../components/ReviewList.jsx';

export default function BookDetailsPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBookDetails(id);
      setBook(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleAddReview(data) {
    setSubmitting(true);
    setError('');
    try {
      const updated = await addReview(id, data);
      setBook(updated);
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="book-details-page">
        <p>Loading book…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="book-details-page">
        <p className="error">{error}</p>
        <Link to="/" className="back-link">
          ← Back to list
        </Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="book-details-page">
        <p>Book not found.</p>
        <Link to="/" className="back-link">
          ← Back to list
        </Link>
      </div>
    );
  }

  return (
    <div className="book-details-page">
      <Link to="/" className="back-link">
        ← Back to list
      </Link>

      <div className="book-details-layout">
        <div className="book-details-cover">
          <img src={book.cover_image_url} alt={book.title} />
        </div>

        <div className="book-details-main">
          <h1>{book.title}</h1>
          <p className="details-author">{book.author}</p>
          <p className="details-meta">
            <span>{book.genre}</span>
            {book.publication_year && <span> · {book.publication_year}</span>}
          </p>
          <p className="details-rating">
            ⭐ {Number(book.avg_rating).toFixed(1)} ({book.review_count} review
            {book.review_count !== 1 ? 's' : ''})
          </p>
          {book.description && (
            <>
              <h3>About this book</h3>
              <p className="details-description">{book.description}</p>
            </>
          )}
        </div>
      </div>

      <section className="reviews-section">
        <div className="reviews-left">
          <h2>Community Reviews</h2>
          <ReviewList reviews={book.reviews} />
        </div>
        <div className="reviews-right">
          <ReviewForm onSubmit={handleAddReview} submitting={submitting} />
        </div>
      </section>
    </div>
  );
}