
import { checkRole } from "@/lib/checkRole";
import AirlinePolicyCategoriesClient from "./AirlinePolicyCategoriesClient";

export default async function AirlinePolicyCategoriesPage() {
    await checkRole(["ADMIN"]);

    return <AirlinePolicyCategoriesClient />;
}
