// 블라인드 채용 제출용 PDF(/print/blind)에서 원본 대신 쓰는 문구.
// 이름·학교·지역이 직접 드러나거나 검색으로 추정되는 항목만 원본을 덮어씀
import addressPage from "../img/project/easyplus/address-page.png";
import addressPageBlind from "../img/project/easyplus/address-page-blind.png";
import mailEditor from "../img/project/scouter/mail-editor.jpg";
import mailEditorBlind from "../img/project/scouter/mail-editor-blind.jpg";
import type { CaseStudy, Experience, MinorProject, Project } from "./types";
import { otherActivities } from "./profile";
import { minorProjects } from "./projects";
import { easyplus } from "./projects/easyplus";
import { scouter } from "./projects/scouter";

const CLUB = "교내 IT 동아리";

// 원본 title을 키로 덮어쓸 필드만 지정. 키가 원본에서 사라지면 빌드 시 에러로 알림
const ACTIVITY_OVERRIDES: Record<string, Partial<Experience>> = {
  "성북구 한책추진단": {
    title: "지역 한 책 독서운동 추진단",
    description:
      "다양한 세대의 주민들과 후보 도서를 읽고 토의하며 '올해의 한 책' 선정에 참여. 2025년부터 운영위원으로 지자체와 함께 사업 기획에 참여. 공공도서관 아르바이트(2025.06 – 07)",
  },
  "숭실대학교 중앙도서관 독서지기": {
    title: "대학 중앙도서관 독서지기",
    role: "도서관 독서 프로그램 운영 보조",
    description:
      "독서 행사 운영을 보조하며 직접 참여하고, 학생 독서후기 심사와 도서관 SNS에 글 작성 및 교내 독서토론 프로그램 참여. 고전 콘서트(2025.05)에서 고등학생 대상 『일리아스』 독서토론 퍼실리테이터로, 토론 질문을 직접 준비해 다른 진행자들과 미리 검토하고 학생들의 의견을 이어 주며 토론을 진행",
  },
};

const MINOR_PROJECT_OVERRIDES: Record<string, Partial<MinorProject>> = {
  "Yourssu 랜딩페이지": {
    title: "동아리 리크루팅 랜딩페이지",
    organization: CLUB,
    summary: "동아리 리크루팅을 위한 웹페이지 프론트엔드 개발",
  },
};

function applyOverrides<T extends { title: string }>(
  items: readonly T[],
  overrides: Record<string, Partial<T>>,
): readonly T[] {
  const titles = new Set(items.map((item) => item.title));
  for (const key of Object.keys(overrides)) {
    if (!titles.has(key)) throw new Error(`[blind] 덮어쓸 원본 항목 "${key}"이 없음`);
  }
  return items.map((item) => ({ ...item, ...overrides[item.title] }));
}

export const blindOtherActivities = applyOverrides(otherActivities, ACTIVITY_OVERRIDES);

export const blindMinorProjects = applyOverrides(minorProjects, MINOR_PROJECT_OVERRIDES);

// 캡처 속 식별 정보를 블러 처리한 사본. 등록되지 않은 캡처는 원본 그대로 쓰므로
// 새 캡처를 추가하면 이름·학교·주소가 보이지 않는지 확인하고 필요하면 여기에 등록할 것
const BLURRED_IMAGES = new Map([
  [mailEditor, mailEditorBlind], // 동아리명 · 지원자 실명
  [addressPage, addressPageBlind], // 배송지 예시가 학교 주소
]);

function blurImages(caseStudy: CaseStudy): CaseStudy {
  if (!caseStudy.images) return caseStudy;
  const images = caseStudy.images.map((image) => ({ ...image, src: BLURRED_IMAGES.get(image.src) ?? image.src }));
  return { ...caseStudy, images };
}

export const blindEasyplus: Project = {
  ...easyplus,
  cases: easyplus.cases.map(blurImages),
};

// 조직 저장소 URL에 동아리 이름이 들어 있어 링크를 뺌
export const blindScouter: Project = {
  ...scouter,
  organization: `${CLUB} 프로젝트`,
  links: scouter.links.filter((link) => !link.href.includes("yourssu")),
  cases: scouter.cases.map(blurImages),
};
