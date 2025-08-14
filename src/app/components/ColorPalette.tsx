"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface ColorPalette {
  hex: string;
  rgb: [number, number, number];
  population: number;
}

interface ColorPaletteProps {
  colors: ColorPalette[];
  onCopyColor: (hex: string) => void;
  copiedColor: string | null;
}

export default function ColorPalette({ colors, onCopyColor, copiedColor }: ColorPaletteProps) {
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);

  const generateCSSGradient = () => {
    if (colors.length < 2) return "";
    const color1 = colors[0].hex;
    const color2 = colors[1].hex;
    return `linear-gradient(45deg, ${color1}, ${color2})`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <h2 className="text-2xl font-bold text-center mb-6 text-white">
        Extracted Color Palette
      </h2>
      
      <div className="rounded-lg p-6 shadow-lg" style={{ backgroundColor: "#fff" }}>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {colors.map((color, index) => (
            <motion.div
              key={color.hex}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="text-center cursor-pointer group relative"
              onClick={() => onCopyColor(color.hex)}
              onMouseEnter={() => setHoveredColor(color.hex)}
              onMouseLeave={() => setHoveredColor(null)}
            >
              <div
                className="w-full h-24 rounded-lg shadow-md mb-2 group-hover:scale-105 transition-transform relative overflow-hidden border border-gray-200 dark:border-gray-700 bg-transparent"
                style={{ backgroundColor: color.hex }}
              >
              </div>
              
              <p className="font-mono text-sm text-gray-700">
                {copiedColor === color.hex ? "Copied!" : color.hex}
              </p>
              
              {/* Tooltip */}
              {hoveredColor === color.hex && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-2 py-1 rounded text-xs whitespace-nowrap z-10"
                >
                  Click to copy HEX code
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* CSS Gradient Preview */}
        {colors.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mb-6"
          >
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              CSS Gradient Preview
            </h3>
            <div
              className="w-full h-16 rounded-lg shadow-md mb-2"
              style={{ background: generateCSSGradient() }}
            />
            <div className="p-3 rounded" style={{ backgroundColor: "#f3f4f6" }}>
              <code className="text-sm text-gray-800 block overflow-x-auto">
                background: {generateCSSGradient()};
              </code>
            </div>
          </motion.div>
        )}

        {/* Color Information */}
        <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: "#f8fafc" }}>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">
            Color Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Total Colors:</strong> {colors.length}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Primary Color:</strong> {colors[0]?.hex}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">
                <strong>Secondary Color:</strong> {colors[1]?.hex}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Color Diversity:</strong> {colors.length >= 3 ? "High" : "Medium"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
} 