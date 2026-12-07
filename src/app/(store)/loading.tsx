import { getT } from "@/i18n/server";

export default async function Loading() {
  const t = await getT();
  return (
    <div className="container-x min-h-[100svh] py-12" aria-busy="true" aria-label={t("common.loading")}>
      <div className="skeleton h-4 w-40 rounded-sm" />
      <div className="skeleton mt-8 h-14 w-2/3 max-w-xl rounded-sm" />
      <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] rounded-sm" />
            <div className="skeleton mt-4 h-5 w-3/4 rounded-sm" />
            <div className="skeleton mt-2 h-4 w-1/2 rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
