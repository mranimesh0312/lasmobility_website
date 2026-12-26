import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("school-transport");

export default function Page() {
  return <OperationRoute slug="school-transport" />;
}
