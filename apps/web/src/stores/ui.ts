import { create } from "zustand";

type UiState = {
  tourDismissed: boolean;
  initFromStorage: () => void;
  dismissTour: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  tourDismissed: false,
  initFromStorage: () => {
    if (typeof window === "undefined") return;
    set({ tourDismissed: window.localStorage.getItem("tour_dismissed") === "1" });
  },
  dismissTour: () => {
    window.localStorage.setItem("tour_dismissed", "1");
    set({ tourDismissed: true });
  }
}));
