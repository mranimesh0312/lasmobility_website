import OperationRoute, { operationMeta } from "@/components/pages/solutions/operations/OperationRoute";

export const metadata = operationMeta("enterprise-fleet");

export default function Page() {
  return <OperationRoute slug="enterprise-fleet" />;
}
