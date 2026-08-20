import type { KnowledgeEntry } from '../types/avatarTypes'

const baseEntries: Array<[string, string, string[]]> = [
  ['What is photosynthesis?', 'Photosynthesis is the process plants use to convert sunlight, water, and carbon dioxide into glucose and oxygen.', ['biology', 'science']],
  ['What is Newton first law?', 'Newton first law states that an object remains at rest or in uniform motion unless acted upon by an external force.', ['physics']],
  ['What is H2O?', 'H2O is the chemical formula for water, made of two hydrogen atoms and one oxygen atom.', ['chemistry']],
  ['How do I improve English speaking?', 'Practice daily, think in English, record yourself, and speak with an AI partner like this avatar.', ['english', 'speaking']],
  ['What is algebra?', 'Algebra uses symbols and letters to represent numbers and solve equations.', ['math']],
  ['Define gravity', 'Gravity is the force that attracts objects with mass toward each other.', ['physics']],
  ['What is DNA?', 'DNA carries genetic instructions for growth, development, and reproduction in living organisms.', ['biology']],
  ['How to study effectively?', 'Use active recall, spaced repetition, short focused sessions, and regular revision.', ['study']],
  ['What is the solar system?', 'The solar system includes the Sun and all objects orbiting it such as planets, moons, and asteroids.', ['science']],
  ['What is an atom?', 'An atom is the smallest unit of matter that retains the properties of an element.', ['chemistry']],
  ['What is a verb?', 'A verb is a word that describes an action, occurrence, or state of being.', ['english']],
  ['What is democracy?', 'Democracy is a system where citizens participate in decision-making, often through elected representatives.', ['civics']],
  ['What is climate change?', 'Climate change refers to long-term shifts in temperature and weather patterns, often linked to human activity.', ['environment']],
  ['What is coding?', 'Coding is writing instructions in a programming language so computers can perform tasks.', ['computer']],
  ['What is AI?', 'Artificial intelligence enables machines to learn patterns and perform tasks that usually need human intelligence.', ['technology']],
  ['How to reduce exam stress?', 'Plan revision early, sleep well, practice mock tests, and take short breaks.', ['study', 'wellbeing']],
  ['What is Pythagoras theorem?', 'In a right triangle, the square of the hypotenuse equals the sum of squares of the other two sides.', ['math']],
  ['What is an ecosystem?', 'An ecosystem is a community of living organisms interacting with their physical environment.', ['biology']],
  ['What is periodic table?', 'The periodic table organizes chemical elements by atomic number and recurring properties.', ['chemistry']],
  ['What is kinetic energy?', 'Kinetic energy is the energy an object has due to its motion.', ['physics']],
  ['Urdu mein salam ka jawab?', 'Wa alaikum assalam! Main aap ki madad ke liye hazir hoon.', ['urdu']],
  ['Tumhara naam kya hai?', 'Main VibeLearn AI Avatar hoon, aap ka learning companion.', ['urdu']],
  ['What is fraction?', 'A fraction represents a part of a whole, written as numerator over denominator.', ['math']],
  ['What is cell?', 'A cell is the basic structural and functional unit of life.', ['biology']],
  ['What is evaporation?', 'Evaporation is the process where liquid turns into gas at the surface.', ['chemistry']],
  ['What is velocity?', 'Velocity is speed in a specific direction.', ['physics']],
  ['What is noun?', 'A noun names a person, place, thing, or idea.', ['english']],
  ['What is past tense?', 'Past tense describes actions that already happened.', ['english']],
  ['What is computer memory?', 'Computer memory stores data and instructions temporarily or permanently for processing.', ['computer']],
  ['What is internet?', 'The internet is a global network connecting computers to share information.', ['technology']],
]

const generatedEntries: KnowledgeEntry[] = Array.from({ length: 120 }, (_, index) => {
  const topicNumber = index + 1
  const subjects = ['Math', 'Science', 'English', 'History', 'Computer', 'Urdu']
  const subject = subjects[index % subjects.length]
  return {
    id: `gen-${topicNumber}`,
    question: `Explain ${subject} concept number ${topicNumber}`,
    answer: `${subject} concept ${topicNumber}: This topic covers core ideas, examples, and practice methods used in VibeLearn AI curriculum.`,
    tags: [subject.toLowerCase(), 'generated'],
  }
})

export const avatarKnowledgeDataset: KnowledgeEntry[] = [
  ...baseEntries.map(([question, answer, tags], index) => ({
    id: `base-${index + 1}`,
    question,
    answer,
    tags,
  })),
  ...generatedEntries,
]
