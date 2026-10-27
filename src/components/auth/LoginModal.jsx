import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import loginUser from '../../services/xanoAuthService';
import Modal from '../common/Modal';

const LoginModal = ({ isOpen, onClose }) => {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Get the login action from the Zustand store
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {

      // 0. Login to Xano
      const { token, user } = await loginUser(email, password);

      // 1. Store the user data and token in Zustand
      login(user, token);

      // 2. Close the modal and reset form
      onClose();
      setEmail('');
      setPassword('');

      // 3. Navigate to the new Dashboard page
      navigate('/dashboard');

    } catch (err) {
      setError(err.message || 'An unexpected error occurred during login.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} labelledBy="login-title" className="max-w-sm">
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h3 id="login-title" className="text-2xl font-bold text-slate-900 dark:text-white">Login to SureStack</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
              <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field pl-10"
                  required
                  disabled={isLoading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Password
            </label>
            <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
                <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field pl-10"
                    required
                    disabled={isLoading}
                />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p role="alert" className="text-center text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={isLoading}
          >
            {isLoading ? 'Logging In...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          Need access? <a href="#contact" onClick={onClose} className="font-semibold text-cyan-700 hover:underline dark:text-cyan-300">Contact us</a>
        </p>
      </div>
    </Modal>
  );
};

export default LoginModal;
