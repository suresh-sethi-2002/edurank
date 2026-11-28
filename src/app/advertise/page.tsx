import { InformationPage, informationPageMetadata } from "@/components/InformationPage";

export const generateMetadata = () => informationPageMetadata("advertise");

export default function AdvertisePage() {
  return <InformationPage page="advertise" />;
}
