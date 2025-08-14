"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import html2canvas from "html2canvas";
import ImageUpload from "./components/ImageUpload";
import ColorPalette from "./components/ColorPalette";
import Toast from "./components/Toast";

interface ColorPalette {
  hex: string;
  rgb: [number, number, number];
  population: number;
}

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [colorPalette, setColorPalette] = useState<ColorPalette[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    isVisible: boolean;
  }>({
    message: "",
    type: "info",
    isVisible: false,
  });
  const paletteRef = useRef<HTMLDivElement>(null);
  const hiddenPaletteRef = useRef<HTMLDivElement>(null);

  const handleImageSelect = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageUrl = e.target?.result as string;
      setSelectedImage(imageUrl);
      setIsLoading(true);
      
      try {
        const palette = await extractColors(imageUrl);
        setColorPalette(palette);
        showToast("Color palette extracted successfully!", "success");
      } catch (error) {
        console.error("Error extracting colors:", error);
        showToast("Failed to extract colors from image", "error");
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const extractColors = async (imageUrl: string): Promise<ColorPalette[]> => {
    return new Promise(async (resolve, reject) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = async () => {
        try {
          const { Vibrant } = await import("node-vibrant/browser");
          const vibrant = new Vibrant(img);
          const palette = await vibrant.getPalette();
          
          const colors: ColorPalette[] = [];
          
          if (palette.Vibrant && palette.Vibrant.hex) colors.push({
            hex: palette.Vibrant.hex,
            rgb: palette.Vibrant.rgb,
            population: palette.Vibrant.population
          });
          
          if (palette.Muted && palette.Muted.hex) colors.push({
            hex: palette.Muted.hex,
            rgb: palette.Muted.rgb,
            population: palette.Muted.population
          });
          
          if (palette.DarkVibrant && palette.DarkVibrant.hex) colors.push({
            hex: palette.DarkVibrant.hex,
            rgb: palette.DarkVibrant.rgb,
            population: palette.DarkVibrant.population
          });
          
          if (palette.DarkMuted && palette.DarkMuted.hex) colors.push({
            hex: palette.DarkMuted.hex,
            rgb: palette.DarkMuted.rgb,
            population: palette.DarkMuted.population
          });
          
          if (palette.LightVibrant && palette.LightVibrant.hex) colors.push({
            hex: palette.LightVibrant.hex,
            rgb: palette.LightVibrant.rgb,
            population: palette.LightVibrant.population
          });
          
          if (palette.LightMuted && palette.LightMuted.hex) colors.push({
            hex: palette.LightMuted.hex,
            rgb: palette.LightMuted.rgb,
            population: palette.LightMuted.population
          });

          // Sort by population and take top 5
          const sortedColors = colors
            .sort((a, b) => b.population - a.population)
            .slice(0, 5);

          resolve(sortedColors);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = reject;
      img.src = imageUrl;
    });
  };

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type, isVisible: true });
    setTimeout(() => setToast(prev => ({ ...prev, isVisible: false })), 3000);
  };

  const copyToClipboard = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedColor(hex);
      showToast("HEX code copied to clipboard!", "success");
      setTimeout(() => setCopiedColor(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      showToast("Failed to copy HEX code", "error");
    }
  };

  const downloadPalette = async () => {
    if (!hiddenPaletteRef.current) return;
    try {
      const canvas = await html2canvas(hiddenPaletteRef.current, {
        backgroundColor: '#fff',
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = "colorsift-palette.png";
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error("Failed to download palette:", error);
    }
  };

  const resetApp = () => {
    setSelectedImage(null);
    setColorPalette([]);
    setCopiedColor(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            ColorSift
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Extract beautiful color palettes from your images with just one click
          </p>
        </motion.div>

        {/* Upload Section */}
        <ImageUpload onImageSelect={handleImageSelect} isLoading={isLoading} />

        {/* Image Preview */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="max-w-2xl mx-auto mb-8"
            >
              <div className="relative w-full h-64 flex items-center justify-center rounded-lg overflow-hidden">
                {/* Blurred background */}
                <img
                  src={selectedImage}
                  alt="Background preview"
                  className="absolute inset-0 w-full h-full object-cover blur-lg scale-110 brightness-75"
                  style={{ zIndex: 0 }}
                  aria-hidden="true"
                />
                {/* Foreground image */}
                <img
                  src={selectedImage}
                  alt="Uploaded preview"
                  className="relative max-h-full max-w-full rounded-lg shadow-2xl"
                  style={{
                    zIndex: 1,
                    boxShadow: "0 8px 32px 0 rgba(0,0,0,0.35), 0 1.5px 8px 0 rgba(0,0,0,0.15)"
                  }}
                />
                {isLoading && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center z-10">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Color Palette */}
        <AnimatePresence>
          {colorPalette.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto"
            >
              <div ref={paletteRef}>
                <ColorPalette 
                  colors={colorPalette}
                  onCopyColor={copyToClipboard}
                  copiedColor={copiedColor}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 justify-center mt-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadPalette}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  📥 Download Palette
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetApp}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  🔄 Start Over
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Hidden palette for download (pure HEX, no Tailwind) */}
        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          <div ref={hiddenPaletteRef} style={{ background: '#fff', padding: 24, borderRadius: 16, boxShadow: '0 2px 8px #0001', width: 600, display: colorPalette.length > 0 ? 'block' : 'none' }}>
            <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
              {colorPalette.map((color) => (
                <div key={color.hex} style={{ width: 96, height: 96, borderRadius: 12, background: color.hex, border: '2px solid #eee', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                  <span style={{ background: '#fff', color: '#222', fontFamily: 'monospace', fontSize: 14, borderRadius: 4, padding: '2px 8px', marginBottom: 8, boxShadow: '0 1px 4px #0002' }}>{color.hex}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center mt-16 text-gray-400"
        >
        </motion.footer>
      </div>

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
