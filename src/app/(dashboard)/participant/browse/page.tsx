"use client";

import { Suspense } from "react";
import BrowseEvents from "@/components/BrowseEvents";

export default function BrowseEventsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <BrowseEvents />
        </Suspense>
    );
}
