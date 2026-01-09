import { ArrowLeft } from 'lucide-react';
import { Product } from '../types';
import { useEffect, useRef } from 'react';

interface ProductARProps {
  product: Product;
  onBack: () => void;
}

export default function ProductAR({ product, onBack }: ProductARProps) {
  const viewerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.3.0/model-viewer.min.js';
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const modelUrl = product.model_url || 'https://modelviewer.dev/shared-assets/models/Astronaut.glb';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#5D4037] hover:text-[#4E342E] mb-6 font-semibold"
      >
        <ArrowLeft size={20} />
        Back to Catalog
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 bg-[#5D4037] text-white">
          <h2 className="text-3xl font-bold mb-2">{product.name}</h2>
          <p className="text-gray-200">{product.description}</p>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <model-viewer
              ref={viewerRef}
              src={modelUrl}
              alt={product.name}
              ar
              ar-modes="webxr scene-viewer quick-look"
              camera-controls
              shadow-intensity="1"
              style={{
                width: '100%',
                height: '600px',
                backgroundColor: '#f5f5dc'
              }}
              className="rounded-lg"
            >
              <button
                slot="ar-button"
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-[#5D4037] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#4E342E] transition shadow-lg"
              >
                View in Your Space (AR)
              </button>
            </model-viewer>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl font-bold text-[#5D4037] mb-3">Product Details</h3>
              <div className="space-y-2 text-gray-700">
                <p><span className="font-semibold">Category:</span> {product.category}</p>
                <p><span className="font-semibold">Price:</span> Rp {product.price.toLocaleString('id-ID')}</p>
                <p><span className="font-semibold">Stock:</span> {product.stock} units</p>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#5D4037] mb-3">How to Use AR</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Click the "View in Your Space" button</li>
                <li>Grant camera permission on your device</li>
                <li>Point your camera at the floor</li>
                <li>Move around to see the furniture from all angles</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
