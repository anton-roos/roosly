import ContactForm from "@/components/site/ContactForm";
import Mark from "@/components/site/Mark";
import SiteShell from "@/components/site/SiteShell";
import styles from "@/components/site/site.module.css";

const services = [
  {
    heading: "We build",
    items: [
      {
        name: "Websites",
        description:
          "Designed, written and built for you, then hosted and kept up to date so you don’t have to think about it.",
      },
      {
        name: "Custom software",
        description:
          "Internal tools, customer portals and integrations for the jobs that off-the-shelf software doesn’t do well.",
      },
      {
        name: "Mobile apps",
        description: "iOS and Android apps, from the first prototype through to the app stores.",
      },
    ],
  },
  {
    heading: "We advise",
    items: [
      {
        name: "AI",
        description:
          "Where it would save you time, where it wouldn’t, and how to connect it to the systems you already use.",
      },
      {
        name: "Technology",
        description:
          "An experienced second opinion on architecture, suppliers, security and what to build next.",
      },
      {
        name: "Performance",
        description:
          "Finding out why a site or system is slow, fixing it, and setting up monitoring so it stays fixed.",
      },
    ],
  },
];

const principles = [
  {
    name: "Look before building",
    description:
      "We go through your current systems and processes first. Sometimes the answer is a smaller project than you expected.",
  },
  {
    name: "Fit what you have",
    description:
      "New software has to work with the tools and habits your team already relies on, so we plan for that from the start.",
  },
  {
    name: "Leave room to grow",
    description:
      "We build so that the next feature, or the next developer, doesn’t mean starting over.",
  },
];

export default function Home() {
  return (
    <SiteShell>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1>Websites, apps and software built around your business</h1>
          <p>
            Roosly designs, builds and looks after digital products, and helps you work out where
            AI is worth using.
          </p>
          <a href="#contact" className={styles.button} data-track="cta:start_project">
            Tell us what you need
          </a>
        </div>
        <Mark className={styles.heroMark} petalClassName={styles.petal} />
      </section>

      <section id="services" className={styles.services} aria-label="Services">
        {services.map((group) => (
          <div key={group.heading} className={styles.serviceGroup}>
            <h2>{group.heading}</h2>
            <dl>
              {group.items.map((item) => (
                <div key={item.name} className={styles.service}>
                  <dt>{item.name}</dt>
                  <dd>{item.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </section>

      <section id="about" className={styles.about}>
        <div className={styles.aboutInner}>
          <h2>We start with how your business runs, then decide what to build.</h2>
          <div className={styles.principles}>
            {principles.map((p) => (
              <div key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className={styles.contact}>
        <div>
          <h2>Tell us what you need</h2>
          <p>
            A rough idea is enough to start with. If you’d rather write an email, send it to{" "}
            <a href="mailto:support@roosly.com">support@roosly.com</a>.
          </p>
        </div>
        <ContactForm />
      </section>
    </SiteShell>
  );
}
