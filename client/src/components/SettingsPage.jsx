
import { useState } from 'react'
import {
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import { API_BASE_URL } from '../config'

function SettingsPage({ token, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (newPassword.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from the current password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/change-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to change password.')
      }

      setSuccess(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-500'

  return (
    <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <section className="mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-cyan-400 sm:text-sm">
          Account
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-400 sm:text-base">
          Manage your account security and preferences.
        </p>
      </section>

      <section className="max-w-2xl rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/10 p-3">
            <ShieldCheck className="text-cyan-400" size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Account Security
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Keep your API Sentinel account secure.
            </p>
          </div>
        </div>

        <div className="mb-6 flex gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-4">
          <LockKeyhole className="mt-0.5 shrink-0 text-cyan-400" size={19} />
          <div>
            <p className="text-sm font-medium text-white">
              Change Password
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Choose a strong password with at least 8 characters.
              You will need to log in again after changing it.
            </p>
          </div>
        </div>

        {success ? (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-5">
            <CheckCircle2 className="text-emerald-400" size={28} />

            <h3 className="mt-3 font-semibold text-white">
              Password changed successfully!
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Please log in again using your new password.
            </p>

            <button
              type="button"
              onClick={onPasswordChanged}
              className="mt-5 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-cyan-400"
            >
              Continue to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="current-password"
                className="text-sm font-medium text-slate-300"
              >
                Current Password
              </label>

              <input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="text-sm font-medium text-slate-300"
              >
                New Password
              </label>

              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="text-sm font-medium text-slate-300"
              >
                Confirm New Password
              </label>

              <input
                id="confirm-password"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((value) => !value)}
              className="flex items-center gap-2 text-xs text-slate-400 transition hover:text-cyan-400"
            >
              {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>

            {error && (
              <div
                role="alert"
                className="flex gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-400"
              >
                <AlertCircle className="shrink-0" size={18} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}

export default SettingsPage

