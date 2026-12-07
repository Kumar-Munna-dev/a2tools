import CategoryPage from "@/app/components/CategoryPage";
import { CATEGORIES } from "@/app/data/tools";
import { categoryMetadata } from "@/app/utils/seo";

export const metadata = categoryMetadata(CATEGORIES.utility);

export default function Page() {
  return <CategoryPage category="utility" />;
}
