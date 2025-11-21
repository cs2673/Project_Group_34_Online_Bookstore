import React from 'react';

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return <p>No reviews yet. Be the first to review this book!</p>;
  }

  return (
    <div className="review-list">
      {reviews.map((r) => (
        <div key={r.id} className="review-card">
          <div className="review-header">
            <strong>{r.reviewer_name}</strong>
            <span>⭐ {r.rating}</span>
          </div>
          {r.comment && <p className="review-comment">{r.comment}</p>}
          <p className="review-date">
            {new Date(r.created_at).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  );
}