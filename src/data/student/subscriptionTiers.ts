export const SUBSCRIPTION_TIERS = [
  {
    id: 'free',
    name: 'Free Starter',
    emoji: '🌟',
    price: '$0',
    period: '/month',
    highlight: false,
    features: [
      '15 AI requests/min',
      '2 document uploads',
      'Standard voice quality',
    ],
  },
  {
    id: 'plus',
    name: 'Plus Growth',
    emoji: '⚡',
    price: '$12',
    period: '/month',
    highlight: true,
    features: [
      '100 AI requests/min',
      '15 document uploads',
      'High-fidelity premium voices',
    ],
  },
  {
    id: 'pro',
    name: 'Advanced Pro',
    emoji: '💎',
    price: '$29',
    period: '/month',
    highlight: false,
    features: [
      'Unlimited AI requests',
      'Priority Gemini API access',
      'Custom AI character vibes',
      'Unlimited document uploads',
    ],
  },
] as const
