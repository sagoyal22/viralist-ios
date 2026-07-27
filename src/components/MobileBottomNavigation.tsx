import { Bookmark, Compass, Gift, User } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const items = [
  { key: 'saved', label: 'Saved', icon: Bookmark, path: '/saved' },
  { key: 'rewards', label: 'Rewards', icon: Gift, path: '/rewards' },
  { key: 'profile', label: 'Profile', icon: User, path: '/profile' },
];

const MobileBottomNavigation = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isExploreActive =
    pathname === '/businesses' || pathname.startsWith('/business/');

  const NavItem = ({ item }: { item: (typeof items)[number] }) => {
    const active = pathname === item.path;
    const Icon = item.icon;
    return (
      <button
        onClick={() => navigate(item.path)}
        aria-label={item.label}
        aria-current={active ? 'page' : undefined}
        className="flex-1 min-w-[44px] min-h-[44px] flex flex-col items-center justify-center gap-1 transition-transform duration-150 active:scale-95"
      >
        <Icon
          className={cn(
            'w-[22px] h-[22px] transition-colors',
            active ? 'text-purple-600' : 'text-gray-500'
          )}
          strokeWidth={active ? 2.4 : 2}
          fill={active && item.key === 'saved' ? 'currentColor' : 'none'}
        />
        <span
          className={cn(
            'text-[11px] font-bricolage font-medium transition-colors',
            active ? 'text-purple-600' : 'text-gray-500'
          )}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-[480px] bg-white rounded-t-[26px] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] overflow-visible"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-end justify-around px-2 pt-2 pb-2">
        <NavItem item={items[0]} />

        {/* Explore — primary */}
        <button
          onClick={() => navigate('/businesses')}
          aria-label="Explore"
          aria-current={isExploreActive ? 'page' : undefined}
          className="flex-1 min-w-[44px] flex flex-col items-center justify-end gap-1 -mt-7 transition-transform duration-150 active:scale-95"
        >
          <span
            className={cn(
              'w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center ring-4 ring-white transition-shadow',
              isExploreActive
                ? 'shadow-lg shadow-purple-500/40'
                : 'shadow-md shadow-purple-500/20'
            )}
          >
            <Compass className="w-7 h-7 text-white" strokeWidth={2.2} />
          </span>
          <span className="text-[11px] font-bricolage font-semibold text-purple-600">
            Explore
          </span>
        </button>

        <NavItem item={items[1]} />
        <NavItem item={items[2]} />
      </div>
    </nav>
  );
};

export default MobileBottomNavigation;
