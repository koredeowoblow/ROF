/**
 * ROF RAGE Motion System
 * Restrained, architectural, GPU-friendly, and reduced-motion safe.
 */

export const transitions = {
  easeOutExpo: [0.16, 1, 0.3, 1] as const,
  easeInOutSmooth: [0.4, 0, 0.2, 1] as const,
}

export const durations = {
  micro: 0.15,
  standard: 0.24,
  page: 0.32,
  entrance: 0.45,
  stagger: 0.05,
}

export const springs = {
  sheet: {
    type: 'spring' as const,
    stiffness: 380,
    damping: 36,
  },
  card: {
    type: 'spring' as const,
    stiffness: 300,
    damping: 28,
  },
}

export const motionTokens = {
  transitions,
  durations,
  springs,
}
