import styles from "./Booking.module.css";
import { SocketStudy } from "./SocketStudy";
export function Booking() {
  return (
    <section
      className={`band chapter ${styles.study}`}
      id="about-section"
      aria-labelledby="engineering-title"
    >
      <div className="index">Case study</div>
      <div className="body" id="babysteps" tabIndex={-1}>
        <div className={styles.copy} data-typeset>
          <h2 id="engineering-title">Live chat at BabySteps</h2>
          <p className="lead">
            Socket-based chat for live parent-specialist messaging alongside
            idempotent Razorpay booking flows.
          </p>
        </div>
        <SocketStudy />
      </div>
    </section>
  );
}
