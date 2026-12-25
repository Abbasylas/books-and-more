import { CategoriesPage } from "@/components/pages/CategoriesPage";
import { categoriesMeta } from "@/lib/meta";

export const metadata = categoriesMeta("ar");

export default function Page() {
  return <CategoriesPage locale="ar" />;
}
