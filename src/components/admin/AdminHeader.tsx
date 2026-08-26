import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  FileText,
  Building,
  Ticket,
  Sparkles,
  Menu,
  X,
  Compass,
  CalendarDays,
} from 'lucide-react';

export const AdminHeader = () => {
  const { signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: Shield },
    { path: '/admin/submissions', label: 'Task Submissions', icon: FileText },
    { path: '/admin/businesses', label: 'Business Management', icon: Building },
    { path: '/admin/explore', label: 'Explore', icon: Compass },
    { path: '/admin/this-week', label: 'This Week', icon: CalendarDays },
    { path: '/admin/code-pools', label: 'Code Pools', icon: Ticket },
    { path: '/admin/ambassadors', label: 'Ambassadors', icon: Sparkles },
    
  ];

  return (
    <>
            {/* MOBILE HEADER ONLY */}
      <div className="lg:hidden bg-white border-b shadow-sm pt-[calc(env(safe-area-inset-top)+48px)]">
      <div className="flex items-center justify-between h-[68px] px-4">
          <h1 className="text-lg font-bold text-gradient">
            Viralist Admin
          </h1>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center"
            aria-label="Toggle admin menu"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="px-4 pb-4 border-t bg-white">
            <nav className="flex flex-col gap-2 pt-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-pink-100 text-pink-700'
                        : 'text-gray-700 bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <Button
              onClick={signOut}
              variant="outline"
              className="w-full mt-4"
            >
              Sign Out
            </Button>
          </div>
        )}
      </div>

      {/* DESKTOP HEADER — UNCHANGED */}
      <div className="hidden lg:block bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-gradient">
                Viralist Admin
              </h1>

              <nav className="flex space-x-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-pink-100 text-pink-700'
                          : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <Button onClick={signOut} variant="outline">
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};