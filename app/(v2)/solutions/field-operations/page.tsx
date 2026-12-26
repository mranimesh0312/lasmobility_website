import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("field-operations");

export default function Page() {
  return <OperationRoute slug="field-operations" />;
}
