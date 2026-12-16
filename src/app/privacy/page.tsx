import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal information Roosly collects, why, and what you can ask us to do with it.",
};

export default function Page() {
  return <LegalPage slug="privacy" />;
}
