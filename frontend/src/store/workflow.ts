import { create } from "zustand";

type WorkflowState = {
  step: number;

  running: boolean;

  startWorkflow: () => void;

  nextStep: () => void;

  finishWorkflow: () => void;
};

export const useWorkflowStore =
create<WorkflowState>((set) => ({

  step: 0,

  running: false,

  startWorkflow: () =>
    set({
      running: true,
      step: 0,
    }),

  nextStep: () =>
    set((state) => ({
      step: state.step + 1,
    })),

  finishWorkflow: () =>
    set({
      running: false,
      step: 4,
    }),

}));
