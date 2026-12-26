import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("employee-transport");

export default function Page() {
  return <OperationRoute slug="employee-transport" />;
}
