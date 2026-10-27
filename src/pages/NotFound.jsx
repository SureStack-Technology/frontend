import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4 pt-24 pb-20 text-center">
      <ShieldAlert className="mb-6 h-16 w-16 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
      <p className="mb-2 font-heading text-sm tracking-[0.3em] text-cyan-700 dark:text-cyan-400">ERROR 404</p>
      <h1 className="mb-4 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">Page not found</h1>
      <p className="mb-8 text-lg text-slate-600 dark:text-slate-300">
        The page you are looking for has been moved, renamed, or never existed.
      </p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  );
}
