import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { fetchUserProfile } from '../api.js';
import { Link, useNavigate, useParams } from 'react-router-dom';

export default function ProfilePage({ mode = 'self' }) {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { id: paramId } = useParams();

  const isSelfMode = mode === 'self';

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let targetUserId;

    if (isSelfMode) {
      if (!isAuthenticated || !user) {
        navigate('/login', { replace: true, state: { from: '/profile' } });
        return;
      }
      targetUserId = user.id;
    } else {
      if (!paramId) {
        setError('No user specified.');
        setLoading(false);
        return;
      }
      const parsed = Number(paramId);
      if (Number.isNaN(parsed)) {
        setError('Invalid user id.');
        setLoading(false);
        return;
      }
      targetUserId = parsed;
    }

    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchUserProfile(targetUserId, token);
        setProfile(data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isSelfMode, paramId, isAuthenticated, user, token, navigate]);

  if (isSelfMode && (!isAuthenticated || !user)) {
    return null;
  }

  return (
    <div className="book-details-page">
      <Link to="/" className="back-link">
        ← Back to list
      </Link>

      {loading && <p>Loading profile…</p>}
      {error && <p className="error">{error}</p>}

      {profile && (
        <>
          <div className="book-details-header">
            <h1 className="book-details-title">
              {isSelfMode ? 'My Profile' : profile.user.display_name}
            </h1>
            <p className="book-details-author">
              {profile.user.display_name} · {profile.user.email}
            </p>
          </div>

          <div className="book-details-meta">
            <div className="book-details-meta-line">
              Member since:{' '}
              {new Date(profile.user.created_at).toLocaleDateString()}
            </div>
            <div className="book-details-meta-line">
              Total reviews: {profile.reviews.length}
            </div>
          </div>

          <section className="reviews-section" style={{ marginTop: '1rem' }}>
            <div className="reviews-list">
              <h3>
                {isSelfMode ? 'My reviews' : 'Recent reviews by this reader'}
              </h3>

              {profile.reviews.length === 0 && (
                <p>
                  {isSelfMode
                    ? "You haven't written any reviews yet."
                    : 'This reader has not posted any reviews yet.'}{' '}
                  {isSelfMode && (
                    <>
                      Browse the <Link to="/">catalog</Link> to get started.
                    </>
                  )}
                </p>
              )}

              {profile.reviews.map((r) => (
                <article key={r.id} className="review-card">
                  <div className="review-header">
                    <div>
                      <div className="review-name">
                        <Link to={`/books/${r.book_id}`}>
                          {r.book_title}
                        </Link>
                      </div>
                      <div className="review-date">
                        Reviewed{' '}
                        {new Date(r.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="review-rating">
                      {'★'.repeat(Math.round(r.rating))}
                      <span style={{ color: '#4b5563', marginLeft: 4 }}>
                        ({Number(r.rating).toFixed(1)})
                      </span>
                    </div>
                  </div>
                  {r.comment && (
                    <p className="review-comment">{r.comment}</p>
                  )}
                </article>
              ))}
            </div>

            <div />
          </section>
        </>
      )}
    </div>
  );
}
