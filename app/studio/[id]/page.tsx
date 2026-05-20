'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const PRODUCTS_MAP: Record<
  string,
  { name: string; price: number; weightKg: number; image: string }
> = {
  'classic-tshirt': {
    name: 'Classic Cotton T-Shirt',
    price: 499,
    weightKg: 0.2,
    image: '/blank-tshirt.png',
  },
  'premium-hoodie': {
    name: 'Unisex Cozy Hoodie',
    price: 1299,
    weightKg: 0.6,
    image:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&q=80',
  },
  'ceramic-mug': {
    name: 'Glossy Ceramic Mug (11oz)',
    price: 299,
    weightKg: 0.35,
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80',
  },
  'canvas-tote': {
    name: 'Eco-Friendly Canvas Tote',
    price: 199,
    weightKg: 0.15,
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&q=80',
  },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function StudioPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const productId = resolvedParams.id;

  const product = PRODUCTS_MAP[productId];

  const [designImage, setDesignImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-black">
        <p className="text-xl font-bold mb-4">
          Product configuration not found.
        </p>

        <Link
          href="/"
          className="bg-black text-white px-4 py-2 rounded-lg text-sm"
        >
          Return to Storefront
        </Link>
      </div>
    );
  }

  const handleFileChange = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();

      reader.onload = () => {
        setDesignImage(reader.result as string);
      };

      reader.readAsDataURL(file);
    }
  };

  const removeDesign = () => {
    setDesignImage(null);

    const fileInput = document.getElementById(
      'artwork-upload'
    ) as HTMLInputElement;

    if (fileInput) {
      fileInput.value = '';
    }
  };

  const addToCartHandler = () => {
    const existingCart = JSON.parse(localStorage.getItem('pod_cart') || '[]');

    const newItem = {
      cartItemId:
        Date.now().toString(36) +
        Math.random().toString(36).substring(2),
      productId,
      name: product.name,
      price: product.price,
      weightKg: product.weightKg,
      image: product.image,
      designImage,
      quantity: 1,
    };

    localStorage.setItem(
      'pod_cart',
      JSON.stringify([...existingCart, newItem])
    );

    window.dispatchEvent(new Event('cartUpdated'));

    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link
          href="/"
          className="text-sm font-semibold text-gray-500 hover:text-black transition"
        >
          ← Back to Catalog
        </Link>

        <span className="text-gray-300">|</span>

        <h1 className="text-lg font-bold">Design Customizer Workspace</h1>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Product Preview */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center justify-center relative min-h-[500px]">
          <div className="relative w-full max-w-[400px] aspect-square flex items-center justify-center overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="max-h-full max-w-full object-contain select-none"
            />

            {designImage && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <img
                  src={designImage}
                  alt="Custom Overlay"
                  className="w-1/3 aspect-square object-contain border border-dashed border-black/40"
                />
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Configuration Studio
          </span>

          <h2 className="text-3xl font-extrabold mt-1 mb-2">
            {product.name}
          </h2>

          <p className="text-2xl font-black text-gray-900 mb-6">
            ₹{product.price}
          </p>

          <div className="border-t border-gray-100 pt-6 mb-6">
            <span className="text-sm font-medium text-gray-500 block mb-3">
              Specifications Used for Packaging Calculations:
            </span>

            <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700 font-mono inline-block">
              Unit Base Weight: {product.weightKg} kg
            </div>
          </div>

          {/* Upload Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);

              if (e.dataTransfer.files?.[0]) {
                handleFileChange(e.dataTransfer.files[0]);
              }
            }}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition cursor-pointer mb-4 ${
              isDragging
                ? 'border-black bg-gray-50'
                : 'border-gray-300 hover:border-gray-500'
            }`}
            onClick={() =>
              document.getElementById('artwork-upload')?.click()
            }
          >
            <input
              type="file"
              id="artwork-upload"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            <p className="text-sm font-medium text-gray-700">
              {designImage
                ? '✓ Custom design added. Click to replace or remove.'
                : 'Upload a design if you want customization (optional)'}
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Supports PNG, JPG
            </p>
          </div>

          {/* Remove Design */}
          {designImage && (
            <button
              onClick={removeDesign}
              className="w-full mb-4 py-2 rounded-xl border border-red-200 text-red-600 font-medium hover:bg-red-50 transition"
            >
              Remove Design
            </button>
          )}

          {/* Add To Cart */}
          <button
            onClick={addToCartHandler}
            className="w-full bg-black text-white py-3.5 rounded-xl font-bold hover:bg-gray-800 transition"
          >
            {designImage
              ? 'Add to Cart'
              : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}