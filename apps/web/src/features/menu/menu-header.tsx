import { RestaurantLogo } from "@/components/restaurant-logo";
import { tableName } from "@/components/table-name";

type Props = {
  name: string;
  tableLabel: string;
  logo?: string | null;
  cover?: string | null;
};

/** The top of the menu: the cover photo, or the restaurant's main color without one. */
export function MenuHeader({ name, tableLabel, logo, cover }: Props) {
  return (
    <header
      className={`relative pt-[max(2rem,env(safe-area-inset-top))] pb-14 ${cover ? "bg-black text-white" : "bg-accent text-on-accent"}`}
    >
      {cover && (
        <>
          {/* biome-ignore lint/performance/noImgElement: resized once, when the owner uploads it. */}
          <img
            src={cover}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
          {/* Darker at the bottom, so the name is readable on any photo. */}
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/55 to-black/10" />
        </>
      )}
      <div
        className={`relative mx-auto flex max-w-[30rem] items-center gap-4 px-5 md:max-w-4xl ${cover ? "pt-24 md:pt-36" : ""}`}
      >
        {logo && <RestaurantLogo src={logo} />}
        <div className="min-w-0">
          <p className="text-lg">{tableName(tableLabel)}</p>
          <h1 className="mt-1 text-4xl font-semibold tracking-tight break-words">{name}</h1>
        </div>
      </div>
    </header>
  );
}
