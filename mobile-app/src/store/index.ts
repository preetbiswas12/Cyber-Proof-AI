import { create } from 'zustand';
import { Location, Claim, Signal, Audit } from '../types/index';

interface AppStore {
  // Locations
  locations: Location[];
  setLocations: (locations: Location[]) => void;
  addLocation: (location: Location) => void;

  currentLocation: Location | null;
  setCurrentLocation: (location: Location | null) => void;

  // Claims
  claims: Claim[];
  setClaims: (claims: Claim[]) => void;
  addClaim: (claim: Claim) => void;

  // Signals
  signals: Signal[];
  addSignal: (signal: Signal) => void;
  clearSignals: () => void;

  // Audits
  audits: Audit[];
  setAudits: (audits: Audit[]) => void;
  addAudit: (audit: Audit) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  error: string | null;
  setError: (error: string | null) => void;

  // User Location
  userLocation: { latitude: number; longitude: number; accuracy: number } | null;
  setUserLocation: (location: { latitude: number; longitude: number; accuracy: number } | null) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Locations
  locations: [],
  setLocations: (locations) => set({ locations }),
  addLocation: (location) => set((state) => ({ locations: [location, ...state.locations] })),

  currentLocation: null,
  setCurrentLocation: (location) => set({ currentLocation: location }),

  // Claims
  claims: [],
  setClaims: (claims) => set({ claims }),
  addClaim: (claim) => set((state) => ({ claims: [claim, ...state.claims] })),

  // Signals
  signals: [],
  addSignal: (signal) => set((state) => ({ signals: [signal, ...state.signals] })),
  clearSignals: () => set({ signals: [] }),

  // Audits
  audits: [],
  setAudits: (audits) => set({ audits }),
  addAudit: (audit) => set((state) => ({ audits: [audit, ...state.audits] })),

  // UI State
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  error: null,
  setError: (error) => set({ error }),

  // User Location
  userLocation: null,
  setUserLocation: (location) => set({ userLocation: location }),
}));
