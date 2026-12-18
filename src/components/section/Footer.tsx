import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/data/contact";
import { socials } from "@/data/social";
import { CopyButton } from "../ui/CopyButton";
import { Preferences } from "./Preferences";
export function Footer() {
  return (
    <footer id="footer-section">
      <div className="close">
        <h2 data-typeset>
          Let’s build
          <br />
          something.
        </h2>
        <div className="invitation">
          <div className="rule">
            <i className="cross" />
          </div>
          <p>
            Open to full-time work, remote or with relocation. Based in New
            Delhi, India.
          </p>
          <div>
            <a href={CONTACT_MAILTO}>Get in touch ↗</a>{" "}
            <CopyButton
              label="Copy email"
              value={CONTACT_EMAIL}
              className="size-9 md:opacity-100"
            />
          </div>
        </div>
      </div>
      <div className="endline">
        <a className="brand" href="#top">
          asius.
        </a>
        <nav aria-label="Contact">
          <a href="/bobby.pdf">Résumé</a>
          {socials.map(({ title, href }) => (
            <a key={href} href={href}>
              {title === "Twitter" ? "X" : title}
            </a>
          ))}
          <a href="https://wa.me/919315405304">WhatsApp</a>
          <a href={CONTACT_MAILTO}>Email</a>
          <Preferences />
        </nav>
      </div>
    </footer>
  );
}
