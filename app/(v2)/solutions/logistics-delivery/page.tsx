import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("logistics-delivery");

export default function Page() {
  return <OperationRoute slug="logistics-delivery" />;
}
