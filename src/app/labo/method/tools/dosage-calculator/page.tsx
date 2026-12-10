import type { Metadata } from "next";
import { GATE_ROBOTS, METHOD } from "@/labo/content";
import { PageHero } from "@/components/labo/Sections";
import Calculator from "./Calculator";

const DESC = "Check your semaglutide or tirzepatide prescription label in syringe units. A label check only: your prescription and pharmacy instructions set the dose, never this page.";

export const metadata: Metadata = {
  title: "Dosage Calculator · Check Your Label in Syringe Units",
  description: DESC,
  alternates: { canonical: "/tools/dosage-calculator" },
  ...GATE_ROBOTS,
};

const TIPS = [
  { h: "Check the vial", p: "Name, concentration and expiry date match your prescription label. Do not use a vial that looks cloudy unless your pharmacy said it should." },
  { h: "Use the syringe you were given", p: "The units here assume a U-100 insulin syringe, the kind supplied with compounded GLP-1 medication. A different syringe means a different reading." },
  { h: "Draw, then check again", p: "Draw to the units on your label, tap out air bubbles, and look at the mark at eye level before you inject." },
  { h: "Follow your directions", p: "Your clinician's instructions and the pharmacy label win over anything on this page, every time." },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Patient tools" title="Dosage calculator"
        lede="Make sure the number on your syringe matches the dose on your label. This page checks your label; it never sets or changes a dose." />
      <section>
        <div className="wrap tight">
          <div className="tile dcalc-alert">
            <h3>Check your label. Never set a dose here.</h3>
            <p>Your prescription label and your pharmacy&apos;s instructions set the dose. <strong>If the units below do not match your label, or the label does not match what your clinician told you, do not inject.</strong> Call the pharmacy on your label or message your clinician first.</p>
          </div>
          <Calculator />
          <h2 className="dcalc-h">Before every dose</h2>
          <ol className="dcalc-tips">
            {TIPS.map((t) => <li key={t.h}><h3>{t.h}</h3><p>{t.p}</p></li>)}
          </ol>
          <p className="dcalc-fine">
            For information only. This calculator does not replace your clinician&apos;s advice or your pharmacy&apos;s instructions,
            and nothing you type is saved or sent. How it works: units = dose in mg ÷ concentration in mg/mL × 100.
            Questions about your dose? Email <a href={`mailto:${METHOD.email}`}>{METHOD.email}</a> or message your clinician in your portal.
          </p>
        </div>
      </section>
    </>
  );
}
