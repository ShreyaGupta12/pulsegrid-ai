import { create } from "zustand";
import { WorkflowResponse } from "@/types/agent";

interface AIState {
  loading: boolean;

  response: WorkflowResponse | null;

  incidents: WorkflowResponse[];

  setLoading: (loading: boolean) => void;

  setResponse: (response: WorkflowResponse) => void;

  addIncident: (incident: WorkflowResponse) => void;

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