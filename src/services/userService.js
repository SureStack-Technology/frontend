const XANO_BASE_URL = 'https://x8ki-letl-twmt.n7.xano.io/api:kDEal_W-';
const ADMIN_BASE_URL = 'https://x8ki-letl-twmt.n7.xano.io/api:5m-n75rP';
const USERS_PATH = '/user';
const ROW_KEYS = ['id', 'users_id', 'user_id', '_id', 'email', 'users_email', 'name', 'users_name', 'role', 'users_role', 'status', 'users_status', 'first_name', 'last_name', 'display_name'];
const str = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeStatus = (value) => {
  const status = str(value).toLowerCase();
  return status === 'suspended' ? 'suspended' : 'active';
};

const hasRowShape = (value) =>
  Boolean(value) && typeof value === 'object' && ROW_KEYS.some((key) => key in value);

export const normalizeUser = (user) => {
  if (!user || typeof user !== 'object') return null;
  const email = typeof user.email === 'string' ? user.email : str(user.users_email);
  const fullName = [str(user.first_name), str(user.last_name)].filter(Boolean).join(' ');
  return {
    id: user.id ?? user.users_id ?? user.user_id ?? user._id ?? null,
    name: str(user.name) || str(user.users_name) || fullName || str(user.display_name) || email.split('@')[0] || '',
    email,
    role: (str(user.role) || str(user.users_role)).toLowerCase() || 'user',
    status: normalizeStatus(user.status ?? user.users_status),
  };
};

const readErrorMessage = async (response, fallback) => {
  try {
    const body = await response.json();
    const message = body && (body.message || body.error || body.errorMessage);
    if (typeof message === 'string' && message.trim()) return message;
  } catch {
    // Empty or non-JSON body; use the fallback.
  }
  return fallback;
};

const pickUserRow = (body) => {
  if (Array.isArray(body)) return body[0] ?? null;
  if (!body || typeof body !== 'object') return null;
  if (hasRowShape(body.user)) return body.user;
  if (hasRowShape(body.data)) return body.data;
  return hasRowShape(body) ? body : null;
};

const request = (token, path, options = {}) =>
  fetch(`${XANO_BASE_URL}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...options.headers },
  });

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

export async function resetUserPassword(token, id, password) {
  if (!token) throw new Error('Missing authentication token.');
  if (!password) throw new Error('A new password is required.');

  const response = await fetch(`${ADMIN_BASE_URL}/admin/reset-user-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ users_id: id, new_password: password }),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Failed to reset password (HTTP ${response.status}).`));
  }
  return true;
}

export async function fetchUsers(token, { page = 1, perPage = 10, search = '' } = {}) {
  if (!token) throw new Error('Missing authentication token.');

  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  const term = str(search);
  if (term) params.set('search', term);

  const response = await request(token, `${USERS_PATH}?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Failed to load users (HTTP ${response.status}).`));
  }

  const body = await response.json().catch(() => null);
  const raw = Array.isArray(body) ? body : body?.items ?? body?.users ?? body?.data;
  const users = Array.isArray(raw) ? raw.map(normalizeUser).filter(Boolean) : [];

  const meta = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const currentPage = toNumber(meta.curPage) ?? toNumber(meta.page) ?? page;
  const pageCount = toNumber(meta.pageTotal) ?? toNumber(meta.totalPages) ?? toNumber(meta.page_count);
  const total = toNumber(meta.itemsTotal) ?? toNumber(meta.total) ?? toNumber(meta.totalItems);

  const hasNext = meta.hasNext === true
    ? true
    : pageCount !== null
      ? currentPage < pageCount
      : users.length === perPage;

  return {
    users,
    page: currentPage,
    pageCount,
    total,
    hasNext,
    hasPrev: meta.prevPage != null ? Boolean(toNumber(meta.prevPage)) : currentPage > 1,
  };
}

export async function deleteUser(token, id) {
  if (!token) throw new Error('Missing authentication token.');
  const response = await request(token, `${USERS_PATH}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Failed to delete user (HTTP ${response.status}).`));
  }
  return true;
}

export async function updateUser(token, id, { name, email, role, status } = {}) {
  if (!token) throw new Error('Missing authentication token.');
  const payload = {};
  if (name !== undefined) payload.name = name;
  if (email !== undefined) payload.email = email;
  if (role !== undefined) payload.role = role;
  if (status !== undefined) payload.status = status;
  const response = await request(token, `${USERS_PATH}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response, `Failed to update user (HTTP ${response.status}).`));
  }
  const body = await response.json().catch(() => null);
  const row = pickUserRow(body);
  return row ? normalizeUser(row) : null;
}
