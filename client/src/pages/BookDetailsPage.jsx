import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchBookDetails, addReview } from '../api.js';
import ReviewForm from '../components/ReviewForm.jsx';
import ReviewList from '../components/ReviewList.jsx';
import { useAuth } from '../AuthContext.jsx';

export default function BookDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, token } = useAuth();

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
    if (!isAuthenticated) {
      setError('Please log in to add a review.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      //send rating/comment
      await addReview(id, data, token);
      //re-fetch full book details
      await load();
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

  if (error && !book) {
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

        <div className="book-details-meta">
          <h1 className="book-details-title">{book.title}</h1>
          <p className="book-details-author">{book.author}</p>
          <p className="book-details-meta-line">
            <span>{book.genre}</span>
            {book.publication_year && <span> · {book.publication_year}</span>}
          </p>
          <p className="book-details-meta-line">
            ⭐ {Number(book.avg_rating).toFixed(1)} ({book.review_count} review
            {book.review_count !== 1 ? 's' : ''})
          </p>

          {book.description && (
            <>
              <h3>About this book</h3>
              <p className="book-details-description">{book.description}</p>
            </>
          )}
        </div>
      </div>

      <section className="reviews-section">
        <div className="reviews-list">
          <h2>Community Reviews</h2>
          <ReviewList reviews={book.reviews} />
        </div>

        <div className="review-form">
          {error && book && <p className="error">{error}</p>}

          {isAuthenticated ? (
            <>
              <h3>Write a review</h3>
              <ReviewForm onSubmit={handleAddReview} submitting={submitting} />
            </>
          ) : (
            <>
              <h3>Write a review</h3>
              <p className="auth-subtitle">
                Please <Link to="/login">log in</Link> or{' '}
                <Link to="/signup">create an account</Link> to add a review.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
