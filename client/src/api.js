const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export async function fetchBooks(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });

  const queryString = searchParams.toString();
  const url = `${API_BASE}/api/books${queryString ? `?${queryString}` : ''}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch books');
  return res.json();
}

export async function fetchBookDetails(id) {
  const res = await fetch(`${API_BASE}/api/books/${id}`);
  if (!res.ok) throw new Error('Failed to fetch book details');
  return res.json();
}

export async function addReview(bookId, data) {
  const res = await fetch(`${API_BASE}/api/books/${bookId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to add review');
  }
  return res.json();
}