import AssistantDock from "./AssistantDock";
import DemoBanner from "./DemoBanner";
import ProfileSync from "./ProfileSync";

/** Things every signed-in page needs: server sync of the student's profile, the demo-data warning, the AI assistant. */
export default function AppChrome() {
  return <><ProfileSync /><DemoBanner /><AssistantDock /></>;
}
