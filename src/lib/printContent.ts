import { blindEasyplus, blindMinorProjects, blindOtherActivities, blindScouter } from "@content/blind";
import { education, otherActivities, profile } from "@content/profile";
import { minorProjects } from "@content/projects";
import { easyplus } from "@content/projects/easyplus";
import { scouter } from "@content/projects/scouter";
import type { Experience, MinorProject, Project } from "@content/types";
import { SITE_URL } from "./site";

export interface PrintContact {
  readonly label: string;
  readonly value: string;
  readonly href?: string;
}

// /print 와 /print/blind 가 같은 레이아웃에 넣는 데이터
export interface PrintContent {
  readonly documentTitle: string;
  readonly folioLabel: string;
  readonly coverTitle: string;
  readonly coverSubtitle: string;
  readonly coverContacts: readonly PrintContact[];
  readonly closingContacts: readonly PrintContact[];
  // null이면 마무리 페이지에서 QR을 렌더링하지 않음
  readonly siteUrl: string | null;
  readonly easyplus: Project;
  readonly scouter: Project;
  readonly minorProjects: readonly MinorProject[];
  readonly otherActivities: readonly Experience[];
}

const stripProtocol = (url: string): string => url.replace(/^https?:\/\//, "");

const githubContact: PrintContact = { label: "GitHub", value: stripProtocol(profile.github), href: profile.github };
const emailContact: PrintContact = { label: "Email", value: profile.email };
const siteContact: PrintContact = { label: "Site", value: stripProtocol(SITE_URL), href: SITE_URL };

// 전화번호는 PDF 전용. 공개 레포·배포 사이트에 노출되지 않도록 .env.local에만 두고,
// 값이 없으면(배포 환경) 표지에서 행 자체를 렌더링하지 않음
function phoneContacts(): readonly PrintContact[] {
  const phone = process.env.PRINT_PHONE;
  return phone ? [{ label: "Phone", value: phone }] : [];
}

export function getPrintContent(): PrintContent {
  const contacts = [emailContact, githubContact, siteContact];
  return {
    documentTitle: `${profile.name} 포트폴리오`,
    folioLabel: `${profile.name} 포트폴리오`,
    coverTitle: profile.name,
    coverSubtitle: `${profile.role} · React, React Native`,
    coverContacts: [
      ...phoneContacts(),
      ...contacts,
      { label: "학력", value: `${education.title} ${education.role} · ${education.period}` },
    ],
    closingContacts: contacts,
    siteUrl: SITE_URL,
    easyplus,
    scouter,
    minorProjects,
    otherActivities,
  };
}

// 블라인드 채용 제출용. 이름·연락처·학력·사이트 주소(이름 포함)를 빼고 GitHub만 남김
export function getBlindPrintContent(): PrintContent {
  return {
    documentTitle: "포트폴리오",
    folioLabel: "포트폴리오",
    coverTitle: profile.role,
    coverSubtitle: "React, React Native",
    coverContacts: [githubContact],
    closingContacts: [githubContact],
    siteUrl: null,
    easyplus: blindEasyplus,
    scouter: blindScouter,
    minorProjects: blindMinorProjects,
    otherActivities: blindOtherActivities,
  };
}
