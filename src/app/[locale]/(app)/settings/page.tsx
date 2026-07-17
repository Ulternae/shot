import { SettingsPanel } from "@/features/settings/settings/components/settings-panel";
import { createPageMetadata } from "@/lib/metadata/page-metadata";

export const generateMetadata = createPageMetadata("settings");

const SettingsPage = async () => {
  return <SettingsPanel />;
};

export default SettingsPage;
