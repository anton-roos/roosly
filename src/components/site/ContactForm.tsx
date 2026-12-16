"use client";

import emailjs from "@emailjs/browser";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { trackFormSubmit } from "@/lib/analytics";
import styles from "./site.module.css";

type Status = "idle" | "sending" | "sent" | "failed";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    try {
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      if (!serviceId || !templateId || !publicKey) {
        throw new Error("EmailJS configuration is missing");
      }

      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: data.get("name"),
          from_email: data.get("email"),
          time: new Date().toISOString(),
          message: data.get("message"),
        },
        publicKey
      );
      form.reset();
      setStatus("sent");
      trackFormSubmit("contact_form", true);
    } catch (error) {
      console.error("Email send error:", error);
      setStatus("failed");
      trackFormSubmit("contact_form", false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" autoComplete="name" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="message">What do you need?</label>
        <textarea id="message" name="message" rows={6} required />
      </div>
      <button type="submit" className={styles.button} disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      <p role="status" className={styles.formStatus}>
        {status === "sent" && "Message sent. We’ll reply to the email address you gave."}
        {status === "failed" && (
          <>
            Your message didn’t send. Try again, or email{" "}
            <a href="mailto:support@roosly.com">support@roosly.com</a>.
          </>
        )}
      </p>
      <p className={styles.formNote}>
        We use these details only to answer you. Read our <Link href="/privacy">privacy policy</Link>.
      </p>
    </form>
  );
}
