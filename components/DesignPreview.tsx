'use client';
import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function DesignPreview() {
  const [designImage, setDesignImage] = useState<string | null>(null);

  // Handle image upload
  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setDesignImage(URL.createObjectURL(file));
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  });

  return (
    <div className="flex flex-col md:flex-row gap-8 p-8 max-w-5xl mx-auto">
      
      {/* Product Preview Area */}
      <div className="relative w-full md:w-1/2 bg-gray-100 rounded-lg p-4 flex justify-center items-center h-[500px]">
        {/* Placeholder for the blank product (e.g., a white t-shirt) */}
        <img 
          src="/blank-tshirt.png" 
          alt="Blank Product" 
          className="absolute h-full object-contain"
        />
        
        {/* The user's uploaded design overlaid on top */}
        {designImage && (
          <img 
            src={designImage} 
            alt="User Design" 
            className="absolute w-1/3 z-10 top-1/3 mix-blend-multiply"
          />
        )}
      </div>

      {/* Controls & Upload Area */}
      <div className="w-full md:w-1/2 flex flex-col justify-center gap-6">
        <h2 className="text-3xl font-bold">Customize Your Product</h2>
        <p className="text-gray-600">Upload your design to see how it looks on the product.</p>

        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed p-8 text-center cursor-pointer rounded-lg transition-colors ${
            isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p className="text-blue-500">Drop the design here ...</p>
          ) : (
            <p className="text-gray-500">Drag & drop your design here, or click to select files</p>
          )}
        </div>

        <button 
          disabled={!designImage}
          className="bg-black text-white py-3 rounded-lg font-semibold disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}