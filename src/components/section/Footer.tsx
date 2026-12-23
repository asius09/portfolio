import { IconBrandWhatsappFilled, IconMail } from "@tabler/icons-react";
import { CONTACT_MAILTO } from "@/data/contact";
import { socials } from "@/data/social";
import { Treeline } from "./Treeline";
import styles from "./Footer.module.css";

export function Footer({ quote }: { quote?: string }) {
  return (
    <footer id="footer-section" className={styles.footer}>
      <h2>Let’s work together.</h2>
      <p>I’m open to full-time roles, remote or with relocation.</p>
      <nav aria-label="Contact">
        <a href={CONTACT_MAILTO} target="_blank" rel="noopener noreferrer">
          <IconMail size={18} stroke={1.75} />
          Email Bobby
        </a>
        {socials.map(({ Icon, href, ariaLabel }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ariaLabel === "Twitter" ? "X" : ariaLabel}
            title={ariaLabel === "Twitter" ? "X" : ariaLabel}
          >
            <Icon size={18} />
          </a>
        ))}
        <a
          href="https://wa.me/919315405304"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          title="WhatsApp"
        >
          <IconBrandWhatsappFilled size={19} />
        </a>
      </nav>
      <Treeline />
      {quote && <blockquote>{quote}</blockquote>}
    </footer>
  );
}
