import { OrderPage } from "@/components/pages/OrderPage";
import { orderMeta } from "@/lib/meta";

export const metadata = orderMeta("ar");

export default function Page() {
  return <OrderPage locale="ar" />;
}
