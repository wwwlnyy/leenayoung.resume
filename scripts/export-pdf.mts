// 사용법: pnpm build && pnpm start 로 서버를 띄운 뒤
//   pnpm export:pdf        → exports/portfolio.pdf (/print)
//   pnpm export:pdf:blind  → exports/blind/포트폴리오.pdf (/print/blind, 블라인드 채용 제출용)
// BASE_URL 환경변수로 대상 서버를 바꿀 수 있음 (기본 http://localhost:3000)
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium, type Page } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const IS_BLIND = process.env.BLIND === "1";

const TARGET = IS_BLIND
  ? { path: "/print/blind", output: "exports/blind/포트폴리오.pdf" }
  : { path: "/print", output: "exports/portfolio.pdf" };

// 블라인드 PDF에 남으면 안 되는 단어 (이름·학교·동아리·지역·사이트 주소·전화번호). 대소문자 무시
const BLIND_FORBIDDEN_TERMS = [
  "이나영",
  "나영",
  "leenayoung",
  "숭실",
  "soongsil",
  "yourssu",
  "유어슈",
  "성북",
  "청수",
  "010-",
] as const;

interface OverflowReport {
  index: number;
  overflow: number;
}

async function findOverflows(page: Page): Promise<OverflowReport[]> {
  return page.$$eval(".page", (pages) =>
    pages
      .map((el, i) => ({ index: i + 1, overflow: el.scrollHeight - el.clientHeight }))
      .filter((report) => report.overflow > 0),
  );
}

// PDF에 들어가는 문서 제목, 본문 텍스트, 링크 주소, 이미지 alt·aria-label을 모아 금지어를 찾음
async function findBlindLeaks(page: Page): Promise<string[]> {
  const haystack = await page.evaluate(() => {
    const attrs = Array.from(document.querySelectorAll("[href], [alt], [aria-label], [title]")).flatMap((el) =>
      ["href", "alt", "aria-label", "title"].map((name) => el.getAttribute(name) ?? ""),
    );
    return [document.title, document.body.innerText, ...attrs].join("\n").toLowerCase();
  });
  return BLIND_FORBIDDEN_TERMS.filter((term) => haystack.includes(term.toLowerCase()));
}

async function main(): Promise<void> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(`${BASE_URL}${TARGET.path}`, { waitUntil: "networkidle" });
    if (!response?.ok()) throw new Error(`${TARGET.path} 응답 ${response?.status() ?? "없음"}`);
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.fonts.ready);

    const overflows = await findOverflows(page);
    for (const { index, overflow } of overflows) {
      console.error(`[export-pdf] ${index}페이지가 ${overflow}px 넘침`);
    }

    const leaks = IS_BLIND ? await findBlindLeaks(page) : [];
    if (leaks.length > 0) {
      console.error(`[export-pdf] 블라인드 금지어 발견: ${leaks.join(", ")}`);
    }

    if (overflows.length > 0 || leaks.length > 0) {
      process.exitCode = 1;
      return;
    }

    await mkdir(dirname(TARGET.output), { recursive: true });
    await page.pdf({ path: TARGET.output, format: "A4", printBackground: true, preferCSSPageSize: true });
    console.log(`[export-pdf] ${TARGET.output} 저장 완료`);
    if (IS_BLIND) {
      console.log("[export-pdf] 화면 캡처 이미지 속 이름·이메일은 검사되지 않으니 직접 확인하세요");
    }
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error("[export-pdf] 실패:", error);
  process.exitCode = 1;
});
