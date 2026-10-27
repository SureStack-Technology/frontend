import React from 'react';
import { Zap, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';

const StatCard = ({ value, label }) => (
  <div className="panel p-4">
    <div className="text-2xl font-bold text-cyan-700 dark:text-cyan-400">{value}</div>
    <p className="text-slate-600 dark:text-slate-400">{label}</p>
  </div>
);

const Dashboard = () => {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="mb-6 flex items-center text-3xl font-bold text-cyan-700 sm:text-4xl dark:text-cyan-400">
          <Zap className="mr-3 h-8 w-8" aria-hidden="true" /> Dashboard
        </h1>
        <p className="mb-8 text-lg text-slate-600 sm:text-xl dark:text-slate-300">
          Welcome back, <span className="font-semibold text-slate-900 dark:text-white">{user?.name || user?.email || 'Valued User'}</span>.
          This is your private, secured area for real-time risk data.
        </p>

        <div className="panel p-6 shadow-lg sm:p-8">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900 sm:text-3xl dark:text-white">Your Risk Profile Summary</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StatCard value="A-" label="Current Risk Score" />
            <StatCard value="30s" label="Data Latency" />
            <StatCard value="$1.2M" label="Insured Value" />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/documents" className="btn-secondary">
              View Documents
            </Link>
            <button onClick={logout} type="button"
                    className="inline-flex items-center rounded-lg bg-red-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400">
              <LogOut className="mr-2 h-5 w-5" aria-hidden="true" /> Secure Logout
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
