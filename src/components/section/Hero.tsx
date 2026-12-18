import { Sequence } from "./Sequence";

export function Hero() {
  return (
    <section className="band intro" aria-labelledby="hero-heading">
      <div className="blueprint">
        <div className="guides" aria-hidden>
          <div className="h-rule" />
          <div className="v-rule" />
          <div className="h-rule bottom" />
          <div className="v-rule right" />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="pitch" id="personal-details">
          <h1 id="hero-heading">
            <span>Building</span>{" "}
            <span className="second-line">
              useful <span>things.</span>
            </span>
          </h1>
          <p>
            I’m Bobby, a full-stack AI engineer. I build and ship web and mobile
            products.
          </p>
        </div>
        <a className="view-work" href="#project-section">
          Explore my work <span aria-hidden>↓</span>
        </a>
        <noscript>
          <style>{".intro .peel-control { display: none }"}</style>
        </noscript>
        <button
          type="button"
          className="peel-control"
          aria-label="Peel back the page to reveal construction guides"
        >
          Pull corner
        </button>
        <Sequence />
      </div>
    </section>
  );
}
