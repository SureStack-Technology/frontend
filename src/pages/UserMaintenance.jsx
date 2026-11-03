import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Eye, EyeOff, KeyRound, Loader, Trash2, X } from 'lucide-react';
import Modal from '../components/common/Modal';
import useAuthStore from '../stores/useAuthStore';
import { fetchUsers, updateUser, deleteUser, resetUserPassword } from '../services/userService';

const ROLES = ['system', 'admin', 'user'];
const STATUSES = ['active', 'suspended'];
const PAGE_SIZE = 10;
const MIN_PASSWORD_LENGTH = 8;
const SESSION_EXPIRED = 'Your session has expired. Please sign in again.';
const LOAD_ERROR = 'Unable to load users. Please try again.';
const SAVE_ERROR = 'Unable to save changes. Please try again.';
const DELETE_ERROR = 'Unable to delete this user. Please try again.';
const RESET_ERROR = 'Unable to reset the password. Please try again.';

const StatusBadge = ({ status }) => {
  const isSuspended = status === 'suspended';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
      isSuspended
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
        : 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300'
    }`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isSuspended ? 'bg-amber-500 dark:bg-amber-400' : 'bg-green-500 dark:bg-green-400'}`} />
      {isSuspended ? 'Suspended' : 'Active'}
    </span>
  );
};

export default function UserMaintenance() {
  const token = useAuthStore((state) => state.token);
  const [status, setStatus] = useState('loading');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(null);
  const [total, setTotal] = useState(null);
  const [hasNext, setHasNext] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ role: 'user', status: 'active' });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [resetting, setResetting] = useState(null);
  const [passwords, setPasswords] = useState({ next: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus('loading');
      setError('');

      if (!token) {
        setUsers([]);
        setStatus('error');
        setError(SESSION_EXPIRED);
        return;
      }

      try {
        const data = await fetchUsers(token, { page, perPage: PAGE_SIZE, search });
        if (cancelled) return;
        setUsers(Array.isArray(data.users) ? data.users : []);
        setPageCount(data.pageCount);
        setTotal(data.total);
        setHasNext(Boolean(data.hasNext));
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setUsers([]);
        setPageCount(null);
        setTotal(null);
        setHasNext(false);
        setError(err?.message || LOAD_ERROR);
        setStatus('error');
      }
    };

    load();
    return () => { cancelled = true; };
  }, [token, page, search, reloadKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSuccessMessage('');
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const retry = () => {
    setSuccessMessage('');
    setReloadKey((key) => key + 1);
  };

  const openEditor = (user) => {
    setEditing(user);
    setForm({
      role: ROLES.includes(user.role) ? user.role : 'user',
      status: STATUSES.includes(user.status) ? user.status : 'active',
    });
    setSaveError('');
    setSuccessMessage('');
  };

  const closeEditor = () => {
    if (isSaving) return;
    setEditing(null);
    setSaveError('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!editing || isSaving) return;

    setSaveError('');

    if (!token) {
      setSaveError(SESSION_EXPIRED);
      return;
    }

    setIsSaving(true);

    try {
      const response = await updateUser(token, editing.id, {
        name: editing.name,
        email: editing.email,
        role: form.role,
        status: form.status,
      });
      const saved = response && typeof response === 'object' ? response : {};

      if (!mountedRef.current) return;

      setUsers((current) => current.map((row) => (
        row.id === editing.id
          ? { ...row, ...saved, id: row.id, name: saved.name || row.name, email: saved.email || row.email, role: saved.role || form.role, status: saved.status || form.status }
          : row
      )));
      setSuccessMessage(`Updated ${editing.name || editing.email || 'user'}.`);
      setEditing(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setSaveError(err?.message || SAVE_ERROR);
    } finally {
      if (mountedRef.current) setIsSaving(false);
    }
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const openReset = (user) => {
    setResetting(user);
    setPasswords({ next: '', confirm: '' });
    setShowPassword(false);
    setResetError('');
    setSuccessMessage('');
  };

  const closeReset = () => {
    if (isResetting) return;
    setResetting(null);
    setResetError('');
    setPasswords({ next: '', confirm: '' });
    setShowPassword(false);
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    if (!resetting || isResetting) return;

    const next = passwords.next;
    const confirm = passwords.confirm;

    if (next.length < MIN_PASSWORD_LENGTH) {
      setResetError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (next !== confirm) {
      setResetError('Passwords do not match.');
      return;
    }
    if (!token) {
      setResetError(SESSION_EXPIRED);
      return;
    }

    setResetError('');
    setIsResetting(true);
    const target = resetting;

    try {
      await resetUserPassword(token, target.id, next);
      if (!mountedRef.current) return;

      setResetting(null);
      setPasswords({ next: '', confirm: '' });
      setShowPassword(false);
      setSuccessMessage(`Password reset for ${target.name || target.email || 'user'}.`);
    } catch (err) {
      if (!mountedRef.current) return;
      setResetError(err?.message || RESET_ERROR);
    } finally {
      if (mountedRef.current) setIsResetting(false);
    }
  };

  const openDelete = (user) => {
    setDeleting(user);
    setDeleteError('');
    setSuccessMessage('');
  };

  const closeDelete = () => {
    if (isDeleting) return;
    setDeleting(null);
    setDeleteError('');
  };

  const handleDelete = async () => {
    if (!deleting || isDeleting) return;

    setDeleteError('');

    if (!token) {
      setDeleteError(SESSION_EXPIRED);
      return;
    }

    setIsDeleting(true);
    const removed = deleting;

    try {
      await deleteUser(token, removed.id);
      if (!mountedRef.current) return;

      setUsers((current) => current.filter((row) => row.id !== removed.id));
      setDeleting(null);
      setSuccessMessage(`Deleted ${removed.name || removed.email || 'user'}.`);

      // Refetch: fills the hole left by the deleted row and refreshes totals.
      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReloadKey((key) => key + 1);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setDeleteError(err?.message || DELETE_ERROR);
    } finally {
      if (mountedRef.current) setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">User Maintenance</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Manage system administrators, access roles, and account status.</p>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <label htmlFor="user-search" className="sr-only">Search users</label>
            <input
              id="user-search"
              type="search"
              placeholder="Search by name or email..."
              className="field md:max-w-sm"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              disabled={status !== 'ready'}
            />
          </div>
          {status === 'ready' && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {total ?? users.length} {(total ?? users.length) === 1 ? 'user' : 'users'}
            </p>
          )}
        </div>

        <div aria-live="polite" className="mb-4">
          {successMessage && (
            <p className="rounded-lg border border-green-600/60 bg-green-500/15 p-3 text-sm font-medium text-green-800 dark:border-green-500 dark:text-green-300">
              {successMessage}
            </p>
          )}
        </div>

        {status === 'error' ? (
          <div className="flex flex-col gap-3 rounded-lg border border-red-600/60 bg-red-500/15 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between dark:border-red-700 dark:text-red-400">
            <div role="alert" className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button type="button" onClick={retry} className="btn-secondary shrink-0 px-4 py-2 text-sm">
              Retry
            </button>
          </div>
        ) : (
          <div
            className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
            aria-busy={status === 'loading'}
          >
            {status === 'ready' && users.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                      <th scope="col" className="p-4">Name</th>
                      <th scope="col" className="p-4">Email</th>
                      <th scope="col" className="p-4">Role</th>
                      <th scope="col" className="p-4">Status</th>
                      <th scope="col" className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800 dark:divide-slate-800 dark:text-slate-200">
                    {users.map((user) => (
                      <tr key={user.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-white/5">
                        <td className="p-4 font-medium">
                          <button
                            type="button"
                            onClick={() => openEditor(user)}
                            aria-label={`Edit user ${user.name || user.email || ''}`.trim()}
                            className="group relative text-left font-medium text-cyan-700 underline-offset-2 transition-colors hover:text-cyan-800 hover:underline focus-visible:underline dark:text-cyan-400 dark:hover:text-cyan-300"
                          >
                            {user.name || '—'}
                            <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-0 z-10 mb-2 select-none whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-slate-100 dark:text-slate-900">
                              Edit user
                            </span>
                          </button>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{user.email || '—'}</td>
                        <td className="p-4"><span className="font-mono text-xs">{user.role || '—'}</span></td>
                        <td className="p-4"><StatusBadge status={user.status} /></td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openReset(user)}
                              aria-label={`Reset password for ${user.name || user.email || 'user'}`}
                              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-300 dark:focus-visible:ring-offset-slate-900"
                            >
                              <KeyRound className="h-4 w-4" aria-hidden="true" />
                              <span aria-hidden="true" className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 select-none whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-slate-100 dark:text-slate-900">
                                Reset password
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openDelete(user)}
                              aria-label={`Delete ${user.name || user.email || 'user'}`}
                              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:border-red-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300 dark:focus-visible:ring-offset-slate-900"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              <span aria-hidden="true" className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 select-none whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:bg-slate-100 dark:text-slate-900">
                                Delete user
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {status === 'loading' && (
              <p role="status" className="flex items-center gap-2 p-6 text-sm text-slate-600 dark:text-slate-400">
                <Loader className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading users...
              </p>
            )}

            {status === 'ready' && users.length === 0 && (
              <p className="p-6 text-center text-sm text-slate-600 dark:text-slate-400">
                {search ? <>No users match “{search}”.</> : page > 1 ? 'No more users on this page.' : 'No user accounts exist yet.'}
              </p>
            )}

            {status === 'ready' && (users.length > 0 || page > 1) && (
              <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/40">
                <p role="status" className="text-sm text-slate-600 dark:text-slate-400">
                  Page {page}{pageCount !== null ? ` of ${pageCount}` : ''}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setSuccessMessage(''); setPage((current) => Math.max(1, current - 1)); }}
                    disabled={page <= 1 || status !== 'ready'}
                    aria-label="Previous page"
                    title="Previous page"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:border-slate-200 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-300 dark:disabled:border-slate-800 dark:disabled:text-slate-600 dark:focus-visible:ring-offset-slate-900"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSuccessMessage(''); setPage((current) => current + 1); }}
                    disabled={!hasNext || status !== 'ready'}
                    aria-label="Next page"
                    title="Next page"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:border-cyan-500 hover:bg-cyan-50 hover:text-cyan-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:border-slate-200 disabled:text-slate-400 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:bg-cyan-500/10 dark:hover:text-cyan-300 dark:disabled:border-slate-800 dark:disabled:text-slate-600 dark:focus-visible:ring-offset-slate-900"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={Boolean(editing)} onClose={closeEditor} labelledBy="user-edit-title" describedBy="user-edit-desc" className="max-w-lg">
        {editing && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="user-edit-title" className="text-2xl font-bold text-slate-900 dark:text-white">
                  Edit {editing.name || editing.email || 'user'}
                </h2>
                <p id="user-edit-desc" className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {editing.name || 'Unnamed user'} — {editing.email || 'No email'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                disabled={isSaving}
                aria-label="Close edit user dialog"
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-65 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label htmlFor="user-edit-role" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
                  Role
                </label>
                <select id="user-edit-role" name="role" className="field" value={form.role} onChange={handleFormChange} disabled={isSaving}>
                  {ROLES.map((role) => (
                    <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  System users can access user maintenance.
                </p>
              </div>

              <div>
                <label htmlFor="user-edit-status" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
                  Account status
                </label>
                <select id="user-edit-status" name="status" className="field" value={form.status} onChange={handleFormChange} disabled={isSaving}>
                  {STATUSES.map((value) => (
                    <option key={value} value={value}>{value.charAt(0).toUpperCase() + value.slice(1)}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Suspended accounts cannot sign in.
                </p>
              </div>

              {saveError && (
                <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                  {saveError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeEditor} disabled={isSaving} className="btn-secondary px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="btn-primary px-4 py-2 text-sm">
                  {isSaving ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" aria-hidden="true" /> Saving...
                    </>
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(deleting)} onClose={closeDelete} labelledBy="user-delete-title" describedBy="user-delete-desc" className="max-w-md">
        {deleting && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="user-delete-title" className="text-2xl font-bold text-slate-900 dark:text-white">
                  Delete user
                </h2>
                <p id="user-delete-desc" className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Permanently delete{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">{deleting.name || deleting.email || 'this user'}</span>
                  {deleting.email && deleting.name ? ` (${deleting.email})` : ''}? This cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDelete}
                disabled={isDeleting}
                aria-label="Close delete user dialog"
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-65 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {deleteError && (
              <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                {deleteError}
              </p>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeDelete} disabled={isDeleting} className="btn-secondary px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-500 dark:hover:bg-red-400"
              >
                {isDeleting ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Deleting...
                  </>
                ) : (
                  'Delete user'
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={Boolean(resetting)} onClose={closeReset} labelledBy="user-reset-title" describedBy="user-reset-desc" className="max-w-lg">
        {resetting && (
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="user-reset-title" className="text-2xl font-bold text-slate-900 dark:text-white">
                  Reset password
                </h2>
                <p id="user-reset-desc" className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Set a new password for{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">{resetting.name || resetting.email || 'this user'}</span>
                  {resetting.email && resetting.name ? ` (${resetting.email})` : ''}.
                </p>
              </div>
              <button
                type="button"
                onClick={closeReset}
                disabled={isResetting}
                aria-label="Close reset password dialog"
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-65 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-5">
              <div>
                <label htmlFor="user-reset-password" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
                  New password
                </label>
                <div className="relative">
                  <input
                    id="user-reset-password"
                    name="next"
                    type={showPassword ? 'text' : 'password'}
                    className="field pr-12"
                    value={passwords.next}
                    onChange={(event) => setPasswords((current) => ({ ...current, next: event.target.value }))}
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                    disabled={isResetting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">At least {MIN_PASSWORD_LENGTH} characters.</p>
              </div>

              <div>
                <label htmlFor="user-reset-confirm" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
                  Confirm new password
                </label>
                <input
                  id="user-reset-confirm"
                  name="confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="field"
                  value={passwords.confirm}
                  onChange={(event) => setPasswords((current) => ({ ...current, confirm: event.target.value }))}
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                  disabled={isResetting}
                />
              </div>

              {resetError && (
                <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
                  {resetError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeReset} disabled={isResetting} className="btn-secondary px-4 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={isResetting} className="btn-primary px-4 py-2 text-sm">
                  {isResetting ? (
                    <>
                      <Loader className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Resetting...
                    </>
                  ) : (
                    'Reset password'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </>
  );
}
