import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectCartItems,
  selectIsCartDrawerOpen,
  selectCartTotals,
  closeCartDrawer,
  updateQuantity,
  removeFromCart,
  clearCart,
} from './cartSlice';

export function CartDrawer({ onProceedToCheckout }) {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const isOpen = useSelector(selectIsCartDrawerOpen);
  const totals = useSelector(selectCartTotals);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => dispatch(closeCartDrawer())}
        aria-hidden="true"
        className={`fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-out Panel */}
      <aside
        aria-label="Shopping Cart"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-slate-900 border-l border-slate-800 z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-slate-100">Your Cart</h2>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch(clearCart())}
                className="text-xs text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch(closeCartDrawer())}
              aria-label="Close cart"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Shipping Progress Banner */}
        {items.length > 0 && (
          <div className="px-6 py-2.5 bg-slate-950/60 border-b border-slate-800/80 text-xs text-slate-300">
            {Number(totals.freeShippingRemaining) === 0 ? (
              <span className="text-emerald-400 font-medium">
                You unlocked FREE standard shipping!
              </span>
            ) : (
              <span>
                Add <strong className="text-emerald-400">${totals.freeShippingRemaining}</strong> more for free shipping.
              </span>
            )}
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-slate-700 mb-3" />
              <p className="text-slate-300 font-medium">Your cart is empty</p>
              <p className="text-sm text-slate-500 mt-1">
                Browse the catalog and add items to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                    {item.category}
                  </span>
                  <h4 className="text-sm font-medium text-slate-100 truncate">
                    {item.name}
                  </h4>
                  <p className="text-sm font-semibold text-slate-300 mt-1">
                    ${(item.price * item.quantity).toFixed(2)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      (${item.price.toFixed(2)} ea)
                    </span>
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                      }
                      className="p-1.5 text-slate-400 hover:text-slate-100 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-semibold text-slate-100">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                      }
                      className="p-1.5 text-slate-400 hover:text-slate-100 disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => dispatch(removeFromCart(item.id))}
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="p-6 border-t border-slate-800 bg-slate-950/90 space-y-4">
            <div className="space-y-1.5 text-sm">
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
              <div className="pt-2 border-t border-slate-800 flex justify-between text-base font-bold text-slate-100">
                <span>Order Total</span>
                <span className="text-emerald-400">${totals.total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(closeCartDrawer());
                if (onProceedToCheckout) onProceedToCheckout();
              }}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
