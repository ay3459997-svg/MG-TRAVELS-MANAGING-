import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppLogo } from './AppLogo';
import { Lock, Mail, Eye, EyeOff, ArrowRight, Monitor, Smartphone, ShieldCheck, ChevronDown } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, settings, platformMode, setPlatformMode, googleAccount, connectGoogleDrive } = useApp();

  const [email, setEmail] = useState('ayush897976y@gmail.com');
  const [password, setPassword] = useState('mgtravels@2026');
  const [role, setRole] = useState<'Administrator' | 'Fleet Manager' | 'Dispatch Operator'>('Administrator');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    setError('');
    const displayName =
      email.toLowerCase() === 'ayush897976y@gmail.com'
        ? 'Ayush Sharma'
        : email.split('@')[0].replace(/[._]/g, ' ');

    login(
      {
        name: displayName,
        email: email.trim(),
        role,
        method: 'email',
      },
      rememberMe
    );
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setError('');
    const ok = await connectGoogleDrive();
    setIsGoogleLoading(false);
    if (ok) {
      login(
        {
          name: googleAccount.name || 'Ayush Sharma',
          email: googleAccount.email || 'ayush897976y@gmail.com',
          role: 'Administrator',
          method: 'google',
        },
        rememberMe
      );
    } else {
      // Allow entering workspace even if popup is blocked inside an embedded frame
      login(
        {
          name: googleAccount.name || 'Ayush Sharma',
          email: googleAccount.email || 'ayush897976y@gmail.com',
          role: 'Administrator',
          method: 'email',
        },
        rememberMe
      );
    }
  };

  const isAndroid = platformMode === 'android';

  return (
    <div className="min-h-screen w-screen bg-[#E9F1FC] dark:bg-slate-950 flex flex-col items-center justify-center p-3 sm:p-5 font-sans relative">
      {/* Top-right Platform Mode Toggle */}
      <div className="mb-3 md:fixed md:top-5 md:right-6 z-20 flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          type="button"
          onClick={() => setPlatformMode('windows')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            !isAndroid
              ? 'bg-[#1D63ED] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>Windows</span>
        </button>
        <button
          type="button"
          onClick={() => setPlatformMode('android')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isAndroid
              ? 'bg-[#1D63ED] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Android</span>
        </button>
      </div>

      {/* Android Mobile Welcome & Sign-In Experience matching reference phone screen 1 */}
      {isAndroid ? (
        <div className="w-full max-w-[400px] bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          {/* Scenic Hero Section with MG TRAVELS Logo & White Sedan */}
          <div className="relative h-72 w-full overflow-hidden bg-sky-100">
            <img
              src="/assets/cars/login_hero.jpg"
              alt="MG TRAVELS Fleet"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/45 to-slate-950/60" />

            <div className="absolute top-6 inset-x-4 flex flex-col items-center text-center">
              <AppLogo
                logo={settings.businessLogo}
                size="lg"
                className="w-16 h-16 ring-4 ring-white shadow-md"
              />
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F2754]">
                {settings.businessName || 'MG TRAVELS'}
              </h1>
              <p className="text-xs font-semibold text-[#1D63ED] mt-0.5">
                Car Booking Management System
              </p>
            </div>

            <div className="absolute bottom-5 inset-x-0 text-center">
              <span className="text-xs font-semibold text-white tracking-wide drop-shadow-sm">
                Book · Manage · Grow
              </span>
            </div>

            {/* Curved Blue Wave Divider matching reference */}
            <svg
              viewBox="0 0 400 26"
              className="absolute -bottom-px left-0 w-full h-6"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0,18 Q200,0 400,18 L400,26 L0,26 Z" fill="#1D63ED" />
              <path d="M0,22 Q200,6 400,22 L400,26 L0,26 Z" className="fill-white dark:fill-slate-900" />
            </svg>
          </div>

          {/* Action Panel */}
          <div className="p-6 space-y-3.5">
            {!showEmailForm ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    login(
                      {
                        name: 'Ayush Sharma',
                        email: email.trim() || 'ayush897976y@gmail.com',
                        role,
                        method: 'email',
                      },
                      rememberMe
                    )
                  }
                  className="w-full py-3.5 px-5 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-bold rounded-2xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.99]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isGoogleLoading}
                  className="w-full py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center justify-center gap-2.5 shadow-xs transition-all"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>{isGoogleLoading ? 'Connecting with Google...' : 'Sign In with Google'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full py-2 text-xs font-semibold text-[#1D63ED] dark:text-blue-400 hover:underline flex items-center justify-center gap-1"
                >
                  <span>Sign in with different email / role</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <form onSubmit={handleEmailLogin} className="space-y-3">
                {error && (
                  <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {error}
                  </div>
                )}
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 items-center">
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as any)}
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="Administrator">Administrator</option>
                    <option value="Fleet Manager">Fleet Manager</option>
                    <option value="Dispatch Operator">Dispatch Operator</option>
                  </select>
                  <label className="flex items-center gap-1.5 justify-end text-xs text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span>Remember me</span>
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailForm(false)}
                  className="w-full text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 py-1"
                >
                  Back to quick login
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* Windows Desktop Split Login Card */
        <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Hero Brand Panel */}
          <div className="md:col-span-5 relative bg-gradient-to-b from-[#0B2A6F] via-[#123D9A] to-[#0E2F78] text-white flex flex-col justify-between overflow-hidden">
            <img
              src="/assets/cars/login_hero.jpg"
              alt="MG TRAVELS Fleet"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B2A6F]/85 via-[#123D9A]/80 to-[#0A1F52]/95" />

            <div className="relative z-10 p-8 flex flex-col gap-4">
              <AppLogo
                logo={settings.businessLogo}
                size="lg"
                className="w-16 h-16 ring-4 ring-white/20 shadow-lg"
              />
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  {settings.businessName || 'MG TRAVELS'}
                </h1>
                <p className="text-xs text-blue-200 mt-1">
                  Your Complete Car Booking Solution · Book · Manage · Grow
                </p>
              </div>
            </div>

            <div className="relative z-10 p-8 pt-0 space-y-4">
              <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-100">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Windows PC &amp; Android Ready</span>
                </div>
                <p className="text-xs text-blue-100/85 leading-relaxed">
                  Manage bookings, car details, drivers, WhatsApp dispatch &amp; receipts, accounts, and AI operations in one workspace.
                </p>
              </div>
              <div className="text-[11px] text-blue-200/75">
                {settings.businessAddress} · {settings.phoneNumber}
              </div>
            </div>
          </div>

          {/* Right Sign-In Form Panel */}
          <div className="md:col-span-7 p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Welcome back</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sign in to access your {settings.businessName || 'MG TRAVELS'} workspace
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center justify-center gap-2.5 shadow-xs transition-all"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>{isGoogleLoading ? 'Connecting with Google...' : 'Sign In with Google'}</span>
            </button>

            <div className="relative flex items-center">
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-[11px] font-medium text-slate-400">or sign in with email</span>
              <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@mgtravels.in"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Workspace Role
                  </label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                  >
                    <option value="Administrator">Administrator</option>
                    <option value="Fleet Manager">Fleet Manager</option>
                    <option value="Dispatch Operator">Dispatch Operator</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 pt-4 cursor-pointer select-none justify-end">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300"
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Keep signed in</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-5 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-semibold rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 text-sm transition-all"
              >
                <span>Get Started · Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
