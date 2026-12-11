import { ShoppingCart, Star, PackageCheck, AlertCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectCartItems } from '../cart';

export function ProductCardSkeleton() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col animate-pulse">
      <div className="aspect-video bg-slate-800 w-full" />
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="h-4 w-20 bg-slate-800 rounded-full" />
          <div className="h-5 w-3/4 bg-slate-800 rounded" />
          <div className="h-4 w-full bg-slate-800 rounded" />
          <div className="h-4 w-2/3 bg-slate-800 rounded" />
        </div>
        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
          <div className="h-6 w-20 bg-slate-800 rounded" />
          <div className="h-9 w-28 bg-slate-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProductCard({ product }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const productId = product.id || product._id;

  const inCartItem = cartItems.find((item) => item.id === productId);
  const inCartQty = inCartItem ? inCartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0;
  const isMaxReached = inCartQty >= product.stock;

  const handleAdd = () => {
    if (!isOutOfStock && !isMaxReached) {
      dispatch(addToCart(product));
    }
  };

  return (
    <article className="group bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl overflow-hidden flex flex-col transition-all duration-200 shadow-md hover:shadow-emerald-950/20">
      {/* Visual Header Banner */}
      <div className="aspect-video bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-5 flex flex-col justify-between relative border-b border-slate-800/80">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-amber-400 bg-slate-950/70 px-2 py-1 rounded-md">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.ratingsAverage?.toFixed(1) || '4.5'}</span>
            <span className="text-slate-500">({product.ratingsQuantity || 0})</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          {isOutOfStock ? (
            <span className="flex items-center gap-1 text-rose-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5" /> Out of Stock
            </span>
          ) : (
            <span className="flex items-center gap-1 text-slate-300">
              <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
              {product.stock} units available
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-300 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="mt-1.5 text-sm text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 block">Price</span>
            <span className="text-lg font-bold text-slate-100">
              ${Number(product.price).toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock || isMaxReached}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4" />
            {isOutOfStock
              ? 'Sold Out'
              : isMaxReached
              ? `Max (${inCartQty})`
              : inCartQty > 0
              ? `In Cart (${inCartQty})`
              : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
