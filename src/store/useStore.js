import { create } from 'zustand'

const SECTIONS = [
  {
    id: 'home',
    label: 'Home',
    description: 'Welcome to the COSMORA universe',
    color: '#6c63ff',
    position: [0, 0, 0],
    cameraTarget: [0, 0, 8]
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Explore my featured work and case studies',
    color: '#00d4ff',
    position: [6, 2, -4],
    cameraTarget: [6, 2, 2]
  },
  {
    id: 'skills',
    label: 'Skills',
    description: 'Technologies, tools, and expertise',
    color: '#ff6fd8',
    position: [-5, -1, -6],
    cameraTarget: [-5, -1, 0]
  },
  {
    id: 'about',
    label: 'About',
    description: 'My journey, philosophy, and background',
    color: '#ffab40',
    position: [-7, 3, -3],
    cameraTarget: [-7, 3, 3]
  },
  {
    id: 'contact',
    label: 'Contact',
    description: 'Get in touch and collaborate',
    color: '#4cff91',
    position: [5, -3, -5],
    cameraTarget: [5, -3, 1]
  }
]

const useStore = create((set, get) => ({
  sections: SECTIONS,
  activeSection: 'home',
  previousSection: null,
  isTransitioning: false,
  isPanelOpen: false,
  isAssistantOpen: false,
  isLoaded: false,
  loadingProgress: 0,
  hoveredPlanet: null,

  setActiveSection: (sectionId) => {
    const current = get().activeSection
    if (current === sectionId || get().isTransitioning) return
    set({
      previousSection: current,
      activeSection: sectionId,
      isTransitioning: true,
      isPanelOpen: sectionId !== 'home'
    })
  },

  finishTransition: () => set({ isTransitioning: false }),

  togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
  closePanel: () => set({ isPanelOpen: false }),

  toggleAssistant: () => set((s) => ({ isAssistantOpen: !s.isAssistantOpen })),
  closeAssistant: () => set({ isAssistantOpen: false }),

  setLoaded: () => set({ isLoaded: true }),
  setLoadingProgress: (p) => set({ loadingProgress: p }),

  setHoveredPlanet: (id) => set({ hoveredPlanet: id }),

  getSection: (id) => get().sections.find((s) => s.id === id),
  getActiveSection: () => get().sections.find((s) => s.id === get().activeSection)
}))

export default useStore
