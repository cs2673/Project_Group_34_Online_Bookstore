import React, { useState } from 'react';

export default function ReviewForm({ onSubmit, submitting }) {
  const [reviewer_name, setName] = useState('');
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!reviewer_name.trim()) {
      return setError('Name is required');
    }
    if (!rating) {
      return setError('Rating is required');
    }

    try {
      await onSubmit({ reviewer_name, rating, comment });
      setName('');
      setRating('5');
      setComment('');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h3>Leave a Review</h3>
      {error && <p className="error">{error}</p>}
      <label>
        Your name
        <input
          type="text"
          value={reviewer_name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Jane"
        />
      </label>
      <label>
        Rating
        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="5">5 – Amazing</option>
          <option value="4">4 – Good</option>
          <option value="3">3 – Okay</option>
          <option value="2">2 – Meh</option>
          <option value="1">1 – Bad</option>
        </select>
      </label>
      <label>
        Comment
        <textarea
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts about this book"
        />
      </label>
      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit Review'}
      </button>
    </form>
  );
}