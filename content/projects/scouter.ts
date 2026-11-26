import mailEditor from "../../img/project/scouter/mail-editor.jpg";
import type { Project } from "../types";

export const scouter: Project = {
  slug: "scouter",
  title: "스카우터 v1",
  organization: "Yourssu · 교내 IT 동아리 프로젝트",
  period: "2025.07 – 2026.06",
  role: "프론트엔드 개발",
  status: "v1 개발 참여 · 현재 v2로 개편",
  summary: "동아리 리크루팅 자동화 B2B 인사관리 서비스",
  keywords: ["변수 설계", "서버 상태 관리", "에러 처리", "요청 최적화"],
  stack: ["React", "TypeScript", "TanStack Query", "Tailwind CSS"],
  team: "디자이너 겸 PM 1 · FE 2 · BE 2",
  contribution: 30,
  highlights: [
    "메일 수신자별 변수 설계와 치환 로직 분리",
    "메일 템플릿 CRUD 구현과 캐시 · 서버 불일치 해결",
    "배포 후 메일 예약 버그 대응과 인증 · 권한 에러 처리",
    "예약 메일 삭제 · 수신자 자동 채움 요청 최적화",
  ],
  links: [
    {
      label: "GitHub",
      href: "https://github.com/yourssu/Yourssu-Scouter-Frontend",
    },
  ],
  pending: [
    "v1 화면 (본인 PR 첨부 이미지, v1 피그마, v1 커밋 로컬 실행 중 하나)",
  ],
  cases: [
    {
      id: "mail-variables",
      title: "메일 변수 설계",
      requirement:
        "운영진이 지원자마다 다른 내용의 메일을 한 번에 작성하고 예약해야 함",
      work: [
        "변수를 공통 변수(모든 수신자에게 같은 값), 개별 변수(지원자마다 다른 값), 특수 변수(지원자명 · 파트명처럼 서버 정보로 자동 채움) 세 종류로 나눔",
        "사이드바에서 입력한 값이 에디터 본문에 반영되도록, 변수 치환 로직을 컴포넌트에서 분리해 공유",
        "변수 칩 노드에 perRecipient 속성을 추가해, 개별 변수는 지원자 ID를 키로 독립된 값을 저장",
        "Context API와 전용 인터페이스로 설계",
      ],
      images: [
        {
          src: mailEditor,
          alt: "스카우터 메일 전송 화면. 가운데 에디터에 지원자별 탭과 변수 칩이 들어간 본문이 있고, 오른쪽 변수 리스트에서 파트 담당자, 면접 장소, 지원자별 면접 날짜를 입력한다",
          caption: "메일 전송 화면 (v1 개발 당시 PR 첨부 화면)",
        },
      ],
      pending: ["배운 점: 실제 느낀 점으로 작성 필요"],
    },
    {
      id: "component-split",
      title: "역할 단위 컴포넌트 분리",
      // work: ["첫 작업에서 약 80개의 코드 리뷰 코멘트를 받아 팀 컨벤션에 맞게 반영"],
      problem:
        "비슷한 디자인의 Input을 하나로 합쳤다가 props와 분기가 비대해짐",
      solution: [
        '"디자인이 같다고 같은 컴포넌트일 필요는 없다"는 리뷰 피드백 반영',
        "역할 단위로 분리하고, 겹치는 부분만 공통 로직으로 추상화",
      ],
    },
    {
      id: "server-state",
      title: "서버 상태 무결성",
      problem:
        "템플릿 수정 후 setQueryData로 수정 내용만 캐시에 덮어써, 서버 원본과 다른 데이터가 클라이언트에 남음",
      solution: [
        "setQueryData와 invalidateQueries의 차이를 학습해, updatedAt까지 함께 갱신하도록 수정",
      ],
    },
    {
      id: "reservation-bug",
      title: "배포 후 메일 예약 버그 대응",
      requirement:
        "메일을 예약하면 수신자마다 자기 정보가 들어간 본문으로 발송되어야 함",
      problem:
        "특수 변수만 있는 메일을 개인화가 없는 메일로 판단해, 모든 수신자의 본문이 현재 열린 탭 기준으로 똑같이 저장됨",
      solution: [
        "개인화 여부와 상관없이 수신자 1명당 예약 1개를 생성",
        "지원자 ID를 기준으로 본문을 저장",
      ],
      pending: ["배운 점: 실제 느낀 점으로 작성 필요"],
    },
    {
      id: "auth-errors",
      title: "멤버 정보 업데이트 에러 처리",
      requirement:
        "로그인이 풀리거나 권한이 부족할 때도 사용자가 다음에 무엇을 해야 하는지 알 수 있어야 함",
      problem:
        "토큰 갱신 실패(400), 권한 동의 누락(403), 날짜 형식 불일치(ZodError)로 멤버 정보 업데이트가 실패함",
      solution: [
        "OAuth 토큰 갱신 실패(Auth-004, OAuth-Token-Refresh-Fail) 시 로그아웃 후 재로그인으로 이동",
        "권한 동의 누락으로 생긴 403은 ReconsentError 커스텀 에러로 구분해, 재동의가 필요하다고 안내한 뒤 재로그인",
        "서버와 다른 날짜 형식(2020-03-03)을 2020.03.03으로 변환하도록 Zod 스키마 규칙 수정",
      ],
      pending: ["배운 점: 실제 느낀 점으로 작성 필요"],
    },
    {
      id: "batch-delete",
      title: "예약 메일 일괄 삭제 개선",
      problem:
        "forEach로 삭제 요청을 순차 처리하고 요청마다 목록 쿼리를 무효화해, 지원자 6명이 걸린 메일을 지우는 데 5초 이상 걸림",
      solution: [
        "mutateAsync와 Promise.all로 삭제 요청을 한꺼번에 처리",
        "모든 삭제가 끝난 뒤 목록 쿼리를 한 번만 무효화",
      ],
    },
    {
      id: "data-fetching",
      title: "불필요한 연산 제거와 병렬 페칭",
      requirement:
        "메일 작성 시 선택한 파트에 맞춰 보내는 사람 · 받는 사람 · 숨은 참조를 자동으로 채워야 함",
      problem:
        "액티브 멤버 전체를 받아 파트 · 역할별로 클라이언트에서 여러 번 필터링하고, useSuspenseQuery를 연달아 호출해 앞 요청이 끝나야 다음 요청이 시작되는 워터폴 발생",
      solution: [
        "API의 partId 파라미터로 필요한 파트의 지원자 · 멤버만 요청해 클라이언트 필터링 제거",
        "useSuspenseQueries로 요청을 묶어 병렬 페칭",
        "필터링 로직이 사라지면서 별도 훅 없이 컴포넌트 안에서 단순하게 관리",
      ],
      learned:
        "로직을 훅으로 감싸 숨기기보다 로직 자체를 단순하게 만드는 것을 우선시",
    },
  ],
};
