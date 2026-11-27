import { PageIntroSkeleton, ToursGridSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageIntroSkeleton />
      <div className="container-vz pb-20">
        <ToursGridSkeleton />
      </div>
    </>
  );
}
