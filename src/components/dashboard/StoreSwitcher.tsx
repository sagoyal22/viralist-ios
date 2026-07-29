import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Plus, Store } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface StoreOption {
  id: string;
  business_name: string;
  logo_url?: string | null;
}

interface StoreSwitcherProps {
  stores: StoreOption[];
  activeId: string;
  canAddStore?: boolean;
}

const MAX_STORES = 3;

const StoreSwitcher = ({ stores, activeId, canAddStore = true }: StoreSwitcherProps) => {
  const navigate = useNavigate();
  const atCap = stores.length >= MAX_STORES;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-black px-3 py-1.5 rounded-full border border-gray-300 hover:border-gray-400 bg-white active:scale-95 transition-all"
          aria-label="Switch store"
        >
          <Store className="w-3.5 h-3.5" />
          Switch store
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 bg-white z-50">
        <DropdownMenuLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Your stores{canAddStore ? ` (${stores.length}/${MAX_STORES})` : ''}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {stores.map((store) => {
          const isActive = store.id === activeId;
          return (
            <DropdownMenuItem
              key={store.id}
              onClick={() => {
                if (!isActive) navigate(`/business/${store.id}/dashboard`);
              }}
              className="flex items-center gap-2.5 cursor-pointer py-2"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                {store.logo_url ? (
                  <img
                    src={store.logo_url}
                    alt={store.business_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-gray-500">
                    {store.business_name.charAt(0)}
                  </span>
                )}
              </div>
              <span className="flex-1 truncate text-sm font-medium">
                {store.business_name}
              </span>
              {isActive && <Check className="w-4 h-4 text-purple-600" />}
            </DropdownMenuItem>
          );
        })}
        {canAddStore && (
          <>
            <DropdownMenuSeparator />
            {atCap ? (
              <div className="px-2 py-2 text-xs text-gray-500">
                You've reached the 3-store limit.
              </div>
            ) : (
              <DropdownMenuItem
                onClick={() => navigate('/business-signup')}
                className="flex items-center gap-2 cursor-pointer py-2 text-purple-600 font-semibold"
              >
                <Plus className="w-4 h-4" />
                Add Store
              </DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default StoreSwitcher;
