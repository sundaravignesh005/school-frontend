// 'use client';

// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import { useAuthStore } from '@/lib/store/auth.store';

// interface NavItem {
//   label: string;
//   href: string;
//   icon: string;
//   roles: string[];
// }

// const navItems: NavItem[] = [
//   { label: 'Dashboard', href: '/dashboard', icon: '📊', roles: ['SuperAdmin', 'Principal', 'Teacher', 'FrontOffice', 'Accounts', 'ExamCell', 'Parent'] },
  
//   // Super Admin
//   { label: 'Users', href: '/users', icon: '👥', roles: ['SuperAdmin'] },
//   { label: 'Academic Years', href: '/academic-years', icon: '📅', roles: ['SuperAdmin'] },
//   { label: 'Classes', href: '/classes', icon: '🏫', roles: ['SuperAdmin', 'Principal'] },
//   { label: 'Subjects', href: '/subjects', icon: '📚', roles: ['SuperAdmin', 'Principal'] },
  
//   // Front Office
//   { label: 'Enquiries', href: '/enquiries', icon: '📝', roles: ['SuperAdmin', 'Principal', 'FrontOffice'] },
//   { label: 'Applications', href: '/applications', icon: '📄', roles: ['SuperAdmin', 'Principal', 'FrontOffice'] },
//   { label: 'Students', href: '/students', icon: '🎓', roles: ['SuperAdmin', 'Principal', 'FrontOffice', 'Teacher', 'Accounts'] },
  
//   // Accounts
//   { label: 'Fee Structures', href: '/fee-structures', icon: '💰', roles: ['SuperAdmin', 'Accounts'] },
//   { label: 'Payments', href: '/payments', icon: '💳', roles: ['SuperAdmin', 'Accounts'] },
  
//   // Teacher
//   { label: 'Attendance', href: '/attendance', icon: '✅', roles: ['SuperAdmin', 'Principal', 'Teacher'] },
//   { label: 'Homework', href: '/homework', icon: '📖', roles: ['SuperAdmin', 'Principal', 'Teacher'] },
//   { label: 'Notices', href: '/notices', icon: '📢', roles: ['SuperAdmin', 'Principal', 'Teacher', 'Parent'] },
  
//   // Exam Cell
//   { label: 'Exams', href: '/exams', icon: '📝', roles: ['SuperAdmin', 'Principal', 'ExamCell'] },
//   { label: 'Marks', href: '/marks', icon: '📊', roles: ['SuperAdmin', 'Principal', 'Teacher', 'ExamCell'] },
// ];

// export function Sidebar() {
//   const pathname = usePathname();
//   const { user } = useAuthStore();

//   if (!user) return null;

//   // Backend returns role as a string directly, not an object
//   const userRole = typeof user.role === 'string' ? user.role : user.role?.name || '';

//   const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

//   return (
//     <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen p-4 shadow-2xl">
//       {/* Logo Section */}
//       <div className="mb-8 pb-6 border-b border-slate-700">
//         <div className="flex items-center gap-3 mb-2">
//           <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg">
//             S
//           </div>
//           <div>
//             <h1 className="text-xl font-bold text-white">School ERP</h1>
//             <p className="text-xs text-slate-400">Management System</p>
//           </div>
//         </div>
//       </div>

//       {/* User Info */}
//       <div className="mb-6 p-3 bg-slate-800 rounded-lg border border-slate-700">
//         <p className="text-xs text-slate-400 mb-1">Logged in as</p>
//         <p className="text-sm font-semibold text-white">{user.firstName} {user.lastName}</p>
//         <span className="inline-block mt-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full font-medium">
//           {userRole}
//         </span>
//       </div>

//       {/* Navigation */}
//       <nav className="space-y-1">
//         <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">
//           Navigation
//         </p>
//         {filteredNavItems.map((item) => {
//           const isActive = pathname === item.href;
//           return (
//             <Link
//               key={item.href}
//               href={item.href}
//               className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
//                 isActive
//                   ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/50'
//                   : 'text-slate-300 hover:bg-slate-700 hover:text-white'
//               }`}
//             >
//               <span className={`text-xl transition-transform duration-200 ${
//                 isActive ? 'scale-110' : 'group-hover:scale-110'
//               }`}>
//                 {item.icon}
//               </span>
//               <span className="font-medium text-sm">{item.label}</span>
//               {isActive && (
//                 <span className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></span>
//               )}
//             </Link>
//           );
//         })}
//       </nav>
//     </aside>
//   );
// }







'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/store/auth.store';

const icons: Record<string, ReactNode> = {
  dashboard: (<><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>),
  users: (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
  calendar: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
  classes: (<><path d="M2 3h20" /><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" /><path d="m7 21 5-5 5 5" /></>),
  book: (<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>),
  message: (<><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /><path d="M8 9h8M8 13h5" /></>),
  file: (<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>),
  student: (<><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>),
  wallet: (<><path d="M20 12V8H6a2 2 0 0 1 0-4h12v4" /><path d="M4 6v12a2 2 0 0 0 2 2h14v-4" /><path d="M18 12a2 2 0 0 0 0 4h4v-4z" /></>),
  card: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>),
  attendance: (<><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>),
  homework: (<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>),
  notice: (<><path d="m3 11 18-5v12L3 14z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></>),
  exam: (<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="m9 15 2 2 4-4" /></>),
  marks: (<><path d="M3 3v18h18" /><path d="M8 17v-5M13 17V8M18 17v-9" /></>),
};

function NavIcon({ name, active }: { name: string; active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px] shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.25 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'dashboard', roles: ['SuperAdmin', 'Principal', 'Teacher', 'FrontOffice', 'Accounts', 'ExamCell', 'Parent'] },
  { label: 'Users', href: '/users', icon: 'users', roles: ['SuperAdmin'] },
  { label: 'Academic Years', href: '/academic-years', icon: 'calendar', roles: ['SuperAdmin'] },
  { label: 'Classes', href: '/classes', icon: 'classes', roles: ['SuperAdmin', 'Principal'] },
  { label: 'Subjects', href: '/subjects', icon: 'book', roles: ['SuperAdmin', 'Principal'] },
  { label: 'Enquiries', href: '/enquiries', icon: 'message', roles: ['SuperAdmin', 'Principal', 'FrontOffice'] },
  { label: 'Applications', href: '/applications', icon: 'file', roles: ['SuperAdmin', 'Principal', 'FrontOffice'] },
  { label: 'Admissions', href: '/admissions', icon: 'student', roles: ['SuperAdmin', 'Principal', 'FrontOffice'] },
  { label: 'Students', href: '/students', icon: 'student', roles: ['SuperAdmin', 'Principal', 'FrontOffice', 'Teacher', 'Accounts'] },
  { label: 'Fee Structures', href: '/fee-structures', icon: 'wallet', roles: ['SuperAdmin', 'Accounts'] },
  { label: 'Payments', href: '/payments', icon: 'card', roles: ['SuperAdmin', 'Accounts'] },
  { label: 'Attendance', href: '/attendance', icon: 'attendance', roles: ['SuperAdmin', 'Principal', 'Teacher'] },
  { label: 'Homework', href: '/homework', icon: 'homework', roles: ['SuperAdmin', 'Principal', 'Teacher'] },
  { label: 'Notices', href: '/notices', icon: 'notice', roles: ['SuperAdmin', 'Principal', 'Teacher', 'Parent'] },
  { label: 'Teachers', href: '/teachers', icon: 'users', roles: ['SuperAdmin', 'Principal'] },
  { label: 'Timetable', href: '/timetable', icon: 'calendar', roles: ['SuperAdmin', 'Principal', 'Teacher'] },
  { label: 'Change Password', href: '/change-password', icon: 'file', roles: ['SuperAdmin', 'Principal', 'Teacher', 'FrontOffice', 'Accounts', 'ExamCell', 'Parent', 'Student'] },
  { label: 'Exams', href: '/exams', icon: 'exam', roles: ['SuperAdmin', 'Principal', 'ExamCell'] },
  { label: 'Marks', href: '/marks', icon: 'marks', roles: ['SuperAdmin', 'Principal', 'Teacher', 'ExamCell'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const [logoFailed, setLogoFailed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const userRole =
    typeof user.role === 'string' ? user.role : user.role?.name || '';

  const filteredNavItems = navItems.filter(item =>
    item.roles.includes(userRole)
  );

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`;

  const closeMobileMenu = () => setMobileOpen(false);

  const renderBrand = () => (
    <div className="flex items-center gap-3 px-3 pb-6">
      {logoFailed ? (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-lg font-extrabold text-blue-700 shadow-sm">
          S
        </div>
      ) : (
        <Image
          src="/logo.png"
          alt="School logo"
          width={40}
          height={40}
          className="h-10 w-10 rounded-xl bg-white object-contain p-1"
          onError={() => setLogoFailed(true)}
          priority
        />
      )}

      <div className="leading-tight">
        <h1 className="text-lg font-bold tracking-tight text-white">
          School ERP
        </h1>
        <p className="text-xs font-medium text-blue-100">
          Management system
        </p>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="mx-1 mb-5 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-sm backdrop-blur-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white text-sm font-bold text-blue-700 shadow-sm">
        {initials}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">
          {user.firstName} {user.lastName}
        </p>
        <p className="truncate text-xs font-medium text-blue-100">
          {userRole}
        </p>
      </div>
    </div>
  );

  const renderNavigation = (onNavigate?: () => void) => (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto overscroll-contain pr-1">
      {filteredNavItems.map(item => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={`group flex items-center gap-3 rounded-xl border px-3 py-3 text-sm outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-white ${
              isActive
                ? 'border-white/20 bg-white font-semibold text-blue-800 shadow-md shadow-blue-950/10'
                : 'border-transparent text-white/90 hover:border-white/10 hover:bg-white/15 hover:text-white'
            }`}
          >
            <NavIcon name={item.icon} active={isActive} />
            <span>{item.label}</span>

            {isActive && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = () => (
    <div className="mt-5 border-t border-white/15 px-3 pt-4">
      <p className="text-[11px] font-medium tracking-wide text-blue-100/80">
        SCHOOL MANAGEMENT SYSTEM
      </p>
    </div>
  );

  return (
    <>
      {/* MOBILE TOP BAR */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-blue-100 bg-white px-4 shadow-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {logoFailed ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 font-bold text-white">
              S
            </div>
          ) : (
            <Image
              src="/logo.png"
              alt="School logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-lg object-contain"
              onError={() => setLogoFailed(true)}
            />
          )}

          <div className="leading-tight">
            <p className="text-base font-extrabold tracking-tight text-blue-900">
              School ERP
            </p>
            <p className="text-[10px] font-medium text-slate-500">
              Management system
            </p>
          </div>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
          {initials}
        </div>
      </header>

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* MOBILE DRAWER */}
      <aside
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(84vw,300px)] flex-col bg-gradient-to-b from-[#123D78] via-[#164B91] to-[#0D3265] px-3 py-5 text-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div className="mb-2 flex items-center justify-between">
          {renderBrand()}

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="mb-6 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        </div>

        {renderProfile()}
        {renderNavigation(closeMobileMenu)}
        {renderFooter()}
      </aside>

      {/* DESKTOP SIDEBAR */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-blue-200/70 bg-gradient-to-b from-[#123D78] via-[#164B91] to-[#0D3265] px-3 py-5 text-white shadow-xl shadow-blue-950/10 lg:flex">
        {renderBrand()}
        {renderProfile()}
        {renderNavigation()}
        {renderFooter()}
      </aside>
    </>
  );
}
