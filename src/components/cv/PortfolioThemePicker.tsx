import { CheckCircle2, Palette } from "lucide-react";
import { PORTFOLIO_THEMES, type PortfolioTheme } from "@/lib/portfolio";

export function PortfolioThemePicker({
  value,
  onChange,
  disabled,
}: {
  value: PortfolioTheme;
  onChange: (theme: PortfolioTheme) => void;
  disabled: boolean;
}) {
  return (
    <fieldset
      disabled={disabled}
      className="portfolio-editor min-w-0 rounded-2xl border border-green-900/30 bg-white p-4 sm:p-6"
    >
      <legend className="flex items-center gap-2 px-2 font-display text-lg font-bold text-green-950">
        <Palette className="size-5" aria-hidden="true" /> Desain situs
      </legend>
      <p className="text-sm text-gray-700">
        Pilih tampilan yang paling cocok dengan bidangmu. Bisa diganti kapan saja.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {PORTFOLIO_THEMES.map((theme) => {
          const checked = theme.id === value;
          return (
            <label
              key={theme.id}
              className={`relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-white transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#175da8] motion-reduce:transition-none ${checked ? "border-green-800" : "border-gray-200 hover:border-gray-400"}`}
            >
              <input
                type="radio"
                name="portfolio-theme"
                value={theme.id}
                checked={checked}
                onChange={() => onChange(theme.id)}
                className="sr-only"
              />
              <ThemeThumb id={theme.id} />
              <span className="flex items-start justify-between gap-2 p-3">
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-gray-900">{theme.name}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-gray-600">
                    {theme.description}
                  </span>
                </span>
                {checked && (
                  <CheckCircle2 className="size-5 shrink-0 text-green-800" aria-hidden="true" />
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type ThumbStyle = {
  body: string;
  hero: string;
  heroBorder?: string;
  kicker: string;
  name: string;
  nameBg?: string;
  sub: string;
  portrait: string;
  portraitRadius: string;
  portraitRing?: string;
  grid: boolean;
  card: string;
  cardLine: string;
  cardShadow?: string;
  title: string;
  meta: string;
  radius: number;
};

/** Gaya miniatur per tema; warnanya mengikuti portfolio.css. */
const THUMBS: Record<PortfolioTheme, ThumbStyle> = {
  hutan: {
    body: "#faf9f4",
    hero: "#103f35",
    kicker: "#e2f59c",
    name: "#ffffff",
    sub: "#cee3d7",
    portrait: "#b2ce9e",
    portraitRadius: "50% 50% 4px 4px",
    grid: false,
    card: "transparent",
    cardLine: "#b6c3b5",
    title: "#1f2937",
    meta: "#2f6b4f",
    radius: 5,
  },
  kertas: {
    body: "#ffffff",
    hero: "#ffffff",
    heroBorder: "2px solid #111",
    kicker: "#c2410c",
    name: "#111111",
    sub: "#4a4a4a",
    portrait: "#d9d9d6",
    portraitRadius: "0",
    grid: false,
    card: "transparent",
    cardLine: "#111111",
    title: "#111111",
    meta: "#c2410c",
    radius: 0,
  },
  senja: {
    body: "#fbf1e6",
    hero: "#fbf1e6",
    kicker: "#9a3b22",
    name: "#2d1e17",
    sub: "#6b4f42",
    portrait: "#f2b99b",
    portraitRadius: "50%",
    grid: true,
    card: "#fffaf4",
    cardLine: "#e6cbb3",
    title: "#2d1e17",
    meta: "#b5482c",
    radius: 8,
  },
  malam: {
    body: "#0d1117",
    hero: "#0d1117",
    kicker: "#7cf2c3",
    name: "#e6edf3",
    sub: "#9aa7b8",
    portrait: "#1c2430",
    portraitRadius: "6px",
    portraitRing: "0 0 0 2px #7cf2c3",
    grid: true,
    card: "#161b22",
    cardLine: "#2d3743",
    title: "#e6edf3",
    meta: "#7cf2c3",
    radius: 5,
  },
  pop: {
    body: "#fffdf5",
    hero: "#f7d55c",
    heroBorder: "2px solid #111",
    kicker: "#f07470",
    name: "#111111",
    sub: "#2b2b2b",
    portrait: "#9fd8f0",
    portraitRadius: "0",
    portraitRing: "3px 3px 0 #111, 0 0 0 1.5px #111",
    grid: true,
    card: "#fff1b8",
    cardLine: "#111111",
    cardShadow: "2px 2px 0 #111",
    title: "#111111",
    meta: "#b4231b",
    radius: 0,
  },
  retro: {
    body: "#fdf6e3",
    hero: "#fdf6e3",
    heroBorder: "2px solid #1a1a1a",
    kicker: "#1a1a1a",
    name: "#1a1a1a",
    nameBg: "#ffdc58",
    sub: "#3a3a3a",
    portrait: "#ffdc58",
    portraitRadius: "6px",
    portraitRing: "3px 3px 0 #1a1a1a, 0 0 0 1.5px #1a1a1a",
    grid: true,
    card: "#fffdf6",
    cardLine: "#1a1a1a",
    cardShadow: "2px 2px 0 #1a1a1a",
    title: "#1a1a1a",
    meta: "#a3431b",
    radius: 5,
  },
};

/** Miniatur tata letak tiap tema supaya pengguna bisa membandingkan sekilas. */
function ThemeThumb({ id }: { id: PortfolioTheme }) {
  const style = THUMBS[id];
  return (
    <span
      aria-hidden="true"
      className="block aspect-[4/3] w-full"
      style={{ background: style.body }}
    >
      <span
        className="flex h-[52%] flex-col items-center justify-center gap-[5px] px-[9%]"
        style={{ background: style.hero, borderBottom: style.heroBorder }}
      >
        <span
          className="aspect-square w-[17%]"
          style={{
            background: style.portrait,
            borderRadius: style.portraitRadius,
            boxShadow: style.portraitRing,
          }}
        />
        <span className="h-[3px] w-[18%] rounded-full" style={{ background: style.kicker }} />
        {style.nameBg ? (
          <span
            className="block w-[62%] -rotate-1 px-[4%] py-[3px]"
            style={{ background: style.nameBg }}
          >
            <span className="block h-[6px] w-full" style={{ background: style.name }} />
          </span>
        ) : (
          <span
            className="h-[8px] w-[58%]"
            style={{ background: style.name, borderRadius: style.radius }}
          />
        )}
        <span
          className="h-[4px] w-[38%] rounded-full opacity-70"
          style={{ background: style.sub }}
        />
      </span>
      <span
        className={`grid gap-[6%] px-[9%] pt-[6%] ${style.grid ? "grid-cols-2" : "grid-cols-1"}`}
      >
        {[0, 1].map((item) => (
          <span
            key={item}
            className="flex flex-col gap-[4px]"
            style={{
              background: style.grid ? style.card : "transparent",
              border: style.grid ? `1px solid ${style.cardLine}` : undefined,
              borderTop: `1px solid ${style.cardLine}`,
              borderRadius: style.grid ? style.radius : 0,
              boxShadow: style.cardShadow,
              padding: style.grid ? "6%" : "5px 0",
            }}
          >
            <span className="h-[5px] w-[70%] rounded-full" style={{ background: style.title }} />
            <span className="h-[3px] w-[45%] rounded-full" style={{ background: style.meta }} />
          </span>
        ))}
      </span>
    </span>
  );
}
