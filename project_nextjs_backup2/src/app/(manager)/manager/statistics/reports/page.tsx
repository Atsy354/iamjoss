import { Suspense } from "react";
import { ReportsClient } from "./reports-client";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ReportsClient />
        </Suspense>
    );
}
