export interface ChemistryChemical {
  id: string
  name: string
  formula: string
  symbol: string
  color: string
  hazard: 'low' | 'medium' | 'high'
}

export interface ChemistryApparatus {
  id: string
  name: string
  symbol: string
  use: string
}

// Add more entries here as the catalog grows. The UI is built to search large lists.
export const CHEMISTRY_CHEMICALS: ChemistryChemical[] = [
  { id: 'water', name: 'Water', formula: 'H2O', symbol: '💧', color: '#7dd3fc', hazard: 'low' },
  { id: 'sodium-chloride', name: 'Sodium Chloride', formula: 'NaCl', symbol: '🧂', color: '#e2e8f0', hazard: 'low' },
  { id: 'hydrochloric-acid', name: 'Hydrochloric Acid', formula: 'HCl', symbol: '🧪', color: '#fef08a', hazard: 'high' },
  { id: 'sodium-hydroxide', name: 'Sodium Hydroxide', formula: 'NaOH', symbol: '⚗️', color: '#bfdbfe', hazard: 'high' },
  { id: 'copper-sulfate', name: 'Copper Sulfate', formula: 'CuSO4', symbol: '🔷', color: '#2563eb', hazard: 'medium' },
  { id: 'ethanol', name: 'Ethanol', formula: 'C2H5OH', symbol: '🔥', color: '#f8fafc', hazard: 'medium' },
  { id: 'ammonia', name: 'Ammonia', formula: 'NH3', symbol: '🟡', color: '#fde68a', hazard: 'medium' },
  { id: 'sulfuric-acid', name: 'Sulfuric Acid', formula: 'H2SO4', symbol: '☣️', color: '#fef3c7', hazard: 'high' },
  { id: 'potassium-permanganate', name: 'Potassium Permanganate', formula: 'KMnO4', symbol: '🟣', color: '#7e22ce', hazard: 'medium' },
  { id: 'hydrogen-peroxide', name: 'Hydrogen Peroxide', formula: 'H2O2', symbol: '⚪', color: '#eff6ff', hazard: 'medium' },
]

export const CHEMISTRY_APPARATUS: ChemistryApparatus[] = [
  { id: 'beaker', name: 'Beaker', symbol: '🥛', use: 'Mix and heat liquids' },
  { id: 'test-tube', name: 'Test Tube', symbol: '🧪', use: 'Small reactions' },
  { id: 'dropper', name: 'Dropper', symbol: '💧', use: 'Move drops between containers' },
  { id: 'burette', name: 'Burette', symbol: '📏', use: 'Precise titration flow' },
  { id: 'flask', name: 'Conical Flask', symbol: '⚗️', use: 'Swirl and react solutions' },
  { id: 'burner', name: 'Bunsen Burner', symbol: '🔥', use: 'Controlled heating' },
  { id: 'funnel', name: 'Funnel', symbol: '🔻', use: 'Transfer or filter liquids' },
  { id: 'pipette', name: 'Pipette', symbol: '💉', use: 'Measure tiny volumes' },
  { id: 'thermometer', name: 'Thermometer', symbol: '🌡️', use: 'Read solution temperature' },
  { id: 'petri-dish', name: 'Petri Dish', symbol: '🧫', use: 'Observe samples' },
]
