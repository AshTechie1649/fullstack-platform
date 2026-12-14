import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  ClipboardCheck,
  CreditCard,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { selectCartItems, selectCartTotals, clearCart } from '../cart';
import { selectIsAuthenticated, selectCurrentUser } from '../auth';
import { useCreateOrderMutation } from './ordersApiSlice';

const STEPS = [
  { id: 1, label: 'Shipping Address', icon: MapPin },
  { id: 2, label: 'Order Summary', icon: ClipboardCheck },
  { id: 3, label: 'Payment & Confirm', icon: CreditCard },
];

export function CheckoutView({ onOpenAuth }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  const [step, setStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState({
    street: '742 Evergreen Terrace',
    city: 'Seattle',
    postalCode: '98101',
    country: 'United States',
  });
  const [cardLast4] = useState('4242');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [createOrder, { isLoading: isPlacingOrder }] = useCreateOrderMutation();

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-8 text-center shadow-xl">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Order Confirmed!</h1>
          <p className="text-sm text-slate-400 mt-2">
            Thank you{user?.name ? `, ${user.name}` : ''}. Inventory has been atomically reserved and your receipt is recorded.
          </p>

          <div className="mt-6 p-4 rounded-xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Order ID:</span>
              <span className="font-mono text-emerald-400">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <span className="uppercase font-semibold text-slate-200">{confirmedOrder.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Charged:</span>
              <span className="font-bold text-slate-100">${confirmedOrder.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Destination:</span>
              <span className="text-slate-200">
                {confirmedOrder.shippingAddress.street}, {confirmedOrder.shippingAddress.city}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-6 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-300 font-medium">Your cart is currently empty.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setErrorMsg('');

    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }

    try {
      const payload = {
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress,
      };

      const res = await createOrder(payload).unwrap();
      setConfirmedOrder(res.data.order);
      dispatch(clearCart());
    } catch (err) {
      setErrorMsg(err?.data?.message || 'Unable to complete order. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-100 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Storefront</span>
      </button>

      {/* Stepper Header */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const isActive = step === s.id;
          const isCompleted = step > s.id;
          return (
            <div
              key={s.id}
              className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                isActive
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                  : isCompleted
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-slate-900/50 border-slate-800 text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold truncate">
                {s.id}. {s.label}
              </span>
            </div>
          );
        })}
      </div>

      {!isAuthenticated && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
          <div className="text-xs text-amber-200">
            <strong>Authentication Required:</strong> Sign in before submitting your order. Your cart items will remain preserved.
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs shrink-0 cursor-pointer"
          >
            Sign In Now
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Step Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          {step === 1 && (
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <h2 className="text-lg font-bold text-slate-100">1. Shipping Destination</h2>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={shippingAddress.street}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, street: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">City</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={shippingAddress.city}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Postal Code</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Country</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={shippingAddress.country}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, country: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Review</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-100">2. Review Items & Address</h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-emerald-400 hover:underline cursor-pointer"
                >
                  Edit Address
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                <span className="text-slate-500 block mb-1">Shipping To:</span>
                {shippingAddress.street}, {shippingAddress.city}, {shippingAddress.postalCode},{' '}
                {shippingAddress.country}
              </div>

              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-100">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-200">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-100">3. Simulated Payment Method</h2>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-100">
                      Sandbox Visa ending in •••• {cardLast4}
                    </p>
                    <p className="text-xs text-slate-500">
                      Protected by silent JWT refresh & atomic stock lock
                    </p>
                  </div>
                </div>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isPlacingOrder}
                  onClick={handlePlaceOrder}
                  className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
                >
                  {isPlacingOrder
                    ? 'Processing Order...'
                    : `Place Order ($${totals.total})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Totals Sidebar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-fit space-y-3 text-sm">
          <h3 className="font-bold text-slate-100 pb-2 border-b border-slate-800">
            Order Summary
          </h3>
          <div className="flex justify-between text-slate-400">
            <span>Subtotal</span>
            <span>${totals.subtotal}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Estimated Tax (8%)</span>
            <span>${totals.tax}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Shipping</span>
            <span>{Number(totals.shipping) === 0 ? 'FREE' : `$${totals.shipping}`}</span>
          </div>
          <div className="pt-3 border-t border-slate-800 flex justify-between text-base font-bold text-slate-100">
            <span>Total</span>
            <span className="text-emerald-400">${totals.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
