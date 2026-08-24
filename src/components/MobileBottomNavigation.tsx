import { Compass, Store, Gift, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const items = [
  { key: 'exploreBusinesses', label: 'Explore', icon: Compass, path: '/explore' },
  { key: 'businesses', label: 'Tasks', icon: Store, path: '/businesses' },
  { key: 'rewards', label: 'Rewards', icon: Gift, path: '/rewards' },
  { key: 'profile', label: 'Profile', icon: User, path: '/profile' },
];

const isBusinessTasksPath = (pathname: string) =>
  /^\/business\/[^/]+\/tasks$/.test(pathname);

const MobileBottomNavigation = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const visible =
  ['/explore', '/businesses', '/rewards', '/profile'].includes(pathname) ||
    isBusinessTasksPath(pathname);

  const isActive = (item: (typeof items)[number]) => {
    if (item.key === 'businesses') {
      return pathname === '/businesses' || isBusinessTasksPath(pathname);
    }
    return pathname === item.path;
  };

  if (!visible) return null;


  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-[480px] bg-white rounded-t-[26px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] overflow-visible"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-stretch justify-around gap-1 px-2 pt-3 pb-2">
        {items.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => {
                if (!active) navigate(item.path);
              }}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className="flex-1 basis-0 min-w-[44px] min-h-[64px] px-1 py-1 touch-manipulation select-none outline-none focus:outline-none [-webkit-tap-highlight-color:transparent] flex flex-col items-center justify-end gap-1 transition-transform duration-150 active:scale-95"
            >


              <span
                className={cn(
                  'w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-all duration-200 ease-out',
                  active
                    ? 'bg-gradient-to-br from-purple-600 to-pink-500 shadow-lg shadow-purple-500/30 -translate-y-2'
                    : 'bg-transparent translate-y-0'
                )}
              >
                <Icon
                  className={cn(
                    'w-[22px] h-[22px] transition-colors duration-200',
                    active ? 'text-white' : 'text-gray-500'
                  )}
                  strokeWidth={2}
                />
              </span>
              <span
                className={cn(
                  'text-[11px] font-bricolage font-medium transition-colors duration-200',
                  active ? 'text-purple-600' : 'text-gray-500'
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNavigation;
