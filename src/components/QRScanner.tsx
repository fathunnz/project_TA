import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, X } from 'lucide-react';
import jsQR from 'jsqr';
import { supabase } from '../lib/supabase';
import { Product } from '../types';

interface QRScannerProps {
  onBack: () => void;
}

export default function QRScanner({ onBack }: QRScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setScanning(true);
        requestAnimationFrame(scanQRCode);
      }
    } catch (error) {
      alert('Camera access denied. Please enable camera permissions.');
    }
  };

  const stopScanning = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setScanning(false);
  };

  const scanQRCode = () => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        handleQRCodeScanned(code.data);
        stopScanning();
        return;
      }
    }

    requestAnimationFrame(scanQRCode);
  };

  const handleQRCodeScanned = async (qrData: string) => {
    try {
      const productId = qrData;
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .maybeSingle();

      if (data) {
        setScannedProduct(data);
      } else {
        alert('Product not found');
      }
    } catch (error) {
      alert('Error scanning QR code');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#5D4037] hover:text-[#4E342E] mb-6 font-semibold"
      >
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-[#5D4037] mb-6">QR Code Scanner</h2>
        <p className="text-gray-600 mb-6">
          Scan a product QR code to view material transparency and authenticity information.
        </p>

        {!scanning && !scannedProduct && (
          <div className="text-center py-16">
            <Camera size={64} className="mx-auto mb-4 text-[#5D4037]" />
            <button
              onClick={startScanning}
              className="bg-[#5D4037] text-white px-8 py-3 rounded-lg text-lg hover:bg-[#4E342E] transition"
            >
              Start Scanning
            </button>
          </div>
        )}

        {scanning && (
          <div className="relative">
            <video
              ref={videoRef}
              className="w-full rounded-lg"
              playsInline
            />
            <canvas ref={canvasRef} className="hidden" />
            <button
              onClick={stopScanning}
              className="absolute top-4 right-4 bg-red-600 text-white p-3 rounded-full hover:bg-red-700 transition"
            >
              <X size={24} />
            </button>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 border-4 border-[#5D4037] rounded-lg"></div>
            </div>
          </div>
        )}

        {scannedProduct && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <h3 className="text-2xl font-bold text-[#5D4037]">{scannedProduct.name}</h3>
              <button
                onClick={() => setScannedProduct(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <img
                src={scannedProduct.image_url || 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg'}
                alt={scannedProduct.name}
                className="w-full h-64 object-cover rounded-lg"
              />

              <div>
                <h4 className="font-bold text-[#5D4037] mb-3">Product Information</h4>
                <div className="space-y-2 text-gray-700">
                  <p><span className="font-semibold">Category:</span> {scannedProduct.category}</p>
                  <p><span className="font-semibold">Price:</span> Rp {scannedProduct.price.toLocaleString('id-ID')}</p>
                  <p className="text-sm">{scannedProduct.description}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#F5F5DC] p-6 rounded-lg">
              <h4 className="font-bold text-[#5D4037] mb-3">Material Transparency</h4>
              {Object.keys(scannedProduct.material_info).length > 0 ? (
                <div className="space-y-2">
                  {Object.entries(scannedProduct.material_info).map(([key, value]) => (
                    <p key={key} className="text-gray-700">
                      <span className="font-semibold capitalize">{key.replace('_', ' ')}:</span> {String(value)}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No material information available for this product.</p>
              )}
            </div>

            <button
              onClick={() => {
                setScannedProduct(null);
                startScanning();
              }}
              className="w-full bg-[#5D4037] text-white py-3 rounded-lg hover:bg-[#4E342E] transition"
            >
              Scan Another Product
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
