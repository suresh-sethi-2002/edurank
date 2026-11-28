import { InformationPage, informationPageMetadata } from "@/components/InformationPage";

export const generateMetadata = () => informationPageMetadata("privacy");

export default function PrivacyPage() {
  return <InformationPage page="privacy" />;
}
