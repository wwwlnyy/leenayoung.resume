import type { CaseStudy, Project } from "@content/types";
import type { PrintContact, PrintContent } from "@/lib/printContent";
import { PrintCase } from "./PrintCase";
import { PrintPage, PrintPageHeader } from "./PrintPage";
import { PrintProjectOverview } from "./PrintProjectOverview";
import { PrintRow } from "./PrintRow";
import { SiteQr } from "./SiteQr";

// 페이지 번호. 목차와 folio가 같은 값을 쓰도록 한곳에서 관리
const PAGE = {
  cover: 1,
  toc: 2,
  easyplusOverview: 3,
  easyplusGame: 4,
  easyplusCommerce: 5,
  scouterOverview: 6,
  scouterCases: 7,
  closing: 8,
} as const;

const SCOUTER_TROUBLESHOOTING_IDS = ["component-split", "server-state", "batch-delete", "data-fetching"] as const;

function findCase(project: Project, id: string): CaseStudy {
  const found = project.cases.find((caseStudy) => caseStudy.id === id);
  if (!found) throw new Error(`[print] ${project.slug}에 사례 ${id}가 없음`);
  return found;
}

interface TocEntry {
  project: Project;
  startPage: number;
  sections: readonly { title: string; page: number }[];
}

function buildToc(easyplus: Project, scouter: Project): readonly TocEntry[] {
  const title = (project: Project, ids: readonly string[]) => ids.map((id) => findCase(project, id).title).join(" · ");
  return [
    {
      project: easyplus,
      startPage: PAGE.easyplusOverview,
      sections: [
        { title: "개요", page: PAGE.easyplusOverview },
        { title: title(easyplus, ["game-state", "accessibility"]), page: PAGE.easyplusGame },
        { title: title(easyplus, ["commerce", "productivity"]), page: PAGE.easyplusCommerce },
      ],
    },
    {
      project: scouter,
      startPage: PAGE.scouterOverview,
      sections: [
        { title: "개요", page: PAGE.scouterOverview },
        { title: `${title(scouter, ["mail-variables"])} · 트러블슈팅`, page: PAGE.scouterCases },
      ],
    },
  ];
}

function ContactList({ contacts, labelWidth }: { contacts: readonly PrintContact[]; labelWidth: string }) {
  return (
    <dl className="grid gap-y-[2mm]" style={{ gridTemplateColumns: `${labelWidth} 1fr` }}>
      {contacts.map(({ label, value, href }) => (
        <div key={label} className="contents">
          <dt className="text-sub">{label}</dt>
          <dd>{href ? <a href={href}>{value}</a> : value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface PageProps {
  content: PrintContent;
}

function CoverPage({ content }: PageProps) {
  return (
    <PrintPage pageNumber={PAGE.cover} folioLabel={content.folioLabel} hideFolio>
      <div className="mt-auto mb-auto">
        <p className="text-[10pt] font-medium text-accent">Portfolio</p>
        <h1 className="mt-[3mm] text-[40pt] leading-none font-bold tracking-tight">{content.coverTitle}</h1>
        <p className="mt-[4mm] text-[13pt] text-sub">{content.coverSubtitle}</p>
      </div>
      <div className="border-t border-ink pt-[5mm] text-[9.5pt]">
        <ContactList contacts={content.coverContacts} labelWidth="22mm" />
      </div>
    </PrintPage>
  );
}

function TocPage({ content }: PageProps) {
  return (
    <PrintPage pageNumber={PAGE.toc} folioLabel={content.folioLabel}>
      <PrintPageHeader eyebrow="Contents" title="목차" />

      {buildToc(content.easyplus, content.scouter).map(({ project, startPage, sections }) => (
        <section
          key={project.slug}
          aria-labelledby={`toc-${project.slug}`}
          className="mb-[10mm] border-t border-ink pt-[4mm]"
        >
          <div className="flex items-baseline justify-between">
            <h3 id={`toc-${project.slug}`} className="text-[14pt] font-bold">
              {project.title}
            </h3>
            <span className="text-[11pt] font-medium text-accent">{startPage}</span>
          </div>
          <p className="mt-[1mm] text-sub">
            {project.organization} · {project.period} · {project.role}
          </p>
          <p className="mt-[1mm]">{project.keywords.map((keyword) => `#${keyword}`).join("  ")}</p>

          <ol className="mt-[3mm]">
            {sections.map((section) => (
              <li key={section.title} className="flex justify-between border-t border-line py-[1.8mm]">
                <span>{section.title}</span>
                <span className="text-sub">{section.page}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section aria-labelledby="toc-others" className="border-t border-ink pt-[4mm]">
        <div className="flex items-baseline justify-between">
          <h3 id="toc-others" className="text-[14pt] font-bold">
            그 외 프로젝트 · 활동
          </h3>
          <span className="text-[11pt] font-medium text-accent">{PAGE.closing}</span>
        </div>
      </section>
    </PrintPage>
  );
}

function ClosingPage({ content }: PageProps) {
  const siteHost = content.siteUrl?.replace(/^https?:\/\//, "");
  return (
    <PrintPage pageNumber={PAGE.closing} folioLabel={content.folioLabel}>
      <PrintPageHeader eyebrow="Others" title="그 외 프로젝트 · 활동" />

      <section aria-labelledby="closing-projects" className="mb-[6mm]">
        <h3 id="closing-projects" className="mb-[2mm] text-[11.5pt] font-bold">
          그 외 프로젝트
        </h3>
        {content.minorProjects.map((project) => (
          <PrintRow key={project.title} label={project.period}>
            <p className="font-medium">
              {project.title} <span className="font-normal text-sub">· {project.organization}</span>
            </p>
            <p>{project.summary}</p>
          </PrintRow>
        ))}
      </section>

      <section aria-labelledby="closing-activities">
        <h3 id="closing-activities" className="mb-[2mm] text-[11.5pt] font-bold">
          그 외 활동
        </h3>
        {content.otherActivities.map((activity) => (
          <PrintRow key={activity.title} label={activity.period}>
            <p className="font-medium">
              {activity.title} <span className="font-normal text-sub">· {activity.role}</span>
            </p>
            {activity.description && <p>{activity.description}</p>}
          </PrintRow>
        ))}
      </section>

      <section aria-labelledby="closing-contact" className="mt-auto mb-[10mm] border-t border-ink pt-[6mm]">
        <h2 id="closing-contact" className="text-[17pt] font-bold">
          감사합니다
        </h2>
        <div className="mt-[5mm] flex items-end justify-between">
          <ContactList contacts={content.closingContacts} labelWidth="18mm" />
          {content.siteUrl && (
            <figure className="text-center">
              <SiteQr url={content.siteUrl} label={`포트폴리오 사이트 ${siteHost} QR 코드`} />
              <figcaption className="mt-[1.5mm] text-[7.5pt] text-sub">사이트에서 더 보기</figcaption>
            </figure>
          )}
        </div>
      </section>
    </PrintPage>
  );
}

export function PrintDocument({ content }: PageProps) {
  const { easyplus, scouter, folioLabel } = content;
  const game = findCase(easyplus, "game-state");
  const commerce = findCase(easyplus, "commerce");
  const mail = findCase(scouter, "mail-variables");

  return (
    <main className="print-root">
      <CoverPage content={content} />
      <TocPage content={content} />

      <PrintPage pageNumber={PAGE.easyplusOverview} folioLabel={folioLabel}>
        <PrintProjectOverview project={easyplus} images={[...(game.images ?? []), ...(commerce.images ?? [])]} />
      </PrintPage>
      <PrintPage pageNumber={PAGE.easyplusGame} folioLabel={folioLabel}>
        <PrintPageHeader eyebrow={easyplus.title} title="상태 설계와 접근성" />
        <PrintCase caseStudy={game} showImages={false} />
        <PrintCase caseStudy={findCase(easyplus, "accessibility")} />
      </PrintPage>
      <PrintPage pageNumber={PAGE.easyplusCommerce} folioLabel={folioLabel}>
        <PrintPageHeader eyebrow={easyplus.title} title="커머스와 팀 생산성" />
        <PrintCase caseStudy={commerce} showImages={false} />
        <PrintCase caseStudy={findCase(easyplus, "productivity")} />
      </PrintPage>

      <PrintPage pageNumber={PAGE.scouterOverview} folioLabel={folioLabel}>
        <PrintProjectOverview project={scouter} images={mail.images ?? []} />
      </PrintPage>
      <PrintPage pageNumber={PAGE.scouterCases} folioLabel={folioLabel}>
        <PrintPageHeader eyebrow={scouter.title} title="설계와 트러블슈팅" />
        <PrintCase caseStudy={mail} showImages={false} />
        {SCOUTER_TROUBLESHOOTING_IDS.map((id) => (
          <PrintCase key={id} caseStudy={findCase(scouter, id)} />
        ))}
      </PrintPage>

      <ClosingPage content={content} />
    </main>
  );
}
