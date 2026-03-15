import React from "react";
import Markdown from "react-markdown";
import fs from "fs";
import path from "path";

export default async function UserDataDeletionPage() {
  const filePath = path.join(process.cwd(), "src/app/user-data-deletion/page.md");
  const fileContents = fs.readFileSync(filePath, "utf8");
  return (
    <main className="prose mx-auto p-8">
      <Markdown>{fileContents}</Markdown>
    </main>
  );
}
