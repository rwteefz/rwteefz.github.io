import Link from "next/link";
import { FriendlyLinks } from "@/app/FriendlyLinks";
import { ProfileCard } from "@/app/ProfileCard";
import { ProjectFilter } from "@/app/ProjectFilter";
import { visibleSections } from "@/app/sections";
import { SiteHeader } from "@/app/SiteHeader";
import { posts } from "@/app/posts";
import siteData from "@/content/site.json";

const isExternal = (url: string) => /^https?:/.test(url);

const linkProps = (url: string) =>
  isExternal(url) ? { target: "_blank", rel: "noreferrer" } : {};

function Now() {
  return (
    <ul className="now-list">
      {siteData.now.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/**
 * Oldest first, so the list reads as a progression. A date with a month
 * ("2026-06") takes its place on that timeline; one with only a year, or none
 * at all, keeps to the end in the order site.json lists it.
 */
const when = (date: string) => {
  const [year, month] = String(date ?? "").split("-");
  return month ? Number(year) * 12 + Number(month) : Number.POSITIVE_INFINITY;
};

const projects = [...siteData.projects].sort((a, b) => when(a.date) - when(b.date));

// Written in site.json, and empty until the first award is added there, so
// the shape is declared here rather than inferred from an empty list.
type Honour = {
  period: string;
  title: string;
  prize?: string;
  issuer: string;
  url?: string;
  detail?: string;
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july",
  "august", "september", "october", "november", "december"];

/**
 * A point on the calendar for an award's "When", however it was written:
 * "December 2025", "2025-12" and a bare "2025" all place. Anything without a
 * year sorts to the end. Years step by 13 so a bare year (month 0) never ties
 * with December of the year before.
 */
const at = (period: string) => {
  const text = String(period ?? "").toLowerCase();
  const year = Number(text.match(/\d{4}/)?.[0] ?? 0);
  if (!year) return Number.NEGATIVE_INFINITY;

  const named = MONTHS.findIndex((month) => text.includes(month));
  const numeric = text.match(/\d{4}\s*[-/]\s*(\d{1,2})/);
  const month = named >= 0 ? named + 1 : numeric ? Number(numeric[1]) : 0;
  return year * 13 + month;
};

// Newest first, whatever order site.json happens to list them.
const honours = [...(siteData.honours as Honour[])].sort((a, b) => at(b.period) - at(a.period) || 0);

// The list itself is a client component: filtering by subject happens in the
// browser, with no page to fetch between one subject and the next.
function Projects() {
  return <ProjectFilter projects={projects} />;
}

function Education() {
  return (
    // rows--cv: heading, qualification and dates share one grid, so the same
    // kind of thing sits in the same column on every line.
    <div className="rows rows--cv">
      {siteData.education.map((item) => (
        <article className="row" key={`${item.period}-${item.title}`}>
          <h3>
            {item.url ? (
              <a className="row__site" href={item.url} {...linkProps(item.url)}>
                {item.title}
              </a>
            ) : (
              item.title
            )}
            {item.logo ? (
              <>
                {/* A non-breaking space keeps the crest on the name's last line. */}
                {"\u00a0"}
                {/* Decorative: the school's name is right next to it. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="row__logo" src={item.logo} alt="" />
              </>
            ) : null}
          </h3>
          <span className="row__qual">{item.place}</span>
          <span className="row__aside">
            {item.city ? <span className="row__city">{item.city}</span> : null}
            {item.period}
          </span>
          {item.detail ? <p className="row__detail">{item.detail}</p> : null}
        </article>
      ))}
    </div>
  );
}

/**
 * Awards, scholarships, prizes and titles — on the Education grid, so the name,
 * the prize and the year sit in the same three columns the entries above them
 * use. The body that gave the award, and any detail, take the full width below.
 */
function Honours() {
  return (
    <div className="rows rows--cv">
      {honours.map((item) => (
        <article className="row" key={`${item.period}-${item.title}`}>
          <h3>
            {/* Always a new tab: the link goes to a scan of the certificate,
                not to a page of this site, so the reader keeps their place. */}
            {item.url ? (
              <a className="row__site" href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            ) : (
              item.title
            )}
          </h3>
          {/* Rendered even when empty, so an award without a prize does not
              pull the year out of its column. */}
          <span className="row__qual">{item.prize}</span>
          <span className="row__aside">{item.period}</span>
          {item.issuer ? <p className="row__issuer">{item.issuer}</p> : null}
          {item.detail ? <p className="row__detail">{item.detail}</p> : null}
        </article>
      ))}
    </div>
  );
}

function Activities() {
  return (
    <div className="rows rows--cv">
      {siteData.activities.map((item) => (
        <article className="row" key={`${item.period}-${item.title}`}>
          <h3>{item.title}</h3>
          <span className="row__qual">{item.role}</span>
          <span className="row__aside">{item.period}</span>
          {item.detail ? <p className="row__detail">{item.detail}</p> : null}
        </article>
      ))}
    </div>
  );
}

const homeLimit = Math.max(1, Number(siteData.pagination?.homeLimit) || 4);

function Writing() {
  return (
    <>
      <div className="rows">
        {posts.slice(0, homeLimit).map((post) => (
          <Link className="row" key={post.slug} href={`/writing/${post.slug}`}>
            <div className="row__top">
              <h3>
                {post.title} <span className="row__arrow">→</span>
              </h3>
              <span className="row__aside">{post.date}</span>
            </div>
            <p>{post.summary}</p>
          </Link>
        ))}
      </div>

      {posts.length > homeLimit ? (
        <Link className="see-all" href="/writing">
          All {posts.length} articles →
        </Link>
      ) : null}
    </>
  );
}

// Which sections exist, and in what order, is decided by site.json.
const SECTIONS: Record<string, () => React.ReactElement> = {
  now: Now,
  projects: Projects,
  education: Education,
  honours: Honours,
  activities: Activities,
  writing: Writing,
};

// Its own label from site.json, but its list lives behind the accordion
// trigger at the bottom of the page rather than in the section flow above —
// see FriendlyLinks.
const linksLabel = siteData.sections.find((section) => section.key === "links")?.label ?? "Links";

export function ExamArchive() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <SiteHeader />

      <main className="page page--aside" id="main-content">
        <ProfileCard />

        <div className="page__body">
          <section className="hero" id="top">
            <h1>{siteData.profile.name}</h1>
            <p className="hero__tagline">{siteData.profile.motto}</p>
            {/* A blank line in site.json starts a new paragraph. */}
          {siteData.site.introduction.split(/\n{2,}/).map((para) => (
            <p className="hero__lead" key={para.slice(0, 40)}>
              {para.trim()}
            </p>
          ))}
          </section>

          {visibleSections
            .filter((section) => section.key in SECTIONS)
            .map((section) => {
              const Body = SECTIONS[section.key];
              return (
                <section className="section" id={section.key} key={section.key}>
                  <p className="section-label">{section.label}</p>
                  <Body />
                </section>
              );
            })}

          <section className="contact" id="contact">
            <p className="section-label">{siteData.contact.title}</p>
            <p>{siteData.contact.text}</p>
            {[siteData.contact.email, siteData.contact.emailAlt]
              .filter(Boolean)
              .map((address) => (
                <a className="contact__link" key={address} href={`mailto:${address}`}>
                  {address}
                </a>
              ))}
          </section>

          <footer className="site-footer">
            <span>{siteData.site.footer}</span>
            <span>Updated {siteData.site.updated}</span>
            <a className="to-top" href="#top">↑ Top</a>
          </footer>

          <FriendlyLinks items={siteData.links} label={linksLabel} id="links" />
        </div>
      </main>
    </>
  );
}
