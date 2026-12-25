import { ThemePage } from "@/components/pages/ShelfPage";
import { themes } from "@/lib/books";
import { shelfMeta } from "@/lib/meta";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => themes.map(({ id }) => ({ id }));
export const generateMetadata = async ({ params }: Props) => shelfMeta("ar", (await params).id, "theme");

export default async function Page({ params }: Props) {
  return <ThemePage id={(await params).id} locale="ar" />;
}
