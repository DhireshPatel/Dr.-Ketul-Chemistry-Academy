import { HomeSkeleton, SiteHeaderSkeleton } from "@/components/skeletons";

// Shown only on the very first load, while the site layout (navbar/footer data) is still loading.
export default function RootLoading() {
  return (
    <>
      <SiteHeaderSkeleton />
      <HomeSkeleton />
    </>
  );
}
