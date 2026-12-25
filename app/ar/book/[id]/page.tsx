import { BookPage } from "@/components/pages/BookPage";
import { books } from "@/lib/books";
import { bookMeta } from "@/lib/meta";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => books.map(({ i }) => ({ id: i }));
export const generateMetadata = async ({ params }: Props) => bookMeta("ar", (await params).id);

export default async function Page({ params }: Props) {
  return <BookPage id={(await params).id} locale="ar" />;
}
