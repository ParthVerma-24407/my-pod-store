'use client';

import { useState } from 'react';
import Link from 'next/link';

const PRODUCTS = [
  {
    id: 'classic-tshirt',
    name: 'Classic Cotton T-Shirt',
    category: 'Apparel',
    price: 499,
    weightKg: 0.2,
    image: '/blank-tshirt.png',
    description: '100% premium combed cotton, perfect for vibrant custom prints.',
  },
  {
    id: 'premium-hoodie',
    name: 'Unisex Cozy Hoodie',
    category: 'Apparel',
    price: 1299,
    weightKg: 0.6,
    image:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&q=80',
    description:
      'Heavyweight fleece hoodie designed to keep designs sharp and crisp.',
  },
  {
    id: 'ceramic-mug',
    name: 'Glossy Ceramic Mug (11oz)',
    category: 'Drinkware',
    price: 299,
    weightKg: 0.35,
    image:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80',
    description:
      'Microwave and dishwasher safe white mug with a high-gloss finish.',
  },
  {
    id: 'canvas-tote',
    name: 'Eco-Friendly Canvas Tote',
    category: 'Accessories',
    price: 199,
    weightKg: 0.15,
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&q=80',
    description:
      'Durable structured canvas bag with reinforced shoulder straps.',
  },
];

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const normalizeText = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[-_]/g, ' ')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const filteredProducts = PRODUCTS.filter((product) => {
  const normalizedSearch = normalizeText(searchTerm);

  const searchableText = normalizeText(
    `${product.name} ${product.description} ${product.category}`
  );

  const matchesSearch =
    normalizedSearch === '' ||
    searchableText.includes(normalizedSearch);

  const matchesCategory =
    selectedCategory === 'All' || product.category === selectedCategory;

  return matchesSearch && matchesCategory;
});

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-5xl font-extrabold tracking-tight mb-4">
            Pick Your Base Product
          </h1>

          <p className="text-gray-500 text-lg">
            Select a premium blank product, upload your artwork, and start
            designing with ease.
          </p>

          {/* Search */}
          <div className="mt-8">
            <input
              type="text"
              placeholder="Search products (e.g. T-shirt, Mug)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full max-w-2xl px-6 py-4 border border-gray-300 rounded-full shadow-sm bg-white text-base focus:ring-2 focus:ring-black focus:outline-none"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex justify-center flex-wrap gap-3 mb-14">
          {['All', 'Apparel', 'Drinkware', 'Accessories'].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition ${
                selectedCategory === category
                  ? 'bg-black text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              No products match your search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col"
              >
                {/* Product Image */}
                <div className="h-64 bg-gray-100 flex items-center justify-center p-6 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain transition duration-300 hover:scale-105"
                  />
                </div>

                {/* Product Details */}
                <div className="p-5 flex flex-col flex-grow">
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2">
                    {product.category} • {product.weightKg} kg
                  </span>

                  <h2 className="text-lg font-bold mb-2">
                    {product.name}
                  </h2>

                  <p className="text-sm text-gray-500 mb-5 flex-grow">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-extrabold">
                      ₹{product.price}
                    </span>

                    <Link
                      href={`/studio/${product.id}`}
                      className="bg-black text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-800 transition"
                    >
                      Design
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}