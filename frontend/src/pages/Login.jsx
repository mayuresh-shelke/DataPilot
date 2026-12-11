
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Eye, EyeOff, Database, ArrowRight } from 'lucide-react'
import { loginDemo } from '../utils/auth'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password.trim()) {
      setError('Please enter your password.')
      return
    }

    // Save authentication according to Remember me selection.
    loginDemo(rememberMe)

    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl grid md:grid-cols-2">

        {/* Left branding section */}
        <div className="hidden md:flex flex-col justify-between bg-slate-950 p-12 text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-3">
                <Database size={25} />
              </div>
              <span className="text-2xl font-bold">DataPilot</span>
            </div>

            <div className="mt-24">
              <p className="text-blue-400 text-sm font-semibold tracking-widest uppercase">
                Intelligent Retail Operations
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-tight">
                Turn retail data into smarter decisions.
              </h1>

              <p className="mt-5 text-slate-400 leading-7">
                Analyze your operations, uncover insights and take
                action with your AI-powered retail assistant.
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-500">
            Data-driven decisions. Simplified.
          </p>
        </div>

        {/* Right login section */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">

          <div className="md:hidden flex items-center gap-3 mb-10">
            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Database size={23} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              DataPilot
            </span>
          </div>

          <p className="text-sm font-semibold text-blue-600">
            WELCOME BACK
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Sign in to DataPilot
          </h2>

          <p className="mt-3 text-slate-500">
            Access your retail intelligence workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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

            {/* Remember me */}
            <div className="flex items-center justify-between">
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

            {/* Error */}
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
              Sign in
              <ArrowRight size={18} />
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Create account
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Login
