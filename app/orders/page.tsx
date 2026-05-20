'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  price: number;
  design_image: string | null;
}

interface Order {
  id: string;
  total_amount: number;
  status: string;
  delivery_vehicle: string;
  shipping_address: string;
  created_at: string;
  order_items: OrderItem[];
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserOrders() {
      // 1. Verify user session
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        router.push('/login');
        return;
      }

      // 2. Query orders table and perform a sub-query join on order_items automatically
      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          total_amount,
          status,
          delivery_vehicle,
          shipping_address,
          created_at,
          order_items (
            id,
            product_name,
            quantity,
            price,
            design_image
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setOrders(data as unknown as Order[]);
      }
      setLoading(false);
    }

    fetchUserOrders();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black">
        <p className="text-lg font-medium">Retrieving your order histories and cargo receipts...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Order Manifest History</h2>
            <p className="text-gray-500 text-sm mt-1">Track your print jobs and live Porter freight dispatches.</p>
          </div>
          <Link href="/" className="text-sm font-semibold border border-black px-4 py-2 rounded-lg hover:bg-black hover:text-white transition">
            Back to Store
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
            <p className="text-gray-500 text-lg mb-4">You haven't placed any custom orders yet.</p>
            <Link href="/" className="bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 transition text-sm">
              Create Your First Product
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                {/* Meta-Header bar for the order card */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <p className="text-gray-400 font-medium uppercase">Order ID</p>
                    <p className="font-mono font-bold text-gray-700 truncate mt-0.5">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-medium uppercase">Date Placed</p>
                    <p className="font-bold text-gray-700 mt-0.5">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-medium uppercase">Total Paid</p>
                    <p className="font-extrabold text-black mt-0.5 text-sm">₹{order.total_amount}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 font-medium uppercase">Transit Status</p>
                    <span className="inline-block bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider border border-blue-200 mt-0.5">
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Content area: Items listed inside this order */}
                <div className="p-6 divide-y divide-gray-100">
                  {order.order_items?.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {/* Artwork Preview Node */}
                        {item.design_image ? (
                          <div className="w-14 h-14 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center p-1 overflow-hidden flex-shrink-0">
                            <img src={item.design_image} alt="Customized Graphic" className="max-h-full max-w-full object-contain" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-xs text-gray-400">Blank</div>
                        )}
                        <div>
                          <p className="font-bold text-sm text-gray-900">{item.product_name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity} × ₹{item.price}</p>
                        </div>
                      </div>
                      <span className="font-bold text-sm">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer bar detailing Porter API dispatch information */}
                <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 text-xs text-gray-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p>
                    <span className="font-semibold text-gray-400">Logistics Carrier:</span>{' '}
                    <span className="font-medium text-black">{order.delivery_vehicle}</span>
                  </p>
                  <p className="truncate max-w-md">
                    <span className="font-semibold text-gray-400">Destination:</span>{' '}
                    <span className="text-gray-700">{order.shipping_address}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}