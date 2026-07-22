import { create } from "zustand";

interface AIState {
  loading: boolean;

  response: any;

  incidents: any[];

  setLoading: (loading: boolean) => void;

  setResponse: (response: any) => void;

  addIncident: (incident: any) => void;

  clearIncidents: () => void;
}

export const useAIStore = create<AIState>((set) => ({

  loading: false,

  response: null,

  incidents: [],

  setLoading: (loading) =>
    set({
      loading,
    }),

  setResponse: (response) =>
    set({
      response,
    }),

  addIncident: (incident) =>
    set((state) => ({
      incidents: [
        incident,
        ...state.incidents,
      ],
    })),

  clearIncidents: () =>
    set({
      incidents: [],
    }),

}));