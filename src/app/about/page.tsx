import { InformationPage, informationPageMetadata } from "@/components/InformationPage";

export const generateMetadata = () => informationPageMetadata("about");

export default function AboutPage() {
  return <InformationPage page="about" />;
}
