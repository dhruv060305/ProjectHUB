import { useEffect, useState } from 'react';
import {
  User,
  Lock,
  Mail,
  CalendarDays,
  Save,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { supabase } from '../services/supabase';

function Settings({ user }) {
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    full_name: '',
    username: '',
    email: user?.email || '',
    created_at: '',
  });

  const [password, setPassword] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  async function fetchProfile() {
    if (!user) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, username, email, created_at')
      .eq('id', user.id)
      .single();

    if (error) {
      setError(error.message);
    } else {
      setProfile({
        full_name: data.full_name || '',
        username: data.username || '',
        email: user.email || data.email || '',
        created_at: data.created_at || '',
      });
    }

    setLoading(false);
  }

  async function handleProfileUpdate(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    const cleanUsername = profile.username.trim();

    if (!profile.full_name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUsername)) {
      setError('Username must be 3–24 characters and contain only letters, numbers, or underscores.');
      return;
    }

    setSavingProfile(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: profile.full_name.trim(),
        username: cleanUsername,
      })
      .eq('id', user.id);

    if (error) {
      if (error.code === '23505') {
        setError('This username is already taken. Please choose another one.');
      } else {
        setError(error.message);
      }
    } else {
      setMessage('Profile updated successfully!');
    }

    setSavingProfile(false);
  }

  async function handlePasswordUpdate(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (password.newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSavingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password: password.newPassword,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage('Password changed successfully!');
      setPassword({
        newPassword: '',
        confirmPassword: '',
      });
    }

    setSavingPassword(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5 pb-20 sm:space-y-6 sm:pb-0">

      {/* Page Heading */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
          Settings
        </h2>

        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Manage your profile and account security.
        </p>
      </div>

      {/* Success Message */}
      {message && (
        <div className="break-words rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-xs text-green-700 sm:px-4 sm:text-sm">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="break-words rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-xs text-red-700 sm:px-4 sm:text-sm">
          {error}
        </div>
      )}

      {/* Profile Settings */}
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center gap-3 sm:mb-6">
          <div className="shrink-0 rounded-lg bg-indigo-50 p-2.5 text-indigo-600 sm:p-3">
            <User size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 sm:text-base">
              Profile Information
            </h3>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Update your personal information.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-4 sm:space-y-5">

          {/* Full Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Full Name
            </label>

            <input
              type="text"
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
              placeholder="Enter your full name"
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:px-4"
              required
            />
          </div>

          {/* Username */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Username
            </label>

            <input
              type="text"
              value={profile.username}
              onChange={(e) =>
                setProfile({ ...profile, username: e.target.value })
              }
              placeholder="Enter a username"
              maxLength={24}
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:px-4"
              required
            />

            <p className="mt-1 text-xs text-slate-400">
              3–24 characters. Letters, numbers, and underscores only.
            </p>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email Address
            </label>

            <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-slate-500 sm:gap-3 sm:px-4">
              <Mail size={18} className="shrink-0" />

              <span className="min-w-0 flex-1 break-all text-xs sm:text-sm">
                {profile.email}
              </span>

              <span className="shrink-0 text-[10px] sm:text-xs">
                Read only
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
          >
            <Save size={17} />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>

        </form>
      </section>

      {/* Password Settings */}
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center gap-3 sm:mb-6">
          <div className="shrink-0 rounded-lg bg-orange-50 p-2.5 text-orange-600 sm:p-3">
            <Lock size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 sm:text-base">
              Change Password
            </h3>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Keep your account secure with a strong password.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4 sm:space-y-5">

          {/* New Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              New Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password.newPassword}
                onChange={(e) =>
                  setPassword({ ...password, newPassword: e.target.value })
                }
                placeholder="Enter new password"
                className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 pr-12 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:px-4"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Confirm New Password
            </label>

            <input
              type="password"
              value={password.confirmPassword}
              onChange={(e) =>
                setPassword({ ...password, confirmPassword: e.target.value })
              }
              placeholder="Confirm new password"
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:px-4"
              required
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
          >
            <ShieldCheck size={17} />
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>

        </form>
      </section>

      {/* Account Information */}
      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5 flex items-center gap-3">
          <div className="shrink-0 rounded-lg bg-green-50 p-2.5 text-green-600 sm:p-3">
            <ShieldCheck size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 sm:text-base">
              Account Information
            </h3>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Details about your ProjectHub account.
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3 border-t border-slate-100 py-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-700">
              Account Email
            </p>

            <p className="mt-1 break-all text-xs text-slate-500 sm:text-sm">
              {profile.email}
            </p>
          </div>

          <Mail size={20} className="shrink-0 text-slate-400" />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 py-4">
          <div>
            <p className="text-sm font-medium text-slate-700">
              Account Created
            </p>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {profile.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : 'Not available'}
            </p>
          </div>

          <CalendarDays size={20} className="shrink-0 text-slate-400" />
        </div>

      </section>

    </div>
  );
}

export default Settings;