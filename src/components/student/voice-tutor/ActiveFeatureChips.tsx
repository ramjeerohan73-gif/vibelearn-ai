import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export interface ActiveFeature {
  id: string
  name: string
  icon: string
}

const STORAGE_KEY = 'activeVoiceTutorFeatures'

interface ActiveFeatureChipsProps {
  onFeatureToggle?: (featureId: string, isActive: boolean) => void
}

export function ActiveFeatureChips({ onFeatureToggle }: ActiveFeatureChipsProps) {
  const [activeFeatures, setActiveFeatures] = useState<ActiveFeature[]>([])

  // Load active features from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        setActiveFeatures(parsed)
      }
    } catch (error) {
      console.error('Failed to load active features:', error)
    }
  }, [])

  // Save to localStorage whenever activeFeatures changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activeFeatures))
    } catch (error) {
      console.error('Failed to save active features:', error)
    }
  }, [activeFeatures])

  const addFeature = (feature: ActiveFeature) => {
    setActiveFeatures((prev) => {
      // Prevent duplicates
      if (prev.some((f) => f.id === feature.id)) {
        return prev
      }
      
      // Curriculum exclusivity: only one curriculum can be active
      const isCurriculum = feature.id.toLowerCase().includes('curriculum') || 
                          feature.id.toLowerCase().includes('board') ||
                          feature.name.toLowerCase().includes('curriculum') ||
                          feature.name.toLowerCase().includes('board')
      
      if (isCurriculum) {
        // Remove any existing curriculum features
        const filtered = prev.filter((f) => 
          !f.id.toLowerCase().includes('curriculum') && 
          !f.id.toLowerCase().includes('board') &&
          !f.name.toLowerCase().includes('curriculum') &&
          !f.name.toLowerCase().includes('board')
        )
        return [...filtered, feature]
      }
      
      return [...prev, feature]
    })
    onFeatureToggle?.(feature.id, true)
  }

  const removeFeature = (featureId: string) => {
    setActiveFeatures((prev) => prev.filter((f) => f.id !== featureId))
    onFeatureToggle?.(featureId, false)
  }

  const clearAllFeatures = () => {
    setActiveFeatures([])
  }

  // Expose functions for external use
  useEffect(() => {
    // Attach to window for external access (temporary solution)
    ;(window as any).activeFeatureChips = {
      addFeature,
      removeFeature,
      clearAllFeatures,
      getActiveFeatures: () => activeFeatures
    }
  }, [activeFeatures])

  if (activeFeatures.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-2 justify-center mt-4">
      <AnimatePresence mode="popLayout">
        {activeFeatures.map((feature) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#A855F7]/20 border border-[#00D4FF]/40 text-sm font-medium text-white shadow-lg shadow-[#00D4FF]/20"
          >
            <span className="text-base">{feature.icon}</span>
            <span className="text-xs text-white/90">{feature.name}</span>
            <button
              onClick={() => removeFeature(feature.id)}
              className="ml-1 flex items-center justify-center w-4 h-4 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              aria-label={`Remove ${feature.name}`}
            >
              <X className="w-3 h-3 text-white" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
