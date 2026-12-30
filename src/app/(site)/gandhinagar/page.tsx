import { CityPage } from "@/components/city/city-page";
import { ROUTES } from "@/config/routes";
import { gandhinagar } from "@/content/cities";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = () => pageMetadata(ROUTES.gandhinagar);

export default function GandhinagarPage() {
  return <CityPage content={gandhinagar} />;
}
