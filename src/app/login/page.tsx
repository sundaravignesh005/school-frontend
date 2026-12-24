// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { AuthApi } from '@/lib/api/auth.api';
// import { useAuthStore } from '@/lib/store/auth.store';

// export default function LoginPage() {
//   const router = useRouter();
//   const setAuth = useAuthStore((state) => state.setAuth);
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);

//     try {
//       const response = await AuthApi.login({ email, password });
//       setAuth(response.user, response.accessToken, response.refreshToken);
//       router.push('/dashboard');
//     } catch (err: any) {
//       setError(err.message || 'Login failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const quickLogin = (email: string) => {
//     setEmail(email);
//     setPassword('password123');
//   };

//   return (
//     <div className="flex min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
//       {/* Left Side - Branding */}
//       <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center text-white p-12">
//         <div className="max-w-md">
//           <div className="mb-8">
//             <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-blue-600 font-bold text-4xl shadow-2xl mb-6">
//               S
//             </div>
//             <h1 className="text-5xl font-bold mb-4">School ERP</h1>
//             <p className="text-xl text-blue-100 leading-relaxed">
//               Complete School Management System
//             </p>
//           </div>
          
//           <div className="space-y-4 mt-12">
//             <div className="flex items-center gap-4">
//               <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
//                 <span className="text-2xl">📊</span>
//               </div>
//               <div>
//                 <h3 className="font-semibold text-lg">Comprehensive Dashboard</h3>
//                 <p className="text-blue-100 text-sm">Monitor all school activities in one place</p>
//               </div>
//             </div>
//             <div className="flex items-center gap-4">
//               <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
//                 <span className="text-2xl">🎓</span>
//               </div>
//               <div>
//                 <h3 className="font-semibold text-lg">Student Management</h3>
//                 <p className="text-blue-100 text-sm">Track admissions, attendance, and performance</p>
//               </div>
//             </div>
//             <div className="flex items-center gap-4">
//               <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
//                 <span className="text-2xl">💰</span>
//               </div>
//               <div>
//                 <h3 className="font-semibold text-lg">Fee Management</h3>
//                 <p className="text-blue-100 text-sm">Streamlined payment collection and tracking</p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Right Side - Login Form */}
//       <div className="flex-1 flex items-center justify-center p-8">
//         <div className="w-full max-w-md">
//           <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10">
//             {/* Mobile Logo */}
//             <div className="lg:hidden mb-6 text-center">
//               <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-3xl shadow-lg mx-auto mb-3">
//                 S
//               </div>
//               <h2 className="text-2xl font-bold text-slate-900">School ERP</h2>
//             </div>

//             <div className="mb-8">
//               <h3 className="text-2xl font-bold text-slate-900">Welcome back!</h3>
//               <p className="mt-2 text-sm text-slate-600">
//                 Sign in to access your account
//               </p>
//             </div>

//             <form className="space-y-5" onSubmit={handleSubmit}>
//               {error && (
//                 <div className="rounded-lg bg-red-50 border border-red-200 p-4">
//                   <div className="flex items-center gap-2">
//                     <span className="text-red-600">⚠️</span>
//                     <p className="text-sm text-red-800 font-medium">{error}</p>
//                   </div>
//                 </div>
//               )}

//               <div>
//                 <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
//                   Email Address
//                 </label>
//                 <input
//                   id="email"
//                   type="email"
//                   required
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="block w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
//                   placeholder="Enter your email"
//                 />
//               </div>

//               <div>
//                 <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
//                   Password
//                 </label>
//                 <input
//                   id="password"
//                   type="password"
//                   required
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   className="block w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
//                   placeholder="Enter your password"
//                 />
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-white font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
//               >
//                 {loading ? (
//                   <span className="flex items-center justify-center gap-2">
//                     <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
//                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//                     </svg>
//                     Signing in...
//                   </span>
//                 ) : (
//                   'Sign in'
//                 )}
//               </button>
//             </form>

//             {/* Quick Login Options */}
//             <div className="mt-8">
//               <div className="relative">
//                 <div className="absolute inset-0 flex items-center">
//                   <div className="w-full border-t border-slate-200"></div>
//                 </div>
//                 <div className="relative flex justify-center text-sm">
//                   <span className="px-3 bg-white text-slate-500 font-medium">Quick Login (Demo)</span>
//                 </div>
//               </div>

//               <div className="mt-6 grid grid-cols-2 gap-3">
//                 <button
//                   type="button"
//                   onClick={() => quickLogin('admin@school.com')}
//                   className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
//                 >
//                   👨‍💼 Admin
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => quickLogin('teacher1@school.com')}
//                   className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
//                 >
//                   👩‍🏫 Teacher
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => quickLogin('frontoffice@school.com')}
//                   className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
//                 >
//                   📋 Front Office
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => quickLogin('parent@example.com')}
//                   className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
//                 >
//                   👨‍👩‍👧 Parent
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => quickLogin('student@example.com')}
//                   className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors col-span-2"
//                 >
//                   🎓 Student
//                 </button>
//               </div>

//               <p className="mt-4 text-center text-xs text-slate-500">
//                 All demo accounts use password: <code className="bg-slate-100 px-2 py-1 rounded">password123</code>
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }















'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AuthApi
} from '@/lib/api/auth.api';
import { useAuthStore } from '@/lib/store/auth.store';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Users,
  Building2,
  AlertCircle,
  School,
  Sparkles,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await AuthApi.login({ email, password });
      setAuth(response.user, response.accessToken, response.refreshToken);
      
      // Check if this is a Student portal account
      if (response.user.role === 'Student' && response.user.studentId) {
        if (response.user.requirePasswordChange) {
          router.push('/portal/change-password');
        } else {
          router.push('/portal');
        }
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (email: string) => {
    setEmail(email);
    setPassword('password123');
  };

  return (
    <main className="min-h-screen bg-[#f4f6f9] flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-[1450px] min-h-[820px] bg-white rounded-[28px] overflow-hidden shadow-[0_25px_80px_rgba(15,35,70,0.12)] grid lg:grid-cols-[1.05fr_0.95fr]">

        {/* LEFT - SCHOOL BRANDING */}

        <section className="relative hidden lg:flex flex-col justify-between bg-[#102747] text-white p-14 overflow-hidden">

          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-32 -left-20 w-[500px] h-[500px] rounded-full border border-white/30" />
            <div className="absolute -top-20 -left-10 w-[400px] h-[400px] rounded-full border border-white/30" />
            <div className="absolute bottom-[-180px] right-[-150px] w-[500px] h-[500px] rounded-full border border-white/20" />
          </div>

          <div className="relative z-10">

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#d6b36a] flex items-center justify-center text-[#102747]">
                <GraduationCap size={32} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-wide">
                  SCHOOL ERP
                </h1>
                <p className="text-[10px] tracking-[4px] text-[#d6b36a] uppercase mt-1">
                  Education Management System
                </p>
              </div>
            </div>

          </div>

          <div className="relative z-10 max-w-xl">

            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full text-xs text-[#e7c982] mb-8">
              <Sparkles size={14} />
              A Smarter Way to Educate
            </div>

            <h2 className="text-5xl xl:text-6xl font-serif leading-[1.15] font-semibold mb-7">
              Empowering
              <span className="block text-[#d6b36a]">
                Education.
              </span>
              Inspiring Future.
            </h2>

            <p className="text-base text-blue-100/75 leading-8 max-w-md">
              One unified platform connecting school administrators,
              teachers, students and parents for a better learning experience.
            </p>

            <div className="mt-12 space-y-6">

              {[
                {
                  icon: Building2,
                  title: 'Centralized Administration',
                  description: 'Manage every school operation effortlessly.',
                },
                {
                  icon: BookOpen,
                  title: 'Academic Excellence',
                  description: 'Organize classes, timetables and examinations.',
                },
                {
                  icon: Users,
                  title: 'Connected Community',
                  description: 'Keep teachers, parents and students connected.',
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-white/10 flex items-center justify-center text-[#d6b36a]">
                      <Icon size={23} />
                    </div>

                    <div>
                      <h3 className="font-semibold text-sm">
                        {item.title}
                      </h3>
                      <p className="text-xs text-blue-100/60 mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}

            </div>
          </div>

          <div className="relative z-10 flex justify-between items-center text-xs text-blue-100/50 border-t border-white/10 pt-6">
            <span>© 2026 School ERP Platform</span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} />
              Secure Access
            </span>
          </div>

        </section>

        {/* RIGHT - LOGIN */}

        <section className="flex items-center justify-center px-6 py-12 md:px-14 lg:px-16">

          <div className="w-full max-w-[430px]">

            {/* Mobile Branding */}

            <div className="lg:hidden mb-12 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#102747] flex items-center justify-center text-[#d6b36a]">
                <GraduationCap size={27} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#102747]">
                  SCHOOL ERP
                </h2>
                <p className="text-[10px] tracking-widest text-slate-500">
                  EDUCATION MANAGEMENT
                </p>
              </div>
            </div>

            <div className="mb-10">

              <p className="text-xs uppercase tracking-[3px] text-[#b18b45] font-bold mb-4">
                Welcome Back
              </p>

              <h2 className="text-4xl font-serif font-bold text-[#102747]">
                Sign In
              </h2>

              <p className="text-sm text-slate-500 mt-3 leading-6">
                Access your school portal using your registered credentials.
              </p>

            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {error && (
                <div className="flex gap-3 rounded-xl bg-red-50 border border-red-200 p-4">
                  <AlertCircle size={19} className="text-red-600 shrink-0" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[#243b58] mb-2"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@school.com"
                    className="w-full h-[54px] pl-12 pr-4 rounded-xl border border-slate-200 bg-[#f9fafc] text-[#102747] text-sm outline-none transition-all focus:border-[#b18b45] focus:ring-4 focus:ring-[#b18b45]/10"
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#243b58]"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full h-[54px] pl-12 pr-12 rounded-xl border border-slate-200 bg-[#f9fafc] text-[#102747] text-sm outline-none transition-all focus:border-[#b18b45] focus:ring-4 focus:ring-[#b18b45]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#102747]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[55px] rounded-xl bg-[#102747] hover:bg-[#18395f] text-white font-semibold text-sm flex items-center justify-center gap-3 shadow-lg shadow-[#102747]/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In to Portal
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
            {/* DEMO LOGIN */}
            <div className="mt-10">
              <div className="flex items-center gap-4 mb-5">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[10px] font-bold uppercase tracking-[2px] text-slate-400">
                  Demo Access
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['Admin', 'admin@school.com'],
                  ['Teacher', 'teacher1@school.com'],
                  ['Front Office', 'frontoffice@school.com'],
                ].map(([role, account]) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => quickLogin(account)}
                    className={`rounded-xl border border-slate-200 bg-white hover:border-[#b18b45] hover:bg-[#fcfaf5] py-3 px-3 text-xs font-semibold text-[#243b58] transition-all ${
                      role === 'Student' ? 'col-span-2' : ''
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <p className="text-center text-xs text-slate-400 mt-4">
                Demo password: <span className="font-semibold text-slate-600">password123</span>
              </p>
            </div>
            <div className="mt-12 pt-6 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400">
              <span>© 2026 School ERP</span>
              <span className="flex items-center gap-1">
                <ShieldCheck size={13} />
                Secure Login
              </span>
            </div>
          </div>
        </section>

      </div>

    </main>
  );
}
