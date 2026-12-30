import { CityPage } from "@/components/city/city-page";
import { ROUTES } from "@/config/routes";
import { ahmedabad } from "@/content/cities";
import { pageMetadata } from "@/lib/seo/metadata";

export const generateMetadata = () => pageMetadata(ROUTES.ahmedabad);

export default function AhmedabadPage() {
  return <CityPage content={ahmedabad} />;
}
