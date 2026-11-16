import type { Metadata } from "next";
import { PrintDocument } from "@/components/print/PrintDocument";
import { getPrintContent } from "@/lib/printContent";
import "./print.css";

const content = getPrintContent();

export const metadata: Metadata = {
  title: content.documentTitle,
  robots: { index: false },
};

export default function PrintRoute() {
  return <PrintDocument content={content} />;
}
