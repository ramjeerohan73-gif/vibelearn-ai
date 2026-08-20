import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBrainGameTheme } from '../../context/BrainGameThemeContext'
import { Palette, X, Sparkles } from '../ui/icons'

export function BrainGameThemeSelector() {
  const { theme, themeConfig, setTheme, themesByCategory } = useBrainGameTheme()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Floating Theme Selector Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 backdrop-blur-xl rounded-2xl p-4 border-2 shadow-2xl group"
        style={{
          background: themeConfig.glass,
          borderColor: themeConfig.primary,
          boxShadow: `0 0 30px ${themeConfig.glow}`,
        }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 0.6 }}
      >
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <Palette className="w-6 h-6" style={{ color: themeConfig.primary }} />
        </motion.div>
        <motion.div
          className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
          style={{ background: themeConfig.primary }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [1, 0.8, 1],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.button>

      {/* Theme Selector Modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Modal Content */}
            <motion.div
              className="fixed bottom-24 right-6 z-50 w-96 max-h-[80vh] overflow-hidden rounded-3xl border-2 shadow-2xl"
              style={{
                background: themeConfig.glass,
                borderColor: themeConfig.primary,
                boxShadow: `0 0 60px ${themeConfig.glow}`,
              }}
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              transition={{ type: 'spring', duration: 0.5 }}
            >
              {/* Header */}
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6" style={{ color: themeConfig.primary }} />
                    <h2 className="text-xl font-black" style={{ color: themeConfig.primary }}>
                      Theme Selector
                    </h2>
                  </div>
                  <motion.button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/10 transition-colors"
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-5 h-5" style={{ color: themeConfig.text }} />
                  </motion.button>
                </div>
                <p className="text-sm opacity-70">Choose your premium theme</p>
              </div>

              {/* Theme Categories */}
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {Object.entries(themesByCategory).map(([category, themes]) => (
                  <div key={category} className="mb-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-3 opacity-60">
                      {category}
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {themes.map((themeOption) => (
                        <motion.button
                          key={themeOption.id}
                          onClick={() => setTheme(themeOption.id)}
                          className={`relative p-4 rounded-2xl border-2 text-left transition-all ${
                            theme === themeOption.id ? 'scale-105' : ''
                          }`}
                          style={{
                            background: themeOption.glass,
                            borderColor: theme === themeOption.id ? themeOption.primary : 'rgba(255,255,255,0.1)',
                            boxShadow: theme === themeOption.id 
                              ? `0 0 20px ${themeOption.glow}` 
                              : 'none',
                          }}
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {/* Theme Preview */}
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className="w-6 h-6 rounded-full"
                              style={{
                                background: `linear-gradient(135deg, ${themeOption.primary}, ${themeOption.secondary})`,
                                boxShadow: `0 0 10px ${themeOption.glow}`,
                              }}
                            />
                            <span className="text-sm font-bold" style={{ color: themeOption.primary }}>
                              {themeOption.name}
                            </span>
                          </div>
                          
                          {/* Color Swatches */}
                          <div className="flex gap-1">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ background: themeOption.primary }}
                            />
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ background: themeOption.secondary }}
                            />
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ background: themeOption.accent }}
                            />
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ background: themeOption.background }}
                            />
                          </div>

                          {/* Selected Indicator */}
                          {theme === themeOption.id && (
                            <motion.div
                              className="absolute top-2 right-2"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring' }}
                            >
                              <div
                                className="w-5 h-5 rounded-full flex items-center justify-center"
                                style={{ background: themeOption.primary }}
                              >
                                <span className="text-xs text-white">✓</span>
                              </div>
                            </motion.div>
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-white/10">
                <p className="text-xs text-center opacity-50">
                  Theme persists across sessions
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
