
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Database, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { loginDemo } from '../utils/auth'

function Signup() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    // Save demo session based on Remember me selection.
    loginDemo(rememberMe)

    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl grid md:grid-cols-2">

        {/* Branding section */}
        <div className="hidden md:flex flex-col justify-between bg-slate-950 p-12 text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-3">
                <Database size={25} />
              </div>
              <span className="text-2xl font-bold">DataPilot</span>
            </div>

            <div className="mt-24">
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
                Your Intelligence Workspace
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-tight">
                Make every retail decision count.
              </h1>

              <p className="mt-5 text-slate-400 leading-7">
                Connect data, discover operational insights and
                streamline decisions with DataPilot.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-500">
            Reimagine retail operations with AI.
          </p>
        </div>

        {/* Signup section */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">

          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Database size={23} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              DataPilot
            </span>
          </div>

          <p className="text-sm font-semibold text-blue-600">
            GET STARTED
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Create your account
          </h2>

          <p className="mt-3 text-slate-500">
            Join your intelligent retail workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            {/* Full name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Work email
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Confirm password
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                required
              />
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 accent-blue-600 focus:ring-blue-500 cursor-pointer"
                />

                <span className="text-sm text-slate-600">
                  Remember me
                </span>
              </label>

              <span className="text-xs text-slate-400">
                Demo access
              </span>
            </div>

            {/* Error message */}
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white hover:bg-blue-700 transition"
            >
              Create account
              <ArrowRight size={18} />
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Signup
