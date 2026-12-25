import { OrderPage } from "@/components/pages/OrderPage";
import { orderMeta } from "@/lib/meta";

export const metadata = orderMeta("en");

export default function Page() {
  return <OrderPage locale="en" />;
}
