import { InformationPage, informationPageMetadata } from "@/components/InformationPage";
import { CounsellingForm } from "@/components/CounsellingForm";

export const generateMetadata = () => informationPageMetadata("contact");

export default function ContactPage() {
  return <InformationPage page="contact"><CounsellingForm inline /></InformationPage>;
}
