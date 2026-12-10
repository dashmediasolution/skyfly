import GroupTravelPage from "./GroupTravelPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("groupTravel");

export default function DealsPage() {
    return <GroupTravelPage />;
}