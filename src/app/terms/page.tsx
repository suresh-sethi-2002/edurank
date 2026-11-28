import { InformationPage, informationPageMetadata } from "@/components/InformationPage";

export const generateMetadata = () => informationPageMetadata("terms");

export default function TermsPage() {
  return <InformationPage page="terms" />;
}
