import { ShoppingCart, Layers, ShieldCheck, User, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { openCartDrawer, selectCartItemCount } from '../../features/cart';
import {
  selectCurrentUser,
  selectIsAuthenticated,
  useLogoutMutation,
} from '../../features/auth';

export function Navbar({ onOpenAuth }) {
  const dispatch = useDispatch();
  const itemCount = useSelector(selectCartItemCount);
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [logout] = useLogoutMutation();

  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
            <Layers className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="font-bold text-slate-100 tracking-tight">EnterpriseStore</span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              MERN Platform
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-200 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{user?.name}</span>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                title="Sign out"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => dispatch(openCartDrawer())}
            aria-label="Open shopping cart"
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-100 text-sm font-medium transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400" />
            <span>Cart</span>
            <span className="ml-0.5 px-2 py-0.5 text-xs font-bold rounded-full bg-emerald-500 text-slate-950">
              {itemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
