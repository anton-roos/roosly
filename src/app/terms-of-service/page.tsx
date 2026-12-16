import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms that apply when you use Roosly's website and services.",
};

export default function Page() {
  return <LegalPage slug="terms-of-service" />;
}
