"use client";

import { useState } from "react";
import { Button } from "@ui-sdk/react/button";
import styles from "./Booking.module.css";

import { SocketStudy } from "./SocketStudy";
import { Detail } from "./Detail";
export function Booking() {
  return (
    <section
      className="band chapter"
      id="about-section"
      aria-labelledby="engineering-title"
    >
      <div className="index">Engineering</div>
      <div className="body">
        <div className={styles.copy} data-typeset>
          <h2 id="engineering-title">
            Real-time systems,
            <br />
            beautifully built.
          </h2>
          <p className="lead">
            I built socket-based chat for BabySteps so parents and specialists
            can talk in real time.
          </p>
        </div>
        <div className={styles.studyLine}>
          <span>BabySteps / Chat simulation</span>
          <Detail
            id="engineering-details"
            title="BabySteps · Razorpay"
            trigger="Explore the booking flow"
          >
            <RetryDemo />
          </Detail>
        </div>
        <SocketStudy />
      </div>
    </section>
  );
}

function RetryDemo() {
  const [deliveries, setDeliveries] = useState(1);
  const retried = deliveries > 1;
  return (
    <section className={styles.sheet} aria-labelledby="booking-heading">
      <p className={styles.label}>Engineering study / BabySteps</p>
      <div className={styles.intro}>
        <h3 id="booking-heading">
          One payment.
          <br />
          One booking.
        </h3>
        <p>
          A payment confirmation can arrive twice. A parent should still get one
          appointment. I built the Razorpay booking flow at BabySteps to handle
          repeated notifications safely. That property is called idempotency.
        </p>
      </div>
      <figure className={styles.study}>
        <figcaption className={styles.label}>
          Simulation / Same payment ID
        </figcaption>
        <div className={styles.diagram} aria-hidden="true">
          <div>
            {String(deliveries).padStart(2, "0")}
            <span>{retried ? "Webhooks" : "Webhook"}</span>
          </div>
          <div className={styles.trace}>
            <svg viewBox="0 0 400 120" preserveAspectRatio="none">
              <path d="M0 60H400" />
              {[-1, 1, -2, 2, -3, 3].map((index, i) => (
                <path
                  key={index}
                  data-received={deliveries > i + 1}
                  d={`M0 ${60 + index * 17} C110 ${60 + index * 17} 115 60 200 60`}
                />
              ))}
            </svg>
            {retried && <i key={deliveries} />}
            <span>ID check</span>
          </div>
          <div>
            01<span>Booking</span>
          </div>
        </div>
        <div className={styles.controls}>
          <Button onClick={() => setDeliveries((n) => n + 1)}>
            Replay webhook
          </Button>
          <output aria-live="polite">
            {deliveries} {retried ? "deliveries" : "delivery"} · 1 booking
            <br />
            {retried ? "Duplicate ignored." : "Slot confirmed."}
          </output>
        </div>
      </figure>
      <p className={styles.note}>
        I also shipped the iOS and Android apps to both stores and built live
        chat between parents and specialists using sockets.
      </p>
    </section>
  );
}
