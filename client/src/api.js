const BASE = 'http://localhost:3000/api';

// All requests go through here, so the login token is added in one place
export async function apiFetch(path, options = {}) {
  const token = sessionStorage.getItem('token');
  const res = await fetch(BASE + path, {
    ...options,
    headers: { ...options.headers, ...(token && { Authorization: `Bearer ${token}` }) }
  });
  // An expired or invalid login sends the user back to the login page
  if (res.status === 401 && token) {
    sessionStorage.removeItem('token');
    window.location.reload();
  }
  return res;
}
