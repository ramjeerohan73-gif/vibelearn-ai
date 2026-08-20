/**
 * Topic to Image Mapper
 * Maps educational topic titles to appropriate scientific illustrations
 * Uses keyword-based matching for automatic image assignment
 */

export interface TopicImageMapping {
  keywords: string[]
  imageUrl: string
  alt: string
}

const biologyImages: TopicImageMapping[] = [
  {
    keywords: ['dna', 'genetic', 'gene', 'chromosome', 'replication', 'structure', 'rna', 'nucleotide', 'helix', 'double helix'],
    imageUrl: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=200&h=200&fit=crop',
    alt: 'DNA double helix structure'
  },
  {
    keywords: ['cell', 'organelle', 'mitochondria', 'nucleus', 'membrane', 'cytoplasm', 'ribosome', 'cell wall', 'cell division', 'mitosis', 'meiosis'],
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&h=200&fit=crop',
    alt: 'Cell structure illustration'
  },
  {
    keywords: ['heart', 'cardiovascular', 'circulatory', 'blood', 'artery', 'vein', 'blood vessel', 'pulse', 'heartbeat'],
    imageUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=200&h=200&fit=crop',
    alt: 'Human heart anatomy'
  },
  {
    keywords: ['brain', 'neuron', 'nerve', 'synapse', 'neural', 'cognitive', 'nervous system', 'spinal cord', 'axon', 'dendrite'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Human brain structure'
  },
  {
    keywords: ['plant', 'photosynthesis', 'leaf', 'chlorophyll', 'stomata', 'xylem', 'phloem', 'root', 'stem', 'flower', 'transpiration'],
    imageUrl: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=200&h=200&fit=crop',
    alt: 'Plant structure'
  },
  {
    keywords: ['lung', 'respiratory', 'breathing', 'oxygen', 'alveoli', 'diaphragm', 'trachea', 'bronchi'],
    imageUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=200&h=200&fit=crop',
    alt: 'Human lungs anatomy'
  },
  {
    keywords: ['digestive', 'stomach', 'intestine', 'liver', 'pancreas', 'digestion', 'esophagus', 'colon', 'gallbladder', 'nutrient'],
    imageUrl: 'https://images.unsplash.com/photo-1551076805-e1869033e561?w=200&h=200&fit=crop',
    alt: 'Digestive system illustration'
  },
  {
    keywords: ['immune', 'antibody', 'lymphocyte', 'white blood', 'pathogen', 'virus', 'bacteria', 'infection', 't-cell', 'b-cell', 'immunity'],
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&h=200&fit=crop',
    alt: 'Immune system cells'
  },
  {
    keywords: ['protein', 'amino acid', 'enzyme', 'hemoglobin', 'insulin', 'peptide', 'polypeptide', 'amino acid sequence'],
    imageUrl: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=200&h=200&fit=crop',
    alt: 'Protein structure'
  },
  {
    keywords: ['ecosystem', 'environment', 'habitat', 'biodiversity', 'food chain', 'food web', 'producer', 'consumer', 'decomposer'],
    imageUrl: 'https://images.unsplash.com/photo-1501854140884-074cf2b21d24?w=200&h=200&fit=crop',
    alt: 'Ecosystem illustration'
  },
  {
    keywords: ['evolution', 'fossil', 'darwin', 'natural selection', 'adaptation', 'speciation', 'extinction', 'phylogeny', 'cladogram'],
    imageUrl: 'https://images.unsplash.com/photo-1569163139599-0f4517e36f51?w=200&h=200&fit=crop',
    alt: 'Evolution and fossils'
  },
  {
    keywords: ['microscope', 'microorganism', 'bacteria', 'virus', 'microbe', 'protozoa', 'fungi', 'algae', 'microscopy'],
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&h=200&fit=crop',
    alt: 'Microscopic view'
  },
  {
    keywords: ['kidney', 'renal', 'urinary', 'bladder', 'nephron', 'filtration', 'excretion', 'urea'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Kidney anatomy'
  },
  {
    keywords: ['skeleton', 'bone', 'skeletal', 'skull', 'spine', 'rib', 'fracture', 'calcium', 'osteoporosis'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Human skeleton'
  },
  {
    keywords: ['muscle', 'muscular', 'tendon', 'ligament', 'contraction', 'fiber', 'myofibril'],
    imageUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=200&h=200&fit=crop',
    alt: 'Muscle tissue'
  },
  {
    keywords: ['eye', 'vision', 'retina', 'lens', 'cornea', 'optic nerve', 'pupil', 'iris', 'sight'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Human eye anatomy'
  },
  {
    keywords: ['ear', 'hearing', 'auditory', 'cochlea', 'eardrum', 'sound', 'balance', 'vestibular'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Human ear anatomy'
  },
  {
    keywords: ['skin', 'dermis', 'epidermis', 'hair', 'sweat', 'gland', 'melanin', 'dermatology'],
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&h=200&fit=crop',
    alt: 'Skin structure'
  },
  {
    keywords: ['hormone', 'endocrine', 'gland', 'thyroid', 'adrenal', 'pituitary', 'insulin', 'glucagon', 'metabolism'],
    imageUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=200&h=200&fit=crop',
    alt: 'Endocrine system'
  },
  {
    keywords: ['reproduction', 'reproductive', 'sperm', 'egg', 'fertilization', 'embryo', 'fetus', 'pregnancy', 'ovary', 'testis'],
    imageUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&h=200&fit=crop',
    alt: 'Reproductive system'
  }
]

const chemistryImages: TopicImageMapping[] = [
  {
    keywords: ['atom', 'atomic', 'proton', 'neutron', 'electron', 'nucleus', 'atomic number', 'atomic mass', 'isotope'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Atomic structure model'
  },
  {
    keywords: ['bond', 'ionic', 'covalent', 'metallic', 'molecule', 'chemical bond', 'valence', 'octet', 'electron sharing'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Chemical bonding illustration'
  },
  {
    keywords: ['laboratory', 'lab', 'beaker', 'flask', 'test tube', 'experiment', 'pipette', 'burette', 'chemistry equipment'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Chemistry laboratory'
  },
  {
    keywords: ['acid', 'base', 'ph', 'solution', 'titration', 'indicator', 'alkaline', 'neutralization', 'litmus'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Acid-base chemistry'
  },
  {
    keywords: ['periodic', 'element', 'table', 'metal', 'nonmetal', 'metalloid', 'group', 'period', 'atomic properties'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Periodic table elements'
  },
  {
    keywords: ['reaction', 'chemical reaction', 'equation', 'reactant', 'product', 'catalyst', 'activation energy', 'exothermic', 'endothermic'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Chemical reaction'
  },
  {
    keywords: ['matter', 'solid', 'liquid', 'gas', 'state', 'plasma', 'melting', 'freezing', 'boiling', 'condensation', 'sublimation'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'States of matter'
  },
  {
    keywords: ['organic', 'hydrocarbon', 'alkane', 'alkene', 'alkyne', 'benzene', 'aromatic', 'functional group', 'ester', 'alcohol', 'ketone'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Organic chemistry structure'
  },
  {
    keywords: ['electrochemistry', 'electrolysis', 'redox', 'oxidation', 'reduction', 'anode', 'cathode', 'electrolyte', 'galvanic cell'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Electrochemistry setup'
  },
  {
    keywords: ['polymer', 'plastic', 'macromolecule', 'monomer', 'polymerization', 'addition', 'condensation', 'nylon', 'polyester'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Polymer structure'
  },
  {
    keywords: ['solution', 'solvent', 'solute', 'concentration', 'molarity', 'dilution', 'saturation', 'solubility', 'mixture'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Chemical solution'
  },
  {
    keywords: ['thermodynamics', 'enthalpy', 'entropy', 'gibbs', 'heat', 'temperature', 'calorimetry', 'thermochemistry'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Thermodynamics'
  },
  {
    keywords: ['kinetics', 'rate', 'reaction rate', 'catalyst', 'enzyme', 'activation', 'mechanism', 'equilibrium'],
    imageUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=200&h=200&fit=crop',
    alt: 'Chemical kinetics'
  },
  {
    keywords: ['stoichiometry', 'mole', 'molar mass', 'avogadro', 'limiting reactant', 'yield', 'balanced equation'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Stoichiometry'
  },
  {
    keywords: ['nuclear', 'radioactivity', 'decay', 'half-life', 'fission', 'fusion', 'radiation', 'isotope', 'alpha', 'beta', 'gamma'],
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
    alt: 'Nuclear chemistry'
  }
]

const physicsImages: TopicImageMapping[] = [
  {
    keywords: ['force', 'newton', 'push', 'pull', 'friction', 'tension', 'normal force', 'applied force', 'net force'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Force and motion illustration'
  },
  {
    keywords: ['electricity', 'circuit', 'current', 'voltage', 'resistance', 'wire', 'ohm', 'ampere', 'volt', 'conductor', 'insulator'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Electric circuit diagram'
  },
  {
    keywords: ['magnet', 'magnetic', 'field', 'pole', 'compass', 'electromagnet', 'induction', 'flux', 'dipole'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Magnetic field illustration'
  },
  {
    keywords: ['gravity', 'gravitation', 'orbit', 'planet', 'satellite', 'fall', 'weight', 'mass', 'g-force', 'universal gravitation'],
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=200&h=200&fit=crop',
    alt: 'Gravity and planetary motion'
  },
  {
    keywords: ['light', 'optics', 'prism', 'reflection', 'refraction', 'lens', 'mirror', 'spectrum', 'ray', 'focal', 'convex', 'concave'],
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=200&h=200&fit=crop',
    alt: 'Light and optics'
  },
  {
    keywords: ['wave', 'sound', 'frequency', 'wavelength', 'amplitude', 'oscillation', 'vibration', 'pitch', 'resonance', 'interference', 'diffraction'],
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=200&h=200&fit=crop',
    alt: 'Wave motion illustration'
  },
  {
    keywords: ['momentum', 'velocity', 'speed', 'acceleration', 'motion', 'kinematics', 'displacement', 'time', 'uniform', 'projectile'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Motion and momentum'
  },
  {
    keywords: ['energy', 'kinetic', 'potential', 'work', 'power', 'thermodynamics', 'joule', 'watt', 'conservation', 'mechanical energy'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Energy transformation'
  },
  {
    keywords: ['quantum', 'atomic', 'nuclear', 'radiation', 'particle', 'photon', 'electron', 'proton', 'neutron', 'wave-particle', 'uncertainty'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Quantum physics illustration'
  },
  {
    keywords: ['heat', 'temperature', 'thermal', 'conduction', 'convection', 'radiation', 'celsius', 'kelvin', 'fahrenheit', 'thermometer', 'calorimetry'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Heat transfer'
  },
  {
    keywords: ['fluid', 'pressure', 'density', 'buoyancy', 'archimedes', 'pascal', 'bernoulli', 'viscosity', 'flow', 'liquid', 'gas dynamics'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Fluid dynamics'
  },
  {
    keywords: ['rotation', 'torque', 'angular', 'centripetal', 'centrifugal', 'moment of inertia', 'angular velocity', 'angular acceleration', 'rotational motion'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Rotational motion'
  },
  {
    keywords: ['simple machine', 'lever', 'pulley', 'wheel', 'axle', 'inclined plane', 'wedge', 'screw', 'mechanical advantage', 'efficiency'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Simple machines'
  },
  {
    keywords: ['relativity', 'einstein', 'special', 'general', 'speed of light', 'time dilation', 'length contraction', 'spacetime', 'mass-energy'],
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=200&h=200&fit=crop',
    alt: 'Relativity theory'
  },
  {
    keywords: ['particle', 'accelerator', 'collider', 'quark', 'lepton', 'boson', 'standard model', 'antimatter', 'subatomic'],
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
    alt: 'Particle physics'
  }
]

/**
 * Find the best matching image for a topic based on its title and subject
 */
export function getTopicImage(topicTitle: string, subject: string): { url: string; alt: string } {
  const lowerTitle = topicTitle.toLowerCase()
  
  let imageMappings: TopicImageMapping[] = []
  
  switch (subject.toLowerCase()) {
    case 'biology':
      imageMappings = biologyImages
      break
    case 'chemistry':
      imageMappings = chemistryImages
      break
    case 'physics':
      imageMappings = physicsImages
      break
    default:
      imageMappings = [...biologyImages, ...chemistryImages, ...physicsImages]
  }
  
  // Find the best matching image based on keywords
  for (const mapping of imageMappings) {
    for (const keyword of mapping.keywords) {
      if (lowerTitle.includes(keyword)) {
        return { url: mapping.imageUrl, alt: mapping.alt }
      }
    }
  }
  
  // Default fallback image based on subject
  const defaultImages: Record<string, { url: string; alt: string }> = {
    biology: {
      url: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=200&h=200&fit=crop',
      alt: 'Biology illustration'
    },
    chemistry: {
      url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=200&h=200&fit=crop',
      alt: 'Chemistry illustration'
    },
    physics: {
      url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&h=200&fit=crop',
      alt: 'Physics illustration'
    }
  }
  
  return defaultImages[subject.toLowerCase()] || defaultImages.biology
}
