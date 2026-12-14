import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useRefreshMutation, selectIsAuthInitializing } from './features/auth';
import { AuthModal } from './features/auth/AuthModal';
import { Navbar } from './components/layout/Navbar';
import { ProductCatalogView } from './features/products/ProductCatalogView';
import { CartDrawer } from './features/cart/CartDrawer';
import { CheckoutView } from './features/orders/CheckoutView';

function AppShell() {
  const navigate = useNavigate();
  const hasAttemptedRefresh = useRef(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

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
      <Navbar onOpenAuth={() => setIsAuthModalOpen(true)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<ProductCatalogView />} />
          <Route
            path="/checkout"
            element={<CheckoutView onOpenAuth={() => setIsAuthModalOpen(true)} />}
          />
        </Routes>
      </main>
      <CartDrawer onProceedToCheckout={() => navigate('/checkout')} />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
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
