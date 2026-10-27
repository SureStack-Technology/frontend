import React, { useState } from 'react';

const initialUsers = [
  { id: 1, name: 'Sarah Connor', email: 'sarah@resistance.io', role: 'sysadmin', status: 'Active' },
  { id: 2, name: 'John Doe', email: 'john@company.com', role: 'user', status: 'Suspended' },
  { id: 3, name: 'Alex Mercer', email: 'alex@gentek.org', role: 'manager', status: 'Active' }
];

const StatusBadge = ({ status }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
    status === 'Active'
      ? 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300'
      : 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300'
  }`}>
    {status}
  </span>
);

export default function UserMaintenance() {
  const [users] = useState(initialUsers);
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">User Maintenance</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Manage system administrators, roles, and operational account flags.</p>
        </div>
        <button type="button" className="btn-primary px-4 py-2 text-sm">
          Add New User
        </button>
      </div>

      <div className="mb-4">
        <label htmlFor="user-search" className="sr-only">Search users</label>
        <input
          id="user-search"
          type="search"
          placeholder="Search by name or email..."
          className="field md:max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
              {filteredUsers.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="p-4 font-medium">{user.name}</td>
                  <td className="p-4 text-slate-600 dark:text-slate-400">{user.email}</td>
                  <td className="p-4"><span className="font-mono text-xs">{user.role}</span></td>
                  <td className="p-4"><StatusBadge status={user.status} /></td>
                  <td className="space-x-2 p-4 text-right">
                    <button type="button" className="font-medium text-cyan-700 hover:text-cyan-800 dark:text-cyan-400 dark:hover:text-cyan-300">Edit</button>
                    <button type="button" className="font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-600 dark:text-slate-400">
            No users match “{search}”.
          </p>
        )}
      </div>
    </div>
  );
}
