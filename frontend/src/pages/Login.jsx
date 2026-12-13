
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  Code2,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Terminal,
  CheckCircle2,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      isSignUp &&
      (!formData.name.trim() || !formData.username.trim())
    ) {
      setError("Please enter your name and username.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isSignUp
        ? "http://localhost:5000/api/auth/register"
        : "http://localhost:5000/api/auth/login";

      const requestBody = isSignUp
        ? {
            name: formData.name.trim(),
            username: formData.username.trim(),
            email: formData.email.trim(),
            password: formData.password,
          }
        : {
            email: formData.email.trim(),
            password: formData.password,
          };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setAuth(data);
      navigate("/home");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to server. Please start your backend."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsSignUp(!isSignUp);
    setError("");
    setShowPassword(false);
  };

  return (
    <div className="min-h-screen bg-[#080812] text-white lg:grid lg:grid-cols-2">

      {/* LEFT BRANDING SECTION */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-[#0b0b19] p-12 lg:flex xl:p-16">

        {/* Background effects */}
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="pointer-events-none absolute -right-20 bottom-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px]" />

        <div className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />

        {/* Brand */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20">
              <Code2 size={27} />
            </div>

            <span className="text-3xl font-extrabold tracking-tight">
              Suhani <span className="text-blue-400">Blog</span>
            </span>
          </div>
        </div>

        {/* Main content */}
        <div className="relative z-10 my-16 max-w-xl">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
            <Sparkles size={16} />
            A community for developers
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.15] tracking-tight xl:text-6xl">
            Build your ideas.
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Share your knowledge.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-slate-400">
            A place where developers share their experiences,
            explore new technologies, publish articles and
            grow together.
          </p>

          {/* Feature list */}
          <div className="mt-10 space-y-5">
            {[
              "Publish and share your technical articles",
              "Connect with developers and creators",
              "Discover ideas and learn something new",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 size={19} className="shrink-0 text-indigo-400" />
                {item}
              </div>
            ))}
          </div>

          {/* Code card */}
          <div className="mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#111120]/90 shadow-2xl shadow-black/30 backdrop-blur-xl">

            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-2">
                <Terminal size={17} className="text-indigo-400" />
                <span className="text-xs font-medium text-slate-300">
                  your-journey.js
                </span>
              </div>

              <div className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
              </div>
            </div>

            <div className="space-y-3 p-6 font-mono text-sm">
              <p className="text-slate-500">// Your developer journey starts here</p>
              <p>
                <span className="text-purple-400">const</span>{" "}
                <span className="text-blue-300">developer</span> = {"{"}
              </p>
              <p className="pl-6 text-slate-300">
                learn: <span className="text-green-300">"Every day"</span>,
              </p>
              <p className="pl-6 text-slate-300">
                build: <span className="text-green-300">"Amazing things"</span>,
              </p>
              <p className="pl-6 text-slate-300">
                share: <span className="text-green-300">"Your knowledge"</span>,
              </p>
              <p className="pl-6 text-slate-300">
                grow: <span className="text-green-300">"Together"</span>
              </p>
              <p>{"}"}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-500">
          <p>© 2026 Suhani Blog</p>
          <p>Write · Share · Connect · Grow</p>
        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-10">

        {/* Mobile background effects */}
        <div className="pointer-events-none absolute -right-40 top-0 h-80 w-80 rounded-full bg-violet-600/15 blur-[120px] lg:hidden" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-blue-600/15 blur-[120px] lg:hidden" />

        <div className="relative z-10 w-full max-w-md">

          {/* Mobile branding */}
          <div className="mb-10 text-center lg:hidden">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20">
              <Code2 size={29} />
            </div>

            <h1 className="text-3xl font-extrabold">
              Suhani <span className="text-blue-400">Blog</span>
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Learn, share and grow together.
            </p>
          </div>

          {/* Form heading */}
          <div className="mb-9">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
              <Sparkles size={23} />
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {isSignUp ? "Create your account" : "Welcome back!"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {isSignUp
                ? "Join our developer community and start sharing your journey."
                : "Enter your details to access your developer community."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {isSignUp && (
              <>
                {/* Full name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Full name
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#121220] px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10">
                    <User size={18} className="text-slate-500" />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      required
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Username
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#121220] px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10">
                    <User size={18} className="text-slate-500" />

                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="e.g. suhani123"
                      required
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#121220] px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10">
                <Mail size={18} className="text-slate-500" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#121220] px-4 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10">
                <Lock size={18} className="text-slate-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-slate-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-4 font-semibold text-white shadow-lg shadow-indigo-600/20 transition duration-300 hover:-translate-y-0.5 hover:from-blue-500 hover:to-violet-500 hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignUp
                ? "Create Account"
                : "Sign In"}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Switch mode */}
          <div className="mt-8 text-center text-sm text-slate-400">
            {isSignUp
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={switchMode}
              className="ml-2 font-semibold text-indigo-400 transition hover:text-indigo-300"
            >
              {isSignUp ? "Sign in" : "Create account"}
            </button>
          </div>

          <div className="my-8 border-t border-white/[0.08]" />

          <p className="text-center text-xs leading-6 text-slate-500">
            By continuing, you agree to Suhani Blog's Terms of Service
            and Privacy Policy.
          </p>

          <p className="mt-8 text-center text-xs tracking-wide text-slate-600">
            MADE WITH <span className="text-pink-500">♥</span> FOR DEVELOPERS
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
