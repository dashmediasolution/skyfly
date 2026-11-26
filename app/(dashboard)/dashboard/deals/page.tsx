import { checkRole } from "@/lib/checkRole";
import DealsClient from "./DealsClient";

export default async function DealsPage() {
    await checkRole(["ADMIN"]);

    return <DealsClient />;
}