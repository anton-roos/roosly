import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Data deletion",
  description: "How to ask Roosly to delete your personal data.",
};

export default function Page() {
  return <LegalPage slug="user-data-deletion" />;
}
