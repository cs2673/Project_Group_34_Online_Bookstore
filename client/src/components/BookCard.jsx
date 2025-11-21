import React from 'react';
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const {
    id,
    title,
    author,
    genre,
    publication_year,
    cover_image_url,
    avg_rating,
    review_count,
  } = book;

  return (
    <div className="book-card">
      <Link to={`/books/${id}`} className="book-card-inner">
        <div className="book-cover-wrap">
          <img
            src={cover_image_url}
            alt={title}
            className="book-cover"
            loading="lazy"
          />
        </div>
        <div className="book-info">
          <h3 className="book-title">{title}</h3>
          <p className="book-author">{author}</p>
          <p className="book-meta">
            <span>{genre}</span>
            {publication_year && <span>· {publication_year}</span>}
          </p>
          <p className="book-rating">
            ⭐ {Number(avg_rating).toFixed(1)} ({review_count} review
            {review_count !== 1 ? 's' : ''})
          </p>
        </div>
      </Link>
    </div>
  );
}