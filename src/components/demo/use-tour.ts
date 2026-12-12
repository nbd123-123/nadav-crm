"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { todayIL } from "@/lib/crm/dates";
import { addContact, moveStage } from "@/lib/crm/store";
import type { ContactInput, Stage } from "@/lib/crm/types";
import type { CrmUi } from "../crm/use-crm-ui";
import { EMPTY_FORM, type LandingForm } from "./landing-mock";
import { DONE } from "./tour-steps";
import type { useDemoStore } from "./use-demo-store";

type Scene = "site" | "crm";
type Deps = { crm: ReturnType<typeof useDemoStore>; ui: CrmUi };

class Stopped extends Error {}

/** Everything the demo page shows, plus the scripted tour that plays it out once on load. */
export function useTour({ crm, ui }: Deps) {
  const [step, setStep] = useState(0);
  const [scene, setScene] = useState<Scene>("crm");
  const [form, setForm] = useState<LandingForm>(EMPTY_FORM);
  const [focus, setFocus] = useState<keyof LandingForm | "send" | null>(null);
  const [sent, setSent] = useState(false);
  const [draft, setDraft] = useState<Partial<ContactInput>>();
  const [highlight, setHighlight] = useState<string | null>(null);
  const [focusStage, setFocusStage] = useState<Stage>();
  const runId = useRef(0);

  /** A lead from the landing page form: added as a website lead due today, then shown in the CRM. */
  const submitLanding = useCallback((f: LandingForm) => {
    const id = crypto.randomUUID();
    const lead: ContactInput = {
      domain: "photo", name: f.name, phone: f.phone, email: f.email, source: "website", notes: f.message,
      stage: "new", amount: null, follow_up_on: todayIL(), is_teep: false,
    };
    void crm.mutate(addContact(id, lead), "");
    toast.success(`ליד חדש נכנס מהאתר: ${f.name}`);
    ui.setDomain("photo");
    ui.setView("home");
    setScene("crm");
    setHighlight(id);
    return id;
  }, [crm, ui]);

  const play = useCallback(async () => {
    const id = ++runId.current;
    const wait = (ms: number) => new Promise<void>((resolve, reject) =>
      setTimeout(() => (runId.current === id ? resolve() : reject(new Stopped())), ms));
    const type = async (text: string, put: (partial: string) => void, ms = 55) => {
      for (let i = 1; i <= text.length; i++) { put(text.slice(0, i)); await wait(ms); }
    };

    crm.reset(); ui.setDomain("photo"); ui.setView("home"); ui.setEditing(null);
    setScene("crm"); setForm(EMPTY_FORM); setSent(false); setDraft(undefined); setHighlight(null); setFocus(null); setFocusStage("new");
    try {
      setStep(0); await wait(4200);

      setStep(1); setScene("site"); await wait(1100);
      const typed: LandingForm = { name: "שני לוי", phone: "052-5550187", email: "shani@example.com", message: "צילומי משפחה בפארק" };
      for (const key of ["name", "phone", "email", "message"] as const) {
        setFocus(key);
        await type(typed[key], (v) => setForm((f) => ({ ...f, [key]: v })), key === "message" ? 45 : 70);
        await wait(250);
      }
      setFocus("send"); await wait(700); setFocus(null); setSent(true); await wait(1600);

      setStep(2); const leadId = submitLanding(typed); await wait(4800);

      setStep(3); ui.setView("board"); await wait(4200);

      setStep(4); setHighlight(null); ui.setEditing("new"); await wait(900);
      const manual = { name: "רונית בירן", phone: "054-5550942" };
      await type(manual.name, (v) => setDraft((d) => ({ ...d, name: v })));
      await type(manual.phone, (v) => setDraft((d) => ({ ...d, phone: v })), 60);
      setDraft((d) => ({ ...d, source: "whatsapp", amount: 2400, follow_up_on: todayIL(new Date(Date.now() + 864e5)) })); await wait(1400);
      const manualId = crypto.randomUUID();
      void crm.mutate(addContact(manualId, {
        domain: "photo", name: manual.name, phone: manual.phone, email: null, source: "whatsapp", notes: "צילומי בת מצווה",
        stage: "new", amount: 2400, follow_up_on: todayIL(new Date(Date.now() + 864e5)), is_teep: false,
      }), "");
      ui.setEditing(null); setDraft(undefined); setHighlight(manualId); toast.success("נשמר"); await wait(3400);

      setStep(5); void crm.mutate(moveStage(leadId, "intro"), ""); setFocusStage("intro"); setHighlight(leadId); await wait(4200);

      setStep(6); ui.setView("home"); setHighlight(null); await wait(5000);
      setStep(DONE);
    } catch (e) {
      if (!(e instanceof Stopped)) throw e;
    }
  }, [crm, ui, submitLanding]);

  /** Stop the tour where it is and hand the controls to the viewer. */
  const skip = useCallback(() => {
    runId.current++;
    ui.setEditing(null); setDraft(undefined); setFocus(null); setScene("crm"); setStep(DONE);
  }, [ui]);

  /** Free play: an empty landing form the viewer fills in themselves. */
  const openSite = useCallback(() => { setForm(EMPTY_FORM); setSent(false); setScene("site"); }, []);

  useEffect(() => {
    const runs = runId;
    void play(); // eslint-disable-line react-hooks/set-state-in-effect -- the tour starts on load
    return () => { runs.current += 1; }; // stops the tour
    // eslint-disable-next-line react-hooks/exhaustive-deps -- play once on mount
  }, []);

  return {
    step, running: step < DONE, scene, setScene, form, setForm, focus, sent, draft, highlight, focusStage,
    play, skip, openSite, submitLanding,
  };
}
