import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import BrandMark from "../components/BrandMark";
import AuthShowcase from "../components/AuthShowcase";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await API.post("/auth/login", formData);
      if (response.data.success) {
        login(
          { name: response.data.name, email: response.data.email },
          response.data.token,
        );
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Sign in failed. Please check your email and password.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] text-[#18181B]">
      {/* Left: Crisp Light-Mode Card Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-semibold text-base tracking-tight text-[#18181B]">
              Wayfarer
            </span>
          </div>
          <Link
            to="/register"
            className="text-xs font-semibold text-[#57534E] hover:text-[#18181B] px-3 py-1.5 rounded-lg bg-white border border-[#E6E1D6] transition"
          >
            Create account
          </Link>
        </div>

        <div className="w-full max-w-[420px] mx-auto my-8 bg-white border border-[#E6E1D6] rounded-3xl p-7 sm:p-9 shadow-[0_16px_44px_-16px_rgba(24,24,27,0.07)] space-y-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
              Welcome back
            </p>
            <h1 className="font-serif text-3xl sm:text-[34px] text-[#18181B] tracking-tight leading-tight">
              Sign in to your trips
            </h1>
            <p className="text-xs sm:text-sm text-[#71717A]">
              Pick up right where you left off with your saved itineraries.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[#3F3F46]"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#FAF9F6] border border-[#E4E4E7] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0D6E6E] focus:ring-3 focus:ring-[#0D6E6E]/10 transition"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#3F3F46]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-medium text-[#71717A] hover:text-[#18181B] cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-xl bg-[#FAF9F6] border border-[#E4E4E7] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none focus:bg-white focus:border-[#0D6E6E] focus:ring-3 focus:ring-[#0D6E6E]/10 transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 rounded-xl bg-[#0D6E6E] hover:bg-[#095757] disabled:opacity-60 text-white font-semibold text-sm py-2.5 px-4 transition shadow-xs cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="pt-4 border-t border-[#F1EDE4] text-center">
            <p className="text-xs text-[#71717A]">
              New to Wayfarer?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#0D6E6E] hover:underline"
              >
                Create a free account
              </Link>
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A1A1AA]">
          © {new Date().getFullYear()} Wayfarer Travel Studio
        </p>
      </div>

      {/* Right: Sunlit Editorial Showcase */}
      <AuthShowcase />
    </div>
  );
};

export default Login;
