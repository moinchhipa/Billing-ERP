// import React, { useState } from "react";
// import wallpaper from "../assets/wallpaper_7.jpg";
// import { useNavigate, Link } from "react-router-dom";
// import apiFetch from "../api/api";
// import Cookies from "js-cookie";
// import { Mail, Lock, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";

// const Login = () => {
//   const navigate = useNavigate();
//   const [formData, setFormData] = useState({ email: "", password: "" });
//   const [loading, setLoading]   = useState(false);
//   const [error, setError]       = useState("");

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//     if (error) setError("");
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");
//     try {
//       const response = await apiFetch("/api/auth/login", {
//         method: "POST",
//         body: JSON.stringify(formData),
//       });
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.message || "Login failed. Please try again.");
//       Cookies.set("accessToken",  data.data.accessToken,  { expires: 7, secure: true, sameSite: "strict" });
//       Cookies.set("refreshToken", data.data.refreshToken, { expires: 7, secure: true, sameSite: "strict" });
//       navigate("/profile");
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div
//       className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50"
//       style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
//     >

//       {/* ── Left: Wallpaper Panel ── */}
//       <div className="hidden lg:block lg:col-span-7 relative overflow-hidden">
//         <img
//           src={wallpaper}
//           alt="Login visual"
//           className="absolute inset-0 w-full h-full object-cover"
//         />
//         {/* Dark overlay */}
//         <div className="absolute inset-0 bg-slate-900/60" />
//         {/* Orb accents */}
//         <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl" />
//         <div className="absolute top-16 right-8 w-48 h-48 rounded-full bg-blue-400/10 blur-2xl" />

//         {/* Branding */}
//         <div className="relative z-10 flex flex-col justify-end h-full p-14 pb-16">
//           <div className="mb-6 inline-flex">
//             <div className="w-12 h-12 rounded-[14px] bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/40">
//               <ShieldCheck size={22} color="white" />
//             </div>
//           </div>
//           <h2 className="text-4xl font-extrabold text-white leading-tight tracking-tight mb-3">
//             Welcome back
//           </h2>
//           <p className="text-blue-200 text-sm max-w-xs leading-relaxed">
//             Sign in to access your organization's dashboard and manage your operations.
//           </p>

//           {/* Trust indicators */}
//           <div className="mt-10 flex flex-col gap-3">
//             {[
//               "End-to-end encrypted sessions",
//               "Role-based access control",
//               "Immutable audit logging",
//             ].map((item) => (
//               <div key={item} className="flex items-center gap-2.5 text-sm text-blue-100/80">
//                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
//                 {item}
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* ── Right: Form Panel ── */}
//       <div className="col-span-1 lg:col-span-5 flex items-center justify-center bg-white px-8 py-12 sm:px-14">
//         <div className="w-full max-w-md">

//           {/* Mobile brand mark */}
//           <div className="lg:hidden mb-8 flex justify-center">
//             <div className="w-12 h-12 rounded-[14px] bg-slate-900 flex items-center justify-center">
//               <ShieldCheck size={22} color="#93c5fd" />
//             </div>
//           </div>

//           {/* Heading */}
//           <div className="mb-8">
//             <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
//               Sign in
//             </h1>
//             <p className="mt-1.5 text-sm text-slate-500">
//               Enter your credentials to access your account.
//             </p>
//           </div>

//           {/* Error */}
//           {error && (
//             <div className="mb-6 px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-600 flex items-center gap-2">
//               <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
//               {error}
//             </div>
//           )}

//           {/* Form */}
//           <form onSubmit={handleSubmit} className="space-y-5">

//             {/* Email */}
//             <div className="flex flex-col gap-1.5">
//               <label className="text-[11px] font-bold tracking-[0.9px] uppercase text-slate-400">
//                 Email Address
//               </label>
//               <div className="relative">
//                 <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type="email"
//                   name="email"
//                   value={formData.email}
//                   onChange={handleChange}
//                   required
//                   placeholder="name@company.com"
//                   className="w-full border-[1.5px] border-slate-100 bg-slate-50 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-300 outline-none focus:border-blue-400 focus:bg-white focus:shadow-[0_0_0_3px_#dbeafe] transition-all"
//                 />
//               </div>
//             </div>

//             {/* Password */}
//             <div className="flex flex-col gap-1.5">
//               <div className="flex items-center justify-between">
//                 <label className="text-[11px] font-bold tracking-[0.9px] uppercase text-slate-400">
//                   Password
//                 </label>
//                 <Link
//                   to="/forgotPassword"
//                   className="text-[11px] text-blue-600 font-semibold hover:text-blue-700 transition-colors"
//                 >
//                   Forgot password?
//                 </Link>
//               </div>
//               <div className="relative">
//                 <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
//                 <input
//                   type="password"
//                   name="password"
//                   value={formData.password}
//                   onChange={handleChange}
//                   required
//                   placeholder="••••••••"
//                   className="w-full border-[1.5px] border-slate-100 bg-slate-50 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-300 outline-none focus:border-blue-400 focus:bg-white focus:shadow-[0_0_0_3px_#dbeafe] transition-all"
//                 />
//               </div>
//             </div>

//             {/* Submit */}
//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full flex items-center justify-center gap-2 py-3 rounded-[10px] text-white text-[13px] font-bold transition-all mt-2 ${
//                 loading
//                   ? "bg-slate-400 cursor-not-allowed"
//                   : "bg-slate-900 hover:bg-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.25)] active:scale-[0.99]"
//               }`}
//             >
//               {loading
//                 ? <><Loader2 size={15} className="animate-spin" /> Signing in…</>
//                 : <>Log In <ArrowRight size={15} /></>
//               }
//             </button>
//           </form>

//           {/* Footer */}
//           <p className="mt-8 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1">
//             <ShieldCheck size={11} color="#059669" /> Secured with end-to-end encryption
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Login;



import React, { useState } from "react";
import { Mail, Lock, ArrowRight, ShieldCheck, Key } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

import apiFetch from "../api/api";
import Input from "./ui/Input";
import Button from "./ui/Button";
import Loader from "./ui/Loader";
import bgImage from "../assets/wallpaper_10.png"

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed. Please try again."
        );
      }

      setIsOtpSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ email: formData.email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "OTP verification failed. Please try again."
        );
      }

      Cookies.set(
        "accessToken",
        data.data.accessToken,
        {
          expires: 7,
          secure: true,
          sameSite: "strict",
        }
      );

      Cookies.set(
        "refreshToken",
        data.data.refreshToken,
        {
          expires: 7,
          secure: true,
          sameSite: "strict",
        }
      );

      navigate("/profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader text={isOtpSent ? "Verifying OTP..." : "Sending OTP..."} />
    </div>
  );
}

return (
  <div className="min-h-screen bg-[var(--background)] flex items-center justify-center relative overflow-hidden p-6 bg-cover bg-center bg-no-repeat" style={{backgroundImage:`url(${bgImage})`}}>

    {/* Card */}
    <div className="relative z-10 w-full max-w-[440px] bg-[var(--surface)] rounded-[28px] shadow-xl px-8 py-7 scale-90">

      <div className="flex flex-col items-center">

        {/* Icon — smaller */}
        <div className="w-12 h-12 rounded-full bg-[var(--primary-light)] flex items-center justify-center">
          <ShieldCheck size={22} className="text-[color:var(--primary)]" />
        </div>

        {/* Title */}
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-[22px] font-bold tracking-[4px] text-[color:var(--primary)]">
            BILLING ERP
          </h1>
        </div>

        {/* Subtitle */}
        <p className="mt-1 text-[color:var(--text-secondary)] text-xs">
          Smart Billing. Better Business.
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-[var(--border-light)] mt-3 pt-3">

        {error && (
          <div className="mb-3 p-2.5 rounded-xl bg-[var(--danger-bg)] border border-[var(--danger)] text-[color:var(--danger)] text-xs">
            {error}
          </div>
        )}

        {isOtpSent && !error && (
          <div className="mb-3 p-2.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs">
            An OTP has been sent to your email. Please check your inbox.
          </div>
        )}

        <form onSubmit={isOtpSent ? handleVerifyOtp : handleSendOtp} className="space-y-3">

          {!isOtpSent ? (
            <>
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                icon={<Mail size={16} />}
                required
              />

              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                icon={<Lock size={16} />}
                required
              />
            </>
          ) : (
            <Input
              label="One-Time Password (OTP)"
              name="otp"
              type="text"
              value={otp}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                setOtp(val);
                if (error) setError("");
              }}
              placeholder="Enter 6-digit OTP"
              icon={<Key size={16} />}
              required
            />
          )}

          <Button
            type="submit"
            text={isOtpSent ? "Verify OTP & Sign In" : "Sign In"}
            variant="primary"
            loading={loading}
            icon={<ArrowRight size={16} />}
            height="h-12"
            className="shadow-lg mt-4 cursor-pointer"
          />

          {isOtpSent && (
            <div className="text-center mt-2">
               <button 
                 type="button" 
                 onClick={() => {
                   setIsOtpSent(false);
                   setOtp("");
                   setError("");
                 }} 
                 className="text-[var(--primary)] font-medium text-xs hover:underline"
               >
                  Back to Login
               </button>
            </div>
          )}
        </form>

        {!isOtpSent && (
          <>
            {/* OR divider */}
            <div className="flex items-center gap-3 my-2.5">
              <div className="flex-1 h-px bg-[var(--border)]" />
              <span className="text-[color:var(--text-muted)] text-xs">or</span>
              <div className="flex-1 h-px bg-[var(--border)]" />
            </div>

            <div className="text-center">
              <Link
                to="/forgotPassword"
                className="text-[var(--primary)] font-medium text-xs hover:underline"
              >
                Reset password?
              </Link>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="mt-3 flex items-center justify-center gap-2 text-[var(--text-secondary)] text-xs">
          <ShieldCheck size={12} className="text-[var(--primary)]" />
          Secured with enterprise-grade encryption
        </div>

      </div>
    </div>
  </div>
);
};

export default Login;