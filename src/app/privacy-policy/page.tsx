import React from "react";
import Markdown from "react-markdown";
import fs from "fs";
import path from "path";

export default async function PrivacyPolicyPage() {
  const filePath = path.join(process.cwd(), "src/app/privacy-policy/page.md");
  const fileContents = fs.readFileSync(filePath, "utf8");
  return (
    <main className="prose mx-auto p-8">
      <Markdown>{fileContents}</Markdown>
    </main>
  );
}
