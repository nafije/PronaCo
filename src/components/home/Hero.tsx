import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { paths } from "@/constants/routes";
import { media, properties, propertyBySlug, propertyTypes, typeLabels, zoneByKey, zones, type Property } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { gsap, introDone, reducedMotion } from "@/lib/motion";
import { MediaView } from "@/components/site/MediaView";
import { budgets } from "@/components/site/SearchBar";

const featured = ["vile-moderne-me-pishine-farke", "vile-dykateshe-lunder", "apartament-2-1-komuna-parisit"]
  .map(propertyBySlug)
  .filter((p): p is Property => Boolean(p));

/** "€890k", "€1.15M" — compact enough for the glass cards. */
const shortPrice = (n: number) => (n >= 1_000_000 ? `€${+(n / 1_000_000).toFixed(2)}M` : n >= 1000 ? `€${Math.round(n / 1000)}k` : `€${n}`);

const glass = "border border-white/30 bg-white/15 backdrop-blur-[18px] backdrop-saturate-[1.2]";

/** Glass search pill: on phones only the location field shows, the rest join from `sm` up. */
function GlassSearch() {
  const { t, tr } = useLang();
  const navigate = useNavigate();
  const [zone, setZone] = useState("");
  const [type, setType] = useState("");
  const [max, setMax] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ qellimi: "shitje" });
    if (zone) params.set("zona", zone);
    if (type) params.set("tipi", type);
    if (max) params.set("max", max);
    navigate(`${paths.properties}?${params}`);
  };

  const field = "w-full cursor-pointer appearance-none truncate bg-transparent text-[15px] font-medium text-paper outline-none [&>option]:text-ink";
  const label = "block text-[10.5px] font-semibold tracking-[0.16em] uppercase opacity-75";

  return (
    <form onSubmit={submit} data-hero-search className={`mt-6 flex w-full max-w-[640px] items-center rounded-full p-1.5 sm:mt-7 ${glass}`}>
      <label className="min-w-0 flex-1 px-5 py-1.5 sm:border-r sm:border-white/25">
        <span className={label}>{t("Zona", "Location")}</span>
        <select className={field} value={zone} onChange={(e) => setZone(e.target.value)}>
          <option value="">{t("Të gjitha zonat", "All areas")}</option>
          {zones.map((z) => (
            <option key={z.key} value={z.key}>
              {tr(z.name)}
            </option>
          ))}
        </select>
      </label>
      <label className="hidden min-w-0 flex-1 border-r border-white/25 px-5 py-1.5 sm:block">
        <span className={label}>{t("Tipi", "Type")}</span>
        <select className={field} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t("Çdo tip", "Any type")}</option>
          {propertyTypes.map((pt) => (
            <option key={pt} value={pt}>
              {tr(typeLabels[pt])}
            </option>
          ))}
        </select>
      </label>
      <label className="hidden min-w-0 flex-1 px-5 py-1.5 sm:block">
        <span className={label}>{t("Buxheti", "Budget")}</span>
        <select className={field} value={max} onChange={(e) => setMax(e.target.value)}>
          <option value="">{t("Çdo buxhet", "Any budget")}</option>
          {budgets.shitje.map((b) => (
            <option key={b} value={b}>
              {t("Deri në", "Up to")} {shortPrice(b)}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        aria-label={t("Kërko", "Search")}
        className="group grid size-12 flex-none place-items-center rounded-full bg-paper text-ink transition-colors hover:bg-clay hover:text-paper sm:size-14"
      >
        <ArrowRight className="size-5 transition-transform duration-500 group-hover:translate-x-0.5" />
      </button>
    </form>
  );
}

/**
 * Hero, version B: the footage sits in an inset rounded card. On load the card opens out from a
 * clip and the headline rises line by line; on scroll the card eases back while the copy lifts away.
 */
export function Hero() {
  const { t, tr } = useLang();
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el || reducedMotion()) return;
    let cancelled = false;
    const ctx = gsap.context(() => {
      gsap.set("[data-hero-media]", { scale: 1.12 });
      gsap.set("[data-hero-line]", { yPercent: 110 });
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
        .to("[data-card]", { scale: 0.92, ease: "none" }, 0)
        .to("[data-hero-copy], [data-hero-featured]", { yPercent: -25, autoAlpha: 0, ease: "none" }, 0);
    }, el);

    introDone.then(() => {
      if (cancelled) return;
      ctx.add(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .fromTo("[data-card]", { clipPath: "inset(6% 6% 6% 6% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.5, ease: "expo.inOut" }, 0)
          .to("[data-hero-media]", { scale: 1, duration: 5, ease: "power2.out" }, 0)
          .from("[data-hero-chip]", { y: -16, autoAlpha: 0, duration: 1 }, 0.6)
          .from("[data-hero-eyebrow]", { y: 14, autoAlpha: 0, duration: 1 }, 0.7)
          .to("[data-hero-line]", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.75)
          .from("[data-hero-search], [data-hero-mini]", { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.1 }, 1.15)
          .from("[data-hero-featured]", { x: 40, autoAlpha: 0, duration: 1.2 }, 1.3)
          .from("[data-hero-row]", { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 1.5);
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <>
      <section ref={section} className="relative h-svh min-h-[640px] bg-cream p-2.5 sm:p-3.5">
        <div
          data-card
          className="relative size-full overflow-hidden rounded-[26px] bg-[#cfc6b8] text-paper will-change-transform sm:rounded-[30px]"
        >
          <MediaView
            item={{ image: media("beach-villa.jpg"), video: media("beach-villa.mp4") }}
            alt={t("Vilë moderne buzë detit", "Modern beachfront villa")}
            eager
            data-hero-media=""
            className="absolute inset-0 size-full object-cover brightness-[1.16] contrast-[1.04] saturate-[1.06]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,22,20,.28)_0%,rgba(23,22,20,0)_22%,rgba(23,22,20,0)_45%,rgba(23,22,20,.62)_100%)]" />

          {/* Live-listings chip */}
          <div
            data-hero-chip
            className={`absolute top-[70px] left-4 z-10 flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium sm:top-24 sm:right-6 sm:left-auto ${glass}`}
          >
            <span className="size-[7px] rounded-full bg-[#7ee0a1] shadow-[0_0_0_4px_rgba(126,224,161,.25)]" />
            {t(`${properties.length} prona të reja këtë javë`, `${properties.length} new homes this week`)}
          </div>

          {/* Headline + search */}
          <div data-hero-copy className="absolute inset-x-5 bottom-5 z-10 sm:inset-x-auto sm:bottom-11 sm:left-11 sm:w-[min(780px,62vw)]">
            <div data-hero-eyebrow className="text-[12.5px] font-semibold tracking-[0.24em] uppercase opacity-90">
              Tirana · Durrës · Golem
            </div>
            <h1 className="mt-4 font-serif text-[clamp(3.2rem,7.4vw,7rem)] leading-[0.95] font-light tracking-[-0.04em]">
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-line className="inline-block">
                  {t("Gjeni shtëpinë", "Find the home")}
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span data-hero-line className="inline-block">
                  {t("që ndihet si ", "that feels like ")}
                  <em>{t("e juaja.", "yours.")}</em>
                </span>
              </span>
            </h1>

            <GlassSearch />

            {/* Phones: featured homes as three mini cards */}
            <div data-hero-mini className="mt-3.5 flex gap-2 sm:hidden">
              {featured.map((p) => (
                <Link key={p.slug} to={paths.property(p.slug)} className={`flex flex-1 flex-col gap-1.5 rounded-2xl p-2 text-xs ${glass}`}>
                  <img src={p.cover.image} alt="" className="h-16 w-full rounded-[11px] object-cover" />
                  <b className="truncate font-serif text-sm font-normal">{tr(zoneByKey[p.zone].name)}</b>
                  {shortPrice(p.price)}
                </Link>
              ))}
            </div>
          </div>

          {/* Desktop: featured homes panel */}
          <div data-hero-featured className={`absolute right-6 bottom-6 z-10 hidden w-[330px] rounded-3xl p-4 lg:block ${glass}`}>
            <div className="flex justify-between text-xs font-semibold tracking-[0.16em] uppercase opacity-90">
              <span>{t("Të përzgjedhura", "Featured")}</span>
              <span>01 — 0{featured.length}</span>
            </div>
            {featured.map((p) => (
              <Link
                key={p.slug}
                to={paths.property(p.slug)}
                data-hero-row
                className="mt-3 flex items-center gap-3 rounded-2xl bg-white/12 p-2 transition-colors hover:bg-white/22"
              >
                <img src={p.cover.image} alt="" className="size-[58px] flex-none rounded-xl object-cover" />
                <span className="min-w-0">
                  <strong className="block truncate font-serif text-[17px] font-normal">{tr(zoneByKey[p.zone].name)}</strong>
                  <span className="block truncate text-[13px] opacity-85">
                    {tr(typeLabels[p.type])} · {p.layout}
                  </span>
                </span>
                <em className="ml-auto text-sm font-semibold not-italic">{shortPrice(p.price)}</em>
              </Link>
            ))}
            <Link to={paths.properties} className="mt-3 block text-center text-[13px] font-semibold opacity-95 hover:opacity-100">
              {t(`Shikoni të ${properties.length} pronat →`, `View all ${properties.length} homes →`)}
            </Link>
          </div>
        </div>
      </section>

      {/* Neighbourhood ticker */}
      <div className="relative z-10 overflow-hidden border-b border-ink/10 bg-cream py-5">
        <div className="flex w-max animate-marquee gap-10 pr-10">
          {[...zones, ...zones].map((zone, i) => (
            <span key={i} className={`flex items-center gap-10 font-serif text-2xl whitespace-nowrap italic ${i % 2 ? "text-outline text-ink/60" : "text-ink/70"}`}>
              {tr(zone.name)}
              <span className="size-1.5 rounded-full bg-clay" />
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
