import fs from "node:fs/promises";
import path from "node:path";
import Markdown from "react-markdown";
import SiteShell from "./SiteShell";
import styles from "./site.module.css";

/** Renders src/app/<slug>/page.md in the site's document layout. */
export default async function LegalPage({ slug }: { slug: string }) {
  const content = await fs.readFile(path.join(process.cwd(), "src/app", slug, "page.md"), "utf8");
  return (
    <SiteShell>
      <article className={styles.legal}>
        <Markdown>{content}</Markdown>
      </article>
    </SiteShell>
  );
}
