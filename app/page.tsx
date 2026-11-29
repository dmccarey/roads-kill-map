import { Suspense } from "react";
import MapExperience from "@/components/map-experience";

export default function Home() {
  return (
    <Suspense fallback={<div className="rk-boot" />}>
      <MapExperience />
    </Suspense>
  );
}
