
import { checkRole } from "@/lib/checkRole";
import GroupTravelClient from "./GroupTravelClient";

export default async function GroupTravelPage() {
    await checkRole(["ADMIN"]);

    return <GroupTravelClient />;
}
