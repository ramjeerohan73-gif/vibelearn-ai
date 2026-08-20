export type VisualizationTopic = {
  id: string
  title: string
  subject: string
  theme: string
  summary: string
  badge: string
  particles: string[]
  interactions: string[]
  guide: string
  quiz: string
  challenge: string
  lesson?: {
    definition: string
    keyPoints: string[]
    reasons: string[]
    quiz: {
      question: string
      options: string[]
      answer: string
    }[]
  }
}

export type VisualizationCategory = {
  id: string
  title: string
  range: string
  description: string
  topics: VisualizationTopic[]
}

export type VisualizationSubject = {
  id: string
  title: string
  subtitle: string
  icon: string
  categories: VisualizationCategory[]
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function topic(subject: string, categoryTitle: string, title: string, index: number): VisualizationTopic {
  return {
    id: `${slugify(subject)}-${slugify(title)}-${index}`,
    title,
    subject,
    theme: `${title} Simulation World`,
    summary: `Explore ${title} through a visual, game-like simulation with guided interactions.`,
    badge: `${title} Explorer Badge`,
    particles: [
      `${title} visual model`,
      'Interactive labels and motion paths',
      'Live observation points',
    ],
    interactions: ['Start simulation', 'Explore model', 'Ask AI guide', 'Take challenge'],
    guide: `You are learning ${title} in ${categoryTitle}. Watch the model, change controls, and connect the idea to real examples.`,
    quiz: `Identify the key idea in ${title}.`,
    challenge: `Complete a short ${title} build-and-observe challenge.`,
  }
}

function category(
  subject: string,
  title: string,
  range: string,
  description: string,
  topicTitles: string[],
): VisualizationCategory {
  return {
    id: `${slugify(subject)}-${slugify(title)}`,
    title,
    range,
    description,
    topics: topicTitles.map((topicTitle, index) => topic(subject, title, topicTitle, index + 1)),
  }
}

function withIntroChemistryLesson(categories: VisualizationCategory[]): VisualizationCategory[] {
  return categories.map((categoryItem) => ({
    ...categoryItem,
    topics: categoryItem.topics.map((topicItem) => {
      if (topicItem.title === 'Introduction to Chemistry') {
        return {
          ...topicItem,
          summary: 'Chemistry is the study of matter, substances, and the changes happening around us.',
          particles: [
            'Chemistry studies matter and substances',
            'Everything around us is made of matter',
          ],
          guide: 'Chemistry is the study of matter and its changes. Watch the model to connect substances, reactions, and everyday material changes.',
          quiz: 'What does chemistry study?',
          challenge: 'Answer both quick questions to complete Introduction to Chemistry.',
          lesson: {
            definition: 'Chemistry is the study of matter and its changes.',
            keyPoints: [
              'Chemistry studies matter and substances',
              'Everything around us is made of matter',
            ],
            reasons: [
              'To understand how substances react',
              'To explain changes in materials around us',
            ],
            quiz: [
              {
                question: 'What does chemistry study?',
                options: ['Matter', 'Planets', 'Animals', 'Numbers'],
                answer: 'Matter',
              },
              {
                question: 'Everything around us is made of?',
                options: ['Matter', 'Light', 'Sound', 'Time'],
                answer: 'Matter',
              },
            ],
          },
        }
      }

      // ✅ NEW: Matter and its States added here
      if (topicItem.title === 'Matter and its States') {
        return {
          ...topicItem,
          summary: 'Matter exists in three main states: solid, liquid, and gas, depending on particle arrangement and energy.',
          particles: [
            'Solid particles tightly packed',
            'Liquid particles loosely packed',
            'Gas particles freely moving',
          ],
          guide: 'Observe how matter changes state when temperature changes. Connect particle motion with real-life examples like ice, water, and steam.',
          quiz: 'How many states of matter are there?',
          challenge: 'Explore how matter changes from solid to liquid to gas.',
          lesson: {
            definition: 'Matter is anything that has mass and occupies space. It exists in solid, liquid, and gas states.',
            keyPoints: [
              'Matter has mass and occupies space',
              'There are three main states: solid, liquid, gas',
            ],
            reasons: [
              'Temperature affects the state of matter',
              'Particle arrangement defines the state',
            ],
            quiz: [
              {
                question: 'How many states of matter are there?',
                options: ['2', '3', '4', '5'],
                answer: '3',
              },
              {
                question: 'Which state has tightly packed particles?',
                options: ['Solid', 'Liquid', 'Gas', 'Plasma'],
                answer: 'Solid',
              },
            ],
          },
        }
      }
      
      if (topicItem.title === 'Physical vs Chemical Changes') {
  return {
    ...topicItem,
    summary: 'Physical changes alter form or state without changing substance, while chemical changes form new substances.',
    particles: [
      'Change in state or form (physical)',
      'New substance formation (chemical)',
    ],
    guide: 'Understand how matter changes physically or chemically through real-life examples like melting, burning, rusting.',
    quiz: 'What is the main difference between physical and chemical changes?',
    challenge: 'Identify 2 physical and 2 chemical changes in daily life.',
    lesson: {
      definition: 'Physical change affects form or state, but chemical change produces a new substance.',
      keyPoints: [
        'Physical change is usually reversible',
        'Chemical change is usually irreversible',
      ],
      reasons: [
        'To understand how matter behaves under different conditions',
        'To distinguish between temporary and permanent changes',
      ],
      quiz: [
        {
          question: 'Melting of ice is what type of change?',
          options: ['Chemical change', 'Physical change', 'Both', 'None'],
          answer: 'Physical change',
        },
        {
          question: 'Rusting of iron is what type of change?',
          options: ['Physical change', 'Chemical change', 'No change', 'Phase change'],
          answer: 'Chemical change',
        },
      ],
    },
  }
} 
      return topicItem
    }),
  }))
}
 
            
      
const chemistryCategories = withIntroChemistryLesson([
  category('Chemistry', 'Category 1: Fundamentals', '1-30 Topics', 'Basic foundations and class 9-11 bridge concepts', [
    'Introduction to Chemistry', 'Matter and its States', 'Physical vs Chemical Changes', 'Elements, Compounds, Mixtures', 'Atomic Structure Basics', 'Periodic Table Introduction', 'Chemical Symbols and Formulae', 'Valency', 'Chemical Bonding Basics', 'Law of Conservation of Mass',
    'Acids, Bases and Salts', 'pH Scale', 'Chemical Reactions', 'Types of Chemical Reactions', 'Rusting and Corrosion', 'Electrolysis Basics', 'Water and its Properties', 'Environmental Chemistry', 'Air Composition', 'Metals and Non-metals',
    'Atomic Number and Mass Number', 'Isotopes', 'Electronic Configuration', 'Periodic Table Trends', 'Ionic Bonding', 'Covalent Bonding', 'Metallic Bonding', 'States of Matter (Gas Laws intro)', 'Solutions and Concentration', 'Chemical Equilibrium Basics',
  ]),
  category('Chemistry', 'Category 2: Atomic & Bonding', '31-70 Topics', 'Core calculations, atomic structure, periodic table, and bonding', [
    'Stoichiometry', 'Mole Concept', 'Empirical and Molecular Formula', 'Thermochemistry Basics', 'Chemical Energetics', 'Reaction Rate (Kinetics intro)', 'Electrochemistry Basics', 'Redox Reactions', 'Acids and Bases (advanced)', 'Buffers (intro level)',
    'Chemical Equilibrium (detailed)', 'Le Chatelier’s Principle', 'Organic Chemistry Introduction', 'Hydrocarbons (Alkanes, Alkenes, Alkynes)', 'Functional Groups', 'Alcohols, Aldehydes, Ketones', 'Carboxylic Acids', 'Polymers', 'Biochemistry Basics (Carbohydrates, Proteins)', 'Industrial Chemistry (Fertilizers, Cement, etc.)',
    'Discovery of Atom', 'Subatomic Particles', 'Rutherford Atomic Model', 'Bohr Atomic Model', 'Quantum Model of Atom', 'Atomic Radius', 'Ionization Energy', 'Electron Affinity', 'Electronegativity', 'Periodic Properties',
    'Lewis Dot Structures', 'Polar Covalent Bonds', 'Non-Polar Covalent Bonds', 'Coordinate Covalent Bond', 'Intermolecular Forces', 'Hydrogen Bonding', 'Dipole-Dipole Forces', 'Van der Waals Forces', 'Molecular Geometry (VSEPR Theory)', 'Hybridization Basics',
  ]),
  category('Chemistry', 'Category 3: Physical Chemistry', '71-100 Topics', 'States of matter, gases, stoichiometry, and electrochemistry', [
    'Kinetic Molecular Theory', 'Boyle’s Law', 'Charles’s Law', 'Avogadro’s Law', 'Ideal Gas Law', 'Diffusion and Effusion', 'Plasma State', 'Liquefaction of Gases', 'Vapor Pressure', 'Phase Changes',
    'Limiting Reactant', 'Excess Reactant', 'Percentage Yield', 'Percentage Composition', 'Molarity', 'Molality', 'Normality', 'Dilution Calculations', 'Solution Preparation', 'Concentration Units',
    'Galvanic Cells', 'Electrolytic Cells', 'Faraday’s Laws', 'Batteries and Cells', 'Fuel Cells', 'Corrosion Prevention', 'Electroplating', 'Conductors and Electrolytes', 'Oxidation Number', 'Balancing Redox Equations',
  ]),
  category('Chemistry', 'Category 4: Organic Chemistry', '101-110 Topics', 'Hydrocarbons, isomerism, and organic naming basics', [
    'Saturated Hydrocarbons', 'Unsaturated Hydrocarbons', 'Aromatic Compounds', 'Benzene Structure', 'Isomerism', 'Nomenclature of Organic Compounds', 'Alkanes', 'Alkenes', 'Alkynes', 'Aromatic Hydrocarbons',
  ]),
  category('Chemistry', 'Category 5: Industrial Chemistry', '111-120 Topics', 'Applied chemistry in industry, environment, and materials', [
    'Petroleum Refining', 'Cracking Process', 'Fertilizer Industry', 'Cement Industry', 'Glass Manufacturing', 'Soap and Detergents', 'Food Chemistry', 'Water Treatment', 'Green Chemistry', 'Nanotechnology in Chemistry',
  ]),
  category('Chemistry', 'Category 6: Biochemistry', '121-130 Topics', 'Biological molecules and biotechnology foundations', [
    'Amino Acids', 'Enzymes', 'Vitamins', 'DNA Structure', 'RNA Structure', 'Lipids', 'Proteins', 'Carbohydrates', 'Metabolism Basics', 'Biotechnology',
  ]),
])

const biologyCategories = [
  category('Biology', 'Cell Biology', '1-10 Topics', 'Cell structure, membrane transport, and cell division', ['Cell structure & organelles', 'Plant vs animal cell differences', 'Cell membrane (fluid mosaic model)', 'Active transport', 'Passive transport', 'Sodium-potassium pump (Na+/K+)', 'Endocytosis & exocytosis', 'Cell cycle (G1, S, G2 phases)', 'Mitosis stages', 'Meiosis stages']),
  category('Biology', 'Molecular Biology & Genetics', '11-20 Topics', 'DNA, RNA, gene expression, and inheritance', ['DNA structure (double helix)', 'DNA replication', 'RNA types (mRNA, tRNA, rRNA)', 'Transcription process', 'Translation process', 'Genetic code properties', 'Gene mutations', 'Chromosomal mutations', 'Mendelian laws of inheritance', 'Dihybrid crosses']),
  category('Biology', 'Biochemistry', '21-30 Topics', 'Biomolecules, enzymes, respiration, and metabolism', ['Carbohydrates structure & types', 'Proteins & amino acids', 'Lipids & functions', 'Enzymes structure & function', 'Factors affecting enzyme activity', 'Glycolysis process', 'Krebs cycle', 'Electron Transport Chain (ETC)', 'ATP formation (chemiosmosis)', 'Metabolism overview']),
  category('Biology', 'Human Physiology', '31-40 Topics', 'Human systems, signals, hormones, and feedback', ['Human digestive system', 'Respiratory system', 'Circulatory system', 'Heart structure & function', 'Blood components', 'Nervous system structure', 'Action potential', 'Synaptic transmission', 'Endocrine system', 'Hormonal feedback mechanism']),
  category('Biology', 'Plant Physiology', '41-45 Topics', 'Photosynthesis and plant transport basics', ['Photosynthesis process', 'Light-dependent reactions', 'Calvin cycle', 'Xylem transport (water movement)', 'Phloem transport (food movement)']),
  category('Biology', 'Microbiology & Biotechnology', '46-50 Topics', 'Microbes, PCR, recombinant DNA, and cloning', ['Bacterial structure & reproduction', 'Viral replication cycles', 'PCR (Polymerase Chain Reaction)', 'Recombinant DNA technology', 'Gene cloning basics']),
  category('Biology', 'Plant Physiology (Continued)', '51-55 Topics', 'Plant pathways, adaptations, and hormones', ['C3 plants pathway', 'C4 plants pathway', 'CAM plants adaptation', 'Plant hormones (auxin, gibberellin)', 'Cytokinin & ABA function']),
  category('Biology', 'Genetics & Evolution', '56-65 Topics', 'Population genetics, evolution, and human evolution', ['Hardy-Weinberg principle', 'Genetic drift', 'Natural selection types', 'Speciation process', 'Adaptive radiation', 'Evolution theories (Darwin vs Lamarck)', 'Population genetics basics', 'Gene frequency changes', 'Evolution of species evidence', 'Human evolution stages']),
  category('Biology', 'Cell Biology (Advanced Extension)', '66-70 Topics', 'Cell signaling, membrane potential, and apoptosis', ['Cell signaling pathways', 'Receptor proteins function', 'Membrane potential', 'Cellular respiration overview', 'Apoptosis mechanisms']),
  category('Biology', 'Biochemistry (Advanced Extension)', '71-75 Topics', 'Enzyme regulation, cofactors, and lipid metabolism', ['Enzyme inhibition (competitive/non-competitive)', 'Allosteric enzymes', 'Coenzymes & cofactors', 'Metabolic regulation', 'Lipid metabolism']),
  category('Biology', 'Human Physiology (Advanced)', '76-85 Topics', 'Kidney, brain, muscle, blood pressure, and immunity', ['Kidney structure (nephron deep detail)', 'Glomerular filtration rate (GFR)', 'Osmoregulation in humans', 'Brain structure & functions', 'Reflex action mechanism', 'Muscle contraction process', 'Blood pressure regulation', 'ECG basics', 'Immunity system (innate vs adaptive)', 'Antibody formation']),
  category('Biology', 'Microbiology & Biotech', '86-95 Topics', 'Gene transfer, viruses, DNA tools, and stem cells', ['Bacterial conjugation', 'Transformation & transduction', 'Virus lytic cycle', 'Virus lysogenic cycle', 'DNA fingerprinting', 'Gel electrophoresis technique', 'GM crops production', 'Gene therapy applications', 'CRISPR-Cas9 gene editing', 'Stem cell technology']),
  category('Biology', 'Ecology & Environment', '96-100 Topics', 'Energy flow, food webs, cycles, and biodiversity', ['Energy pyramid (10% law)', 'Food chain vs food web', 'Biogeochemical cycles (carbon cycle)', 'Population growth curves', 'Biodiversity conservation methods']),
  category('Biology', 'Ecology & Environment (Advanced)', '101-105 Topics', 'Ecosystem structure and ecological limits', ['Ecosystem structure & components', 'Biotic vs abiotic factors', 'Ecological succession', 'Carrying capacity', 'Limiting factors in ecosystems']),
  category('Biology', 'Plant Biology (Advanced Extension)', '106-110 Topics', 'Tropisms, water potential, and stomatal regulation', ['Phototropism mechanism', 'Geotropism (gravitropism)', 'Plant water potential', 'Transpiration pull theory', 'Stomatal regulation']),
  category('Biology', 'Evolution & Origin of Life', '111-115 Topics', 'Origin theories and evidence of evolution', ['Origin of life theories', 'Chemical evolution (Oparin hypothesis)', 'Fossil record evidence', 'Comparative anatomy evidence', 'Molecular evolution']),
  category('Biology', 'Cell Biology (Advanced Deep)', '116-120 Topics', 'Cell communication, ion channels, and organelle energy', ['Cell communication (signaling molecules)', 'Signal transduction pathways', 'Ion channels in membranes', 'Mitochondrial function (ATP synthesis deep)', 'Chloroplast function (light reactions detail)']),
  category('Biology', 'Biochemistry (Advanced)', '121-125 Topics', 'ATP, oxidation, fermentation, and metabolism depth', ['ATP structure & energy cycle', 'Oxidative phosphorylation', 'Fermentation types', 'Fatty acid oxidation', 'Protein degradation']),
  category('Biology', 'Human Physiology (Advanced Hard)', '126-135 Topics', 'Gas exchange, hormones, digestion, skin, and immunity', ['Lung gas exchange mechanism', 'Oxygen dissociation curve', 'Hemoglobin function', 'Hormonal disorders (diabetes, thyroid)', 'Homeostasis feedback loops', 'Liver functions in metabolism', 'Digestive enzymes regulation', 'Small intestine absorption mechanism', 'Skin thermoregulation', 'Immune response (T cells, B cells)']),
  category('Biology', 'Biotechnology (Modern Level)', '136-145 Topics', 'Modern genetic engineering and genome technologies', ['Genetic engineering tools', 'Restriction endonucleases', 'Plasmids as vectors', 'DNA ligase function', 'Recombinant insulin production', 'Cloning vectors types', 'Gene libraries', 'Bioinformatics basics', 'Genome sequencing', 'Human Genome Project']),
  category('Biology', 'Modern Biology / Advanced Topics', '146-150 Topics', 'Synthetic biology, CRISPR, stem cells, cancer, and aging', ['Synthetic biology concepts', 'CRISPR gene editing applications', 'Stem cell differentiation', 'Cancer biology basics', 'Aging and cell senescence']),
]

const physicsCategories = [
  category('Physics', 'Category 1: Mechanics (Motion & Force)', '1-10 Topics', 'Motion, force, inertia, momentum, and friction', ['Motion', 'Rest and Frame of Reference', 'Speed and Velocity', 'Acceleration', 'Equations of Motion', 'Newton’s Laws of Motion', 'Force and Types of Forces', 'Inertia', 'Momentum', 'Friction']),
  category('Physics', 'Category 2: Work, Energy & Power', '11-20 Topics', 'Work, energy forms, conservation, efficiency, and elasticity', ['Work', 'Energy', 'Kinetic Energy', 'Potential Energy', 'Law of Conservation of Energy', 'Power', 'Efficiency', 'Mechanical Energy', 'Elasticity', 'Hooke’s Law']),
  category('Physics', 'Category 3: Waves & Sound', '21-30 Topics', 'Waves, sound, echo, Doppler effect, and ultrasound', ['Wave Motion', 'Types of Waves', 'Sound Waves', 'Properties of Sound', 'Speed of Sound', 'Reflection of Sound', 'Echo', 'Doppler Effect', 'Frequency and Wavelength', 'Ultrasound']),
  category('Physics', 'Category 4: Electricity & Magnetism', '31-40 Topics', 'Charge, current, circuits, fields, and induction', ['Electric Charge', 'Electric Current', 'Ohm’s Law', 'Resistance', 'Series and Parallel Circuits', 'Electric Power', 'Heating Effect of Current', 'Magnetic Field', 'Electromagnetism', 'Electromagnetic Induction']),
  category('Physics', 'Category 5: Modern Physics & Optics', '41-50 Topics', 'Atomic physics, nuclear ideas, semiconductors, and optics', ['Atomic Structure', 'Radioactivity', 'Nuclear Energy', 'Semiconductor Basics', 'Digital Electronics Basics', 'Reflection of Light', 'Refraction of Light', 'Lenses and Mirrors', 'Telescope and Microscope', 'Light Spectrum']),
  category('Physics', 'Category 6: Heat & Thermodynamics', '51-60 Topics', 'Heat, temperature, transfer, latent heat, and thermodynamics laws', ['Heat and Temperature', 'Thermometry', 'Thermal Expansion', 'Heat Transfer Methods', 'Conduction', 'Convection', 'Radiation', 'Specific Heat Capacity', 'Latent Heat', 'Thermodynamics Laws']),
  category('Physics', 'Category 7: Light & Optics (Advanced)', '61-70 Topics', 'Light nature, refraction, total internal reflection, and instruments', ['Nature of Light', 'Speed of Light', 'Laws of Reflection', 'Laws of Refraction', 'Refractive Index', 'Total Internal Reflection', 'Prism and Dispersion', 'Human Eye', 'Defects of Vision', 'Optical Instruments']),
  category('Physics', 'Category 8: Electricity (Advanced Concepts)', '71-80 Topics', 'Potential, Kirchhoff laws, measurement, wiring, and safety', ['Electric Potential', 'Potential Difference', 'Kirchhoff’s Laws', 'Wheatstone Bridge', 'Electrical Measurement Instruments', 'Ammeter and Voltmeter', 'Galvanometer', 'Electric Energy Consumption', 'Domestic Wiring System', 'Safety Devices (Fuse, MCB)']),
  category('Physics', 'Category 9: Magnetism & Electromagnetic Waves', '81-90 Topics', 'Magnets, magnetic fields, EM waves, and spectrum', ['Properties of Magnets', 'Magnetic Force', 'Magnetic Field Lines', 'Earth’s Magnetism', 'Magnetic Materials', 'Electromagnetic Waves', 'Spectrum of EM Waves', 'Radio Waves', 'Microwaves', 'X-rays']),
  category('Physics', 'Category 10: Modern & Applied Physics', '91-100 Topics', 'Quantum ideas, nuclear energy, electronics, and communication', ['Photoelectric Effect', 'Planck’s Quantum Theory', 'Atomic Models (Bohr Model)', 'Nuclear Fission', 'Nuclear Fusion', 'Particle Physics Basics', 'Semiconductors and Diodes', 'Transistors', 'Logic Gates', 'Communication Systems']),
  category('Physics', 'Category 11: Mechanics (Advanced Level)', '101-110 Topics', 'Advanced motion, rotation, torque, angular momentum, and equilibrium', ['Relative Motion', 'Projectile Motion', 'Circular Motion', 'Centripetal Force', 'Centrifugal Force', 'Rotational Motion', 'Torque', 'Angular Momentum', 'Moment of Inertia', 'Equilibrium of Bodies']),
  category('Physics', 'Category 12: Gravitation & Space Physics', '111-120 Topics', 'Gravitation, orbital motion, satellites, and black holes', ['Law of Gravitation', 'Gravitational Constant (G)', 'Gravitational Field', 'Acceleration due to Gravity (g)', 'Mass vs Weight', 'Escape Velocity', 'Orbital Motion', 'Satellites', 'Geostationary Satellites', 'Black Holes Basics']),
  category('Physics', 'Category 13: Thermodynamics & Gas Laws (Advanced)', '121-130 Topics', 'Gas laws, kinetic theory, entropy, internal energy, and engines', ['Kinetic Theory of Gases', 'Pressure of Gas', 'Boyle’s Law', 'Charles’s Law', 'Gay-Lussac’s Law', 'Ideal Gas Equation', 'Boltzmann Constant', 'Internal Energy', 'Entropy Basics', 'Heat Engines']),
  category('Physics', 'Category 14: Waves, Oscillations & Optics', '131-140 Topics', 'SHM, resonance, standing waves, and wave optics', ['Simple Harmonic Motion (SHM)', 'Oscillations', 'Pendulum Motion', 'Damped Oscillations', 'Resonance', 'Standing Waves', 'Interference of Light', 'Diffraction of Light', 'Polarization of Light', 'Laser Basics']),
  category('Physics', 'Category 15: Modern Physics & Quantum World', '141-150 Topics', 'Quantum light, uncertainty, spectra, nuclear forces, and astrophysics', ['Quantum Nature of Light', 'Wave-Particle Duality', 'de Broglie Hypothesis', 'Heisenberg Uncertainty Principle', 'Atomic Spectra', 'Bohr’s Postulates', 'Nuclear Forces', 'Elementary Particles', 'Standard Model Basics', 'Astrophysics Introduction']),
]

export const visualizationSubjects: VisualizationSubject[] = [
  {
    id: 'chemistry',
    title: 'Chemistry',
    subtitle: '130 chemistry topics grouped from fundamentals to biochemistry',
    icon: 'CH',
    categories: chemistryCategories,
  },
  {
    id: 'physics',
    title: 'Physics',
    subtitle: '150 physics topics grouped across mechanics, waves, optics, electricity, and quantum ideas',
    icon: 'PH',
    categories: physicsCategories,
  },
  {
    id: 'biology',
    title: 'Biology',
    subtitle: '150 biology topics grouped across cells, genetics, physiology, ecology, and biotech',
    icon: 'BI',
    categories: biologyCategories,
  },
]


