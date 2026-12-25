import { ShelfPage } from "@/components/pages/ShelfPage";
import { shelves } from "@/lib/books";
import { shelfMeta } from "@/lib/meta";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => shelves.map(({ id }) => ({ id }));
export const generateMetadata = async ({ params }: Props) => shelfMeta("en", (await params).id);

export default async function Page({ params }: Props) {
  return <ShelfPage id={(await params).id} locale="en" />;
}
