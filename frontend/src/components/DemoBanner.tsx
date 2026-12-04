import { api } from "../services/api";

/** Shown whenever the app runs without a backend, so sample data is never mistaken for the student's own. */
export default function DemoBanner() {
  if (!api.isMockMode) return null;
  return <div role="status" className="bg-amber-100 px-4 py-1.5 text-center text-xs text-amber-900">Demo mode: this is sample data and nothing is saved. Connect the backend (set VITE_API_URL) to use your real data.</div>;
}
