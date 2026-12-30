'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Sparkles, Sun, Cloud, Rainbow, School, Users, BookOpen, ShieldCheck, AlertCircle } from 'lucide-react';
import { AuthApi } from '@/lib/api/auth.api';
import { useAuthStore } from '@/lib/store/auth.store';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await AuthApi.login({ email, password });
      setAuth(response.user, response.accessToken, response.refreshToken);
      if (response.user.role === 'Student' && response.user.studentId) {
        router.push(response.user.requirePasswordChange ? '/portal/change-password' : '/portal');
      } else {
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoLogin = (account: string) => {
    setEmail(account);
    setPassword('password123');
    setError('');
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#eaf8ff] text-[#17345b]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1500px] lg:grid-cols-[1.18fr_0.82fr]">
        <section className="relative flex min-h-[460px] flex-col justify-between overflow-hidden px-7 pb-8 pt-8 sm:px-12 lg:min-h-screen lg:px-16 lg:pb-10 lg:pt-10">
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#c7f0ff]" />
            <div className="absolute right-[-110px] top-24 h-72 w-72 rounded-full bg-[#d8f5ff]" />
            <div className="absolute -bottom-32 left-[18%] h-80 w-80 rounded-full bg-[#c8efad]" />
            <div className="absolute -bottom-44 right-[4%] h-96 w-96 rounded-full bg-[#a8df7e]" />
            <div className="absolute left-[8%] top-[28%] h-24 w-24 rounded-full border-[13px] border-[#ff9d73] opacity-90" />
            <div className="absolute left-[8%] top-[28%] h-24 w-24 -translate-y-5 rounded-full border-[13px] border-[#ffd16a] opacity-90" />
            <Cloud className="absolute right-[12%] top-[13%] h-14 w-14 fill-white text-white" />
            <Cloud className="absolute left-[5%] top-[52%] h-12 w-12 fill-white text-white" />
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#f3a52e] shadow-md shadow-sky-900/10">
              <School size={27} strokeWidth={2.4} />
            </div>
            <div>
              <div className="text-[22px] font-extrabold leading-none tracking-tight text-[#20579a]">School ERP</div>
              <div className="mt-1 text-[9px] font-semibold leading-tight text-[#51718e]">Early Childhood<br />Education System</div>
            </div>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[650px] flex-1 flex-col justify-center py-12 text-center lg:py-8">
            <div className="mb-4 flex justify-center">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#ffd45d] text-[#f29d26] shadow-lg shadow-amber-300/40">
                <Sun className="h-10 w-10 fill-[#ffb93f]" strokeWidth={1.5} />
                <span className="absolute -right-1 -top-1 text-xl">✦</span>
              </div>
            </div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#3184b9]">A joyful place to learn</p>
            <h1 className="mx-auto max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#214c7b] sm:text-5xl">
              Building Children’s<br />Futures Together
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#4d7290]">
              Manage records, track progress, and create a better early childhood education experience.
            </p>

            <div className="relative mx-auto mt-8 flex h-44 w-full max-w-[520px] items-end justify-center sm:h-56">
              <div className="absolute bottom-0 h-28 w-[120%] rounded-[50%] bg-[#a8df74]" />
              <div className="absolute bottom-0 left-[-8%] h-20 w-[58%] rounded-[50%] bg-[#c2eb8a]" />
              <div className="absolute bottom-0 right-[-9%] h-24 w-[56%] rounded-[50%] bg-[#91d365]" />
              <div className="relative z-10 mb-1 w-[min(82%,360px)]">
                <div className="relative mx-auto h-14 w-[112%] -translate-x-[5%] rounded-t-[18px] border-b-[7px] border-[#b94d37] bg-[#ef7251] shadow-md sm:h-[70px]">
                  <div className="absolute -top-7 left-2 h-0 w-[calc(100%-16px)] border-b-[30px] border-l-[20px] border-r-[20px] border-b-[#e75e42] border-l-transparent border-r-transparent sm:-top-9 sm:border-b-[38px]" />
                  <div className="absolute left-1/2 top-[-29px] h-5 w-1 -translate-x-1/2 bg-[#8b5836] sm:top-[-37px]" />
                  <div className="absolute left-1/2 top-[-39px] -translate-x-1/2 text-lg">🇮🇩</div>
                </div>
                <div className="relative h-24 border-x-[8px] border-[#e9b94e] bg-[#fff0b8] shadow-lg sm:h-28">
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-lg bg-white px-5 py-1 text-xl font-black tracking-widest text-[#df7549] shadow sm:text-2xl">ERP</div>
                  <div className="absolute bottom-0 left-1/2 h-[58px] w-[48px] -translate-x-1/2 rounded-t-full border-[5px] border-b-0 border-[#3f9ad0] bg-[#83d9f2] sm:h-[68px] sm:w-[56px]">
                    <div className="absolute bottom-0 left-1/2 h-1/2 w-px bg-white/80" />
                  </div>
                  <div className="absolute bottom-5 left-3 grid h-9 w-11 grid-cols-2 overflow-hidden rounded border-4 border-white bg-[#4eb7df] sm:left-5 sm:h-11 sm:w-14"><i className="border-r border-white/70" /><i /><i className="border-r border-t border-white/70" /><i className="border-t border-white/70" /></div>
                  <div className="absolute bottom-5 right-3 grid h-9 w-11 grid-cols-2 overflow-hidden rounded border-4 border-white bg-[#4eb7df] sm:right-5 sm:h-11 sm:w-14"><i className="border-r border-white/70" /><i /><i className="border-r border-t border-white/70" /><i className="border-t border-white/70" /></div>
                </div>
                <div className="mx-auto h-3 w-[112%] -translate-x-[5%] rounded-b-lg bg-[#e1a83e]" />
              </div>
              <div className="absolute bottom-5 left-[2%] text-3xl">🌼</div>
              <div className="absolute bottom-9 right-[3%] text-3xl">🌷</div>
              <div className="absolute bottom-3 right-[20%] text-2xl">🌱</div>
              <Rainbow className="absolute left-[4%] top-2 h-10 w-10 text-[#f29b59] sm:left-[10%]" />
            </div>
            <div className="mt-2 flex justify-center gap-5 text-[#57964d]">
              <span className="flex items-center gap-1 text-xs font-medium"><BookOpen size={15} /> Grow</span>
              <span className="flex items-center gap-1 text-xs font-medium"><Users size={15} /> Learn</span>
              <span className="flex items-center gap-1 text-xs font-medium"><Sparkles size={15} /> Shine</span>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-sky-200/70 pt-4 text-[11px] text-[#64829b]">
            <span>© 2026 School ERP</span>
            <span className="flex items-center gap-1.5"><ShieldCheck size={14} /> Secure access</span>
          </div>
        </section>

        <section className="relative flex items-center justify-center bg-white/75 px-5 py-10 sm:px-10 lg:bg-white lg:px-12">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-[#fff2b9] opacity-70" />
          <div className="relative z-10 w-full max-w-[390px] rounded-[26px] bg-white p-7 shadow-[0_20px_60px_rgba(41,93,133,0.14)] sm:p-9">
            <div className="mb-7">
              <h2 className="text-[28px] font-extrabold tracking-tight text-[#1d3658]">Welcome To School<span aria-hidden="true"></span></h2>
              <p className="mt-1 text-xs text-[#78889b]">Sign in to your School ERP account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18} className="shrink-0" />{error}</div>}
              <label className="relative block">
                <span className="sr-only">Username atau Email</span>
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b9aab]" />
                <input type="text" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Username or Email" className="h-11 w-full rounded-xl border border-[#e6ebf0] bg-white pl-9 pr-3 text-sm text-[#243a57] outline-none transition focus:border-[#6bb5ec] focus:ring-4 focus:ring-sky-100" />
              </label>
              <label className="relative block">
                <span className="sr-only">Password</span>
                <LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b9aab]" />
                <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="h-11 w-full rounded-xl border border-[#e6ebf0] bg-white pl-9 pr-10 text-sm text-[#243a57] outline-none transition focus:border-[#6bb5ec] focus:ring-4 focus:ring-sky-100" />
                <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8292a4] hover:text-[#315e88]">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </label>
              <div className="flex items-center justify-between py-0.5 text-[11px]">
                <label className="flex cursor-pointer items-center gap-2 text-[#718196]"><input type="checkbox" className="h-3.5 w-3.5 rounded border-slate-300 accent-[#3478e5]" /> Remember me</label>
                <span className="text-[#3478e5]">Forgot password?</span>
              </div>
              <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2f68e8] text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-[#2458d0] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Signing in...' : <>Sign in <ArrowRight size={16} /></>}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3 text-[10px] text-[#9aa6b4]"><span className="h-px flex-1 bg-[#e8edf2]" />Quick Login<span className="h-px flex-1 bg-[#e8edf2]" /></div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Admin', account: 'admin@school.com', icon: ' ' },
                { label: 'Front Desk', account: 'frontoffice@school.com', icon: '' },
                { label: 'Teacher', account: 'teacher1@school.com', icon: '' },
              ].map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => fillDemoLogin(demo.account)}
                  className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border border-[#e6edf5] bg-[#f8fbff] px-2 py-2 text-[10px] font-semibold text-[#486581] transition hover:border-[#9bc9f4] hover:bg-[#eef7ff]"
                >
                  <span className="text-base" aria-hidden="true">{demo.icon}</span>
                  {demo.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-[10px] text-[#8b98a7]">Demo password: <span className="font-mono">password123</span></p>
            <p className="mt-5 text-center text-[10px] text-[#7a8999]">Need an account? <span className="font-semibold text-[#3478e5]">Contact your school</span></p>
          </div>
        </section>
      </div>
    </main>
  );
}
