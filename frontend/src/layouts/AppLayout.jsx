import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeftRight, Boxes, History, LayoutDashboard, LogOut, Menu, Package, TriangleAlert, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/stock', label: 'Stock Management', icon: ArrowLeftRight },
  { to: '/transactions', label: 'Transactions', icon: History },
  { to: '/alerts', label: 'Stock Alerts', icon: TriangleAlert },
  { to: '/users', label: 'User Management', icon: Users, adminOnly: true },
];
const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium';

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen lg:pl-64">
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-slate-200 bg-white lg:flex ${open ? 'flex' : 'hidden'}`}>
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-600 text-white"><Boxes className="size-4" /></span>StockFlow
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {links.filter((l) => isAdmin || !l.adminOnly).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => `${item} ${isActive ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600'}`}>
              <Icon className="size-4" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4">
          <button className={`${item} text-slate-600`} onClick={logout}><LogOut className="size-4" />Logout</button>
        </div>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} />}
      <header className="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-6">
        <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
        <h1 className="text-lg font-semibold">{links.find((l) => l.to === pathname)?.label}</h1>
        <span className="ml-auto hidden text-[13px] text-slate-600 sm:block">{user.name}</span>
        <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 sm:ml-0">{isAdmin ? 'Admin' : 'Staff'}</span>
      </header>
      <main className="max-w-7xl p-4 sm:p-6"><Outlet /></main>
    </div>
  );
}
