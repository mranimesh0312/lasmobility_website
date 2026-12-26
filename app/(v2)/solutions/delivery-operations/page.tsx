import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("delivery-operations");

export default function Page() {
  return <OperationRoute slug="delivery-operations" />;
}
