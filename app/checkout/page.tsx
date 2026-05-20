'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  price: number;
  weightKg: number;
  quantity: number;
  designImage: string | null; // <-- Add this missing line!
}

interface Profile {
  full_name: string;
  phone: string;
  address: string;
  pincode: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [processingOrder, setProcessingOrder] = useState(false);

  // States for user, data, and shipping
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [porterFare, setPorterFare] = useState<number>(0);
  const [deliveryVehicle, setDeliveryVehicle] = useState<string>('Porter Wheeler (Eco)');

  useEffect(() => {
    async function prepareCheckout() {
      // 1. Authenticate user session
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        router.push('/login');
        return;
      }

      // 2. Load Profile details from Supabase (for shipping address)
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, phone, address, pincode')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile(profileData as Profile);
      }

      // 3. Load items from local storage
      const items = JSON.parse(localStorage.getItem('pod_cart') || '[]');
      setCartItems(items);

      // 4. Calculate automated Porter delivery quote based on payload weight
      const totalWeight = items.reduce((acc: number, item: CartItem) => acc + item.weightKg * item.quantity, 0);
      
      // Simulated Porter API Cost Logic matching realistic parameters:
      // Base fare + price scaled by package weight
      if (totalWeight > 0) {
        if (totalWeight <= 2) {
          setPorterFare(60); // 2-Wheeler standard base
          setDeliveryVehicle('Porter 2-Wheeler (Scooter)');
        } else if (totalWeight <= 20) {
          setPorterFare(180); // 3-Wheeler / Electric standard
          setDeliveryVehicle('Porter EEeco / 3-Wheeler EV');
        } else {
          setPorterFare(350); // Tata Ace / Heavy commercial payload
          setDeliveryVehicle('Porter Tata Ace (Heavy Truck)');
        }
      }

      setLoading(false);
    }

    prepareCheckout();
  }, [router]);

  // Calculations
  const totalItemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalWeightKg = cartItems.reduce((acc, item) => acc + item.weightKg * item.quantity, 0);
  const packagingCharge = totalWeightKg > 0 ? Math.ceil(totalWeightKg) * 40 : 0;
  const grandTotal = totalItemsPrice + packagingCharge + porterFare;

  const handlePlaceOrder = async () => {
    setProcessingOrder(true);
    
    try {
      // 1. Double check user authentication session
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Authentication session missing. Please log in again.");

      // 2. Insert top-level order data into the 'orders' table
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          total_amount: grandTotal,
          delivery_vehicle: deliveryVehicle,
          shipping_address: profile?.address || 'Default Address Setup'
        })
        .select()
        .single(); // Grab the generated order id instantly

      if (orderError) throw orderError;

      // 3. Format every item in the cart to map to the 'order_items' table structure
      const itemsToInsert = cartItems.map((item) => ({
        order_id: orderData.id, // Links this item directly to the parent order
        product_id: item.productId,
        product_name: item.name,
        quantity: item.quantity,
        price: item.price,
        design_image: item.designImage // Saves their unique artwork string
      }));

      // 4. Batch insert all elements into the 'order_items' table
      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      // Success sequence
      alert(`🎉 Payment Successful via Stripe!\nYour custom design is logged in the database and Porter logistics has been dispatched.`);
      
      // Clear out customer cart post checkout transaction success
      localStorage.removeItem('pod_cart');
      router.push('/');

    } catch (error: any) {
      alert(`Database Transaction Failed: ${error.message}`);
    } finally {
      setProcessingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black">
        <p className="text-lg font-medium">Securing logistics channels and fetching delivery data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-black py-12 px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Delivery & Logistical Parameters */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Shipping Node */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 border-b border-gray-100 pb-2">1. Delivery Destination (Saved Profile)</h3>
            {profile?.address ? (
              <div className="space-y-2 text-sm">
                <p><span className="font-semibold text-gray-500">Recipient Name:</span> {profile.full_name}</p>
                <p><span className="font-semibold text-gray-500">Contact Number:</span> +91 {profile.phone}</p>
                <p><span className="font-semibold text-gray-500">Drop Address:</span> {profile.address}</p>
                <p><span className="font-semibold text-gray-500">Pincode Area:</span> {profile.pincode}</p>
                <Link href="/profile" className="text-xs text-blue-600 underline font-semibold block pt-2">
                  Edit drop address information
                </Link>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-red-500 mb-3">No verified shipping address found on your profile.</p>
                <Link href="/profile" className="bg-black text-white px-4 py-2 rounded-lg text-xs font-semibold">
                  Setup Profile Address
                </Link>
              </div>
            )}
          </div>

          {/* Porter Allocation Status */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 border-b border-gray-100 pb-2">2. Live Porter Logistics Allocation</h3>
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div>
                <p className="font-bold text-sm text-black">{deliveryVehicle}</p>
                <p className="text-xs text-gray-400 mt-0.5">Assigned dynamic configuration based on {totalWeightKg.toFixed(2)} kg payload weight.</p>
              </div>
              <span className="font-mono text-base font-black text-green-700">₹{porterFare}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Financial Breakdown & Payment triggers */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm h-fit sticky top-6">
          <h3 className="text-lg font-bold mb-4 border-b border-gray-100 pb-2">Final Checkout Breakdown</h3>
          
          <div className="space-y-3 text-sm text-gray-600 mb-6">
            <div className="flex justify-between">
              <span>Items Total ({cartItems.reduce((a,c) => a + c.quantity, 0)} units):</span>
              <span className="font-semibold text-black">₹{totalItemsPrice}</span>
            </div>
            <div className="flex justify-between">
              <span>Packaging & Prep:</span>
              <span className="font-semibold text-black">₹{packagingCharge}</span>
            </div>
            <div className="flex justify-between">
              <span>Porter Transport Fare:</span>
              <span className="font-semibold text-black">₹{porterFare}</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3">
              <span>Total Cargo Mass:</span>
              <span className="font-mono font-medium text-black">{totalWeightKg.toFixed(2)} kg</span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4 mb-6 flex justify-between items-baseline">
            <span className="font-bold text-base">Grand Total:</span>
            <span className="text-2xl font-black text-black">₹{grandTotal}</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={processingOrder || !profile?.address || cartItems.length === 0}
            className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {processingOrder ? 'Processing via Stripe...' : 'Pay with Stripe Gateway'}
          </button>
        </div>

      </div>
    </div>
  );
}