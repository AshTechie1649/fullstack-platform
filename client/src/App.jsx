import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useRefreshMutation, selectIsAuthInitializing } from './features/auth';
import { Navbar } from './components/layout/Navbar';
import { ProductCatalogView } from './features/products/ProductCatalogView';
import { CartDrawer } from './features/cart/CartDrawer';

function AppShell() {
  const hasAttemptedRefresh = useRef(false);
  const [refresh] = useRefreshMutation();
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<ProductCatalogView />} />
        </Routes>
      </main>
      <CartDrawer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
