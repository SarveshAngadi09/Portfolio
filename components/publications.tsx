import { ExternalLink, Github, FileText } from "lucide-react"
import { SectionLabel } from "./about"

const SELF = "S. Angadi"

const publications = [
  {
    title: "Trusting MedSAM under Distribution Shift",
    authors: ["S. Angadi", "A. Briassouli"],
    short: "ACCV '26",
    venue:
      "ACCV 2026 Workshop on Trustworthy Foundation Models in Medical Imaging (TrustFMI), pp. 40–49",
    status: "Published · Oral",
    links: [
      {
        label: "Paper",
        href: "https://openaccess.thecvf.com/content/ACCV2026W/TrustFMI/html/Angadi_Trusting_MedSAM_under_Distribution_Shift_ACCVW_2026_paper.html",
        icon: FileText,
      },
    ],
  },
  {
    title: "Geometry-Aware Trajectory State Modeling for Few-Shot Action Recognition",
    authors: [
      "Z. Miao",
      "M. Haralović",
      "S. Levendeev",
      "S. Angadi",
      "J. Ferdous",
      "D.-C. Ploesteanu",
      "J. Guo",
      "E. Talavera",
    ],
    short: "WACV '27",
    venue: "WACV 2027 · Main Conference · Oral presentation",
    status: "Accepted · Oral",
    abstract:
      "GeoTRAM models few-shot actions through ordered 2.5D trajectory states and their evolving geometric interactions. Its quality-filtered point sampling, StateMotion and RelMotion modules, and complementary appearance, motion, and depth cues improve recognition on motion-centric benchmarks. With 32 tracked points, it outperforms 256-point Trokens on both Something-Something V2 benchmarks while reducing GFLOPs by 89%.",
    links: [
      {
        label: "Paper",
        href: "https://arxiv.org/abs/2610.38482",
        icon: FileText,
      },
      {
        label: "Code",
        href: "https://github.com/MiaoMeow98/GeoTRAM",
        icon: Github,
      },
      {
        label: "Project page",
        href: "https://miaomeow98.github.io/GeoTRAM-project-page/",
        icon: ExternalLink,
      },
      {
        label: "WACV listing",
        href: "https://wacv.thecvf.com/virtual/2027/poster/2154",
        icon: ExternalLink,
      },
    ],
  },
]

export function Publications() {
  return (
    <section id="publications" className="px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <SectionLabel index="03" label="Publications" />
        <h2 className="mt-2 reveal text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Research
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Peer-reviewed work on the reliability of vision foundation models and few-shot video understanding.
        </p>

        <div className="mt-12 space-y-4">
          {publications.map((pub) => (
            <article
              key={pub.title}
              className="group glow-card reveal rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60">
                    <span className="text-gradient font-mono text-sm font-bold">{pub.short}</span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-card-foreground">{pub.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {pub.authors.map((author, i) => (
                        <span key={author}>
                          {author === SELF ? (
                            <span className="font-semibold text-foreground">{author}</span>
                          ) : (
                            author
                          )}
                          {i < pub.authors.length - 1 && ", "}
                        </span>
                      ))}
                    </p>
                    <p className="mt-1 text-sm italic text-muted-foreground/80">{pub.venue}</p>
                    {pub.abstract && (
                      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                        {pub.abstract}
                      </p>
                    )}
                  </div>
                </div>
                <span className="shrink-0 self-start rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs text-primary">
                  {pub.status}
                </span>
              </div>
              {pub.links && (
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 sm:pl-24">
                  {pub.links.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
