import type { Metadata } from "next";
import { PrintDocument } from "@/components/print/PrintDocument";
import { getBlindPrintContent } from "@/lib/printContent";
import "../print.css";

const content = getBlindPrintContent();

// 레이아웃의 설명·공유 메타데이터에 이름이 들어 있어 모두 덮어씀
export const metadata: Metadata = {
  title: content.documentTitle,
  description: null,
  openGraph: null,
  twitter: null,
  robots: { index: false, follow: false },
};

export default function BlindPrintRoute() {
  return <PrintDocument content={content} />;
}
