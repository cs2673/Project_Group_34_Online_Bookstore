import React from 'react';
import { Link } from 'react-router-dom';

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return <p>No reviews yet.</p>;
  }

  return (
    <div className="reviews-list">
      {reviews.map((r) => (
        <article key={r.id} className="review-card">
          <div className="review-header">
            <div>
              <div className="review-name">
                {r.user_id ? (
                  <Link
                    to={`/users/${r.user_id}`}
                    className="review-user-link"
                  >
                    {r.reviewer_name || 'User'}
                  </Link>
                ) : (
                  r.reviewer_name || 'Anonymous'
                )}
              </div>
              {r.created_at && (
                <div className="review-date">
                  {new Date(r.created_at).toLocaleDateString()}
                </div>
              )}
            </div>
            <div className="review-rating">
              {'★'.repeat(Math.round(r.rating || 0))}
              {r.rating != null && (
                <span style={{ color: '#4b5563', marginLeft: 4 }}>
                  ({Number(r.rating).toFixed(1)})
                </span>
              )}
            </div>
          </div>
          {r.comment && <p className="review-comment">{r.comment}</p>}
        </article>
      ))}
    </div>
  );
}
