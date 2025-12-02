const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

// BOOKS

export async function fetchBooks(params = {}) {
  const url = `${API_BASE}/api/books${buildQuery(params)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch books');
  return res.json();
}

export async function fetchBookDetails(id) {
  const res = await fetch(`${API_BASE}/api/books/${id}`);
  if (!res.ok) throw new Error('Failed to fetch book details');
  return res.json();
}

export async function addReview(bookId, data, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api/books/${bookId}/reviews`, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || 'Failed to add review');
  }
  return body;
}

// SUGGESTIONS

export async function fetchSuggestions(query, field) {
  if (!query) return [];
  const params = new URLSearchParams();
  params.set('q', query);
  if (field) params.set('field', field);

  const res = await fetch(`${API_BASE}/api/books/suggestions?${params}`);
  if (!res.ok) throw new Error('Failed to fetch suggestions');
  return res.json();
}

// AUTH

export async function signup({ email, password, display_name }) {
  const res = await fetch(`${API_BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, display_name }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to sign up');
  }
  return data;
}

export async function login({ email, password }) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to log in');
  }
  return data;
}


export async function fetchUserProfile(userId, token) {
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api/users/${userId}`, { headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load user profile');
  }
  return data;
}