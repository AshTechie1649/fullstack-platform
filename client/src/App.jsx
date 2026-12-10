import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  useRefreshMutation,
  selectCurrentUser,
  selectIsAuthenticated,
  selectIsAuthInitializing,
} from './features/auth';

function App() {
  const hasAttemptedRefresh = useRef(false);
  const [refresh] = useRefreshMutation();

  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitializing = useSelector(selectIsAuthInitializing);

  useEffect(() => {
    if (!hasAttemptedRefresh.current) {
      hasAttemptedRefresh.current = true;
      refresh();
    }
  }, [refresh]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <p className="text-sm font-medium tracking-wide animate-pulse">
          Restoring secure session...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-emerald-400">
          Full-Stack Platform — Client Architecture Active
        </h1>
        <p className="mt-2 text-slate-400 text-sm">
          Vite + React + Tailwind CSS + Redux Toolkit + RTK Query configured.
        </p>

        <div className="mt-6 p-4 rounded-lg bg-slate-950 border border-slate-800 text-sm space-y-2">
          <div>
            <span className="text-slate-400">Auth State: </span>
            <span className={isAuthenticated ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
              {isAuthenticated ? 'Authenticated (In-Memory Token Active)' : 'Guest Session'}
            </span>
          </div>
          <div>
            <span className="text-slate-400">Active User: </span>
            <span className="text-slate-200">{user ? `${user.name} (${user.role})` : 'None'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
