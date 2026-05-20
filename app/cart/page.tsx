'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  price: number;
  weightKg: number;
  image: string;
  designImage: string | null;
  quantity: number;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load items from local storage on component render
  useEffect(() => {
    const items = JSON.parse(localStorage.getItem('pod_cart') || '[]');
    setCartItems(items);
    setLoading(false);
  }, []);

  // Update item quantities
  const updateQuantity = (cartItemId: string, delta: number) => {
    const updated = cartItems.map((item) => {
      if (item.cartItemId === cartItemId) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: newQty < 1 ? 1 : newQty };
      }
      return item;
    });
    setCartItems(updated);
    localStorage.setItem('pod_cart', JSON.stringify(updated));
  };

  // Remove item completely from cart
  const removeItem = (cartItemId: string) => {
    const filtered = cartItems.filter((item) => item.cartItemId !== cartItemId);
    setCartItems(filtered);
    localStorage.setItem('pod_cart', JSON.stringify(filtered));
  };

  // Calculations for Pricing and Porter API Payload Weight
  const totalItemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalWeightKg = cartItems.reduce((acc, item) => acc + item.weightKg * item.quantity, 0);
  const packagingCharge = totalWeightKg > 0 ? Math.ceil(totalWeightKg) * 40 : 0; // ₹40 per kg packaging fee
  const grandTotal = totalItemsPrice + packagingCharge;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black">
        <p className="text-lg font-medium">Reviewing your cart items...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-4">
          <h2 className="text-3xl font-black">Shopping Cart</h2>
          <Link href="/" className="text-sm font-semibold underline text-gray-600 hover:text-black">
            Continue Shopping
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
            <p className="text-gray-500 text-lg mb-6">Your shopping cart is currently empty.</p>
            <Link href="/" className="bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition">
              Explore Base Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* List of Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.cartItemId} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex gap-4 relative">
                  {/* Base Product Mockup Container */}
                  <div className="w-24 h-24 bg-gray-50 rounded-lg border border-gray-100 flex items-center justify-center relative overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                    {item.designImage && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img src={item.designImage} alt="Design Layer" className="w-1/3 aspect-square object-contain border border-dashed border-black/20" />
                      </div>
                    )}
                  </div>

                  {/* Item Descriptions */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-base leading-tight pr-6">{item.name}</h3>
                      <p className="text-xs text-gray-400 font-mono mt-1">Weight: {item.weightKg} kg / unit</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity Toggles */}
                      <div className="flex items-center border border-gray-300 rounded-lg bg-gray-50">
                        <button onClick={() => updateQuantity(item.cartItemId, -1)} className="px-3 py-1 font-bold text-gray-600 hover:text-black">-</button>
                        <span className="px-2 text-sm font-bold font-mono">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cartItemId, 1)} className="px-3 py-1 font-bold text-gray-600 hover:text-black">+</button>
                      </div>
                      
                      <span className="font-extrabold text-lg">₹{item.price * item.quantity}</span>
                    </div>
                  </div>

                  {/* Remove Trash Button */}
                  <button 
                    onClick={() => removeItem(item.cartItemId)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500 text-sm font-bold"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary & Weight Metrics */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm sticky top-24">
              <h3 className="text-lg font-bold mb-4 border-b border-gray-100 pb-2">Order Summary</h3>
              
              <div className="space-y-3 text-sm text-gray-600 mb-6">
                <div className="flex justify-between">
                  <span>Items Subtotal:</span>
                  <span className="font-semibold text-black">₹{totalItemsPrice}</span>
                </div>
                <div className="flex justify-between border-t border-gray-100 pt-3">
                  <span>Total Payload Weight:</span>
                  <span className="font-mono font-semibold text-black">{totalWeightKg.toFixed(2)} kg</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging Charges:</span>
                  <span className="font-semibold text-black">₹{packagingCharge}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mb-6 flex justify-between items-baseline">
                <span className="font-bold text-base">Grand Total:</span>
                <span className="text-2xl font-black text-black">₹{grandTotal}</span>
              </div>

              {/* Next step redirection button */}
              <Link
                href="/checkout"
                className="w-full block text-center bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition shadow-sm"
              >
                Proceed to Checkout
              </Link>
              
              <p className="text-[11px] text-center text-gray-400 mt-3">
                * Shipping delivery fares calculated on the next page via live Porter API connection.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}