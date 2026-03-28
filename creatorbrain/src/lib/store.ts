import { create } from 'zustand';
import type { UserContext, ChatSession } from './memory';

type Mode = 'chat' | 'creator' | 'builder';
type Page = 'dashboard' | 'chat' | 'video' | 'library' | 'scheduler' | 'settings' | 'landing';

interface AppStore {
  // UI State
  activePage:    Page;
  mode:          Mode;
  sidebarOpen:   boolean;

  // Data
  activeSession: ChatSession | null;
  sessions:      ChatSession[];
  userContext:   UserContext | null;

  // Actions
  setActivePage:     (page: Page) => void;
  setMode:           (mode: Mode) => void;
  setActiveSession:  (session: ChatSession | null) => void;
  setSessions:       (sessions: ChatSession[]) => void;
  setUserContext:    (ctx: UserContext) => void;
  toggleSidebar:     () => void;
}

export const useStore = create<AppStore>()((set) => ({
  activePage:    'dashboard',
  mode:          'chat',
  activeSession: null,
  sessions:      [],
  userContext:   null,
  sidebarOpen:   true,

  setActivePage:    (activePage) => set({ activePage }),
  setMode:          (mode) => set({ mode }),
  setActiveSession: (session) => set({ activeSession: session }),
  setSessions:      (sessions) => set({ sessions }),
  setUserContext:   (userContext) => set({ userContext }),
  toggleSidebar:    () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
