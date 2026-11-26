
import { checkRole } from "@/lib/checkRole";
import AirlinePoliciesClient from "./AirlinePoliciesClient";

export default async function AirlinePoliciesPage() {
    await checkRole(["ADMIN"]);

    return <AirlinePoliciesClient />;
}
