'use client';

import React, { useState } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { useLocaleCurrency } from '@/components/providers/LocaleCurrencyProvider';
import { STORE_PRODUCTS } from '@/lib/storeData';
import { X, ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, Truck, Sparkles } from 'lucide-react';
import Link from 'next/link';

const FREE_SHIPPING_THRESHOLD = 1500;

export function CartDrawer() {
  const { cart, isOpen, setIsOpen, addItem, removeItem, updateQuantity, applyCoupon, removeCoupon } = useCart();
  const { formatPrice } = useLocaleCurrency();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const netSubtotal = Math.max(0, cart.subtotal - cart.discount);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - netSubtotal);
  const progressPct = Math.min(100, Math.round((netSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  // Cross-sell: recomendar accesorio/libro económico que no esté ya en el carrito
  const inCartProductIds = new Set(cart.items.map((i) => i.productId));
  const upsellCandidates = STORE_PRODUCTS.filter(
    (p) => !inCartProductIds.has(p.id) && p.price >= 150 && p.price <= 650 && p.variants && p.variants.length > 0
  ).slice(0, 2);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCoupon(couponInput);
    if (res.success) {
      setCouponMsg({ type: 'success', text: res.message || 'Cupón aplicado' });
      setCouponInput('');
    } else {
      setCouponMsg({ type: 'error', text: res.error || 'Cupón no válido' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-[#0F1D30]/80 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#172B46] border-l border-[#233F65] text-[#FAF8F2] flex flex-col shadow-2xl">

          {/* Header */}
          <div className="p-4 border-b border-[#233F65] flex items-center justify-between bg-[#0F1D30]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#C5A46D]" />
              <h2 className="font-serif-editorial text-lg font-bold text-white">Tu Carrito</h2>
              <span className="text-xs bg-[#1C3454] border border-[#233F65] px-2 py-0.5 rounded text-[#FAF8F2] font-bold">
                {cart.items.reduce((acc, i) => acc + i.quantity, 0)} ítems
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar carrito"
              className="p-1 text-[#C4CBD4] hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="p-3.5 bg-[#0F1D30]/70 border-b border-[#233F65] text-xs">
            <div className="flex items-center gap-2 mb-1.5 text-[#FAF8F2] font-medium">
              <Truck className="w-4 h-4 text-[#C5A46D] shrink-0" />
              {remainingForFreeShipping <= 0 && cart.items.length > 0 ? (
                <span className="text-emerald-400 font-bold">
                  ¡Felicidades! Desbloqueaste Envío Estándar Gratis
                </span>
              ) : (
                <span>
                  Agrega <strong className="text-[#C5A46D]">{formatPrice(remainingForFreeShipping || FREE_SHIPPING_THRESHOLD)}</strong> más para <strong>ENVÍO GRATIS</strong>
                </span>
              )}
            </div>
            <div className="w-full bg-[#1C3454] h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  remainingForFreeShipping <= 0 && cart.items.length > 0 ? 'bg-emerald-500' : 'bg-[#C5A46D]'
                }`}
                style={{ width: `${cart.items.length === 0 ? 0 : progressPct}%` }}
              />
            </div>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.items.length === 0 ? (
              <div className="text-center py-14 space-y-4">
                <ShoppingBag className="w-12 h-12 text-[#233F65] mx-auto" />
                <div className="space-y-1">
                  <p className="text-white font-semibold">Tu carrito está vacío</p>
                  <p className="text-xs text-[#9CA3AF]">
                    Equípate con tableros, relojes FIDE y bibliografía avalada por el MI.
                  </p>
                </div>
                <Link
                  href="/tienda"
                  onClick={() => setIsOpen(false)}
                  className="btn-dorado inline-flex text-xs uppercase font-bold px-5 py-2.5"
                >
                  Explorar Tienda Oficial
                </Link>
              </div>
            ) : (
              <>
                {cart.items.map((item) => (
                  <div key={item.variantId} className="flex gap-3 p-3 bg-[#0F1D30] rounded-xl border border-[#233F65]">
                    <div className="w-16 h-16 bg-[#172B46] rounded-lg overflow-hidden shrink-0 border border-[#233F65]">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <h4 className="text-xs font-semibold text-white line-clamp-1">{item.name}</h4>
                        <p className="text-[11px] text-[#9CA3AF] truncate">{item.variantName}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-[#233F65] rounded-lg bg-[#172B46]">
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            aria-label="Reducir cantidad"
                            className="p-1.5 hover:text-[#C5A46D] transition text-[#C4CBD4] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-white">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            aria-label="Aumentar cantidad"
                            className="p-1.5 hover:text-[#C5A46D] transition text-[#C4CBD4] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-[#C5A46D] block">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                          <button
                            onClick={() => removeItem(item.variantId)}
                            aria-label="Eliminar producto"
                            className="inline-flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300 mt-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Quitar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Smart Cross-Sell dentro del carrito */}
                {upsellCandidates.length > 0 && remainingForFreeShipping > 0 && (
                  <div className="pt-3 border-t border-[#233F65] space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Completa tu pedido y acércate al envío gratis
                    </p>
                    <div className="space-y-2">
                      {upsellCandidates.map((prod) => {
                        const firstVar = prod.variants![0];
                        return (
                          <div
                            key={prod.id}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#0F1D30]/80 border border-[#233F65] hover:border-[#C5A46D]/60 transition"
                          >
                            <img
                              src={prod.images?.[0]?.url || '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg'}
                              alt={prod.name}
                              className="w-11 h-11 rounded-lg object-cover border border-[#233F65] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-semibold text-white line-clamp-1">{prod.name}</p>
                              <p className="text-[11px] font-bold text-[#C5A46D]">{formatPrice(prod.price)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                addItem({
                                  productId: prod.id,
                                  variantId: firstVar.id,
                                  sku: firstVar.sku,
                                  name: prod.name,
                                  variantName: firstVar.name,
                                  price: firstVar.price,
                                  image: prod.images?.[0]?.url || '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg',
                                  quantity: 1,
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-[10px] font-extrabold uppercase shrink-0 cursor-pointer transition"
                            >
                              + Agregar
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          {cart.items.length > 0 && (
            <div className="p-4 border-t border-[#233F65] bg-[#0F1D30] space-y-3">
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#9CA3AF]" />
                  <input
                    type="text"
                    placeholder="Código de cupón"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 bg-[#172B46] border border-[#233F65] rounded-lg text-xs text-white uppercase focus:border-[#C5A46D] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#1C3454] hover:bg-[#233F65] border border-[#233F65] text-xs px-3 py-1.5 rounded-lg font-semibold text-white transition cursor-pointer"
                >
                  Aplicar
                </button>
              </form>

              {cart.appliedCoupon && (
                <div className="flex justify-between items-center text-xs bg-emerald-950/60 border border-emerald-700/60 p-2 rounded-lg text-emerald-300">
                  <span>Cupón <strong>{cart.appliedCoupon}</strong> activo</span>
                  <button onClick={removeCoupon} className="text-xs underline cursor-pointer">Quitar</button>
                </div>
              )}

              {couponMsg && (
                <p className={`text-[11px] font-semibold ${couponMsg.type === 'success' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {couponMsg.text}
                </p>
              )}

              <div className="space-y-1 text-xs pt-2 border-t border-[#1C3454]">
                <div className="flex justify-between text-[#C4CBD4]">
                  <span>Subtotal</span><span>{formatPrice(cart.subtotal)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Descuento</span><span>-{formatPrice(cart.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#C4CBD4]">
                  <span>Envío estimado</span>
                  <span className={cart.shipping === 0 ? 'text-emerald-400 font-bold' : ''}>
                    {cart.shipping === 0 ? '¡GRATIS!' : formatPrice(cart.shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-[#1C3454]">
                  <span>Total</span><span className="text-[#C5A46D]">{formatPrice(cart.total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  href="/carrito"
                  onClick={() => setIsOpen(false)}
                  className="btn-navy-outline text-xs text-center py-2.5"
                >
                  Ver Carrito
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="btn-dorado text-xs text-center py-2.5 uppercase font-extrabold"
                >
                  Pagar Ahora <ArrowRight className="w-3.5 h-3.5 inline" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
