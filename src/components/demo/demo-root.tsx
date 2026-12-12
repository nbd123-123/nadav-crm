"use client";

import { CrmView } from "../crm/crm-view";
import { DemoModeContext, HighlightContext } from "../crm/demo-context";
import { useCrmUi } from "../crm/use-crm-ui";
import { LandingMock } from "./landing-mock";
import { TourCard } from "./tour-card";
import { useDemoStore } from "./use-demo-store";
import { useTour } from "./use-tour";

/** Public demo: the real CRM screens on made-up data, a sample landing page, and a self-playing tour. */
export function DemoRoot() {
  const crm = useDemoStore();
  const ui = useCrmUi({ rememberDomain: false, initialDomain: "photo" });
  const tour = useTour({ crm, ui });

  return (
    <DemoModeContext.Provider value={true}>
      <HighlightContext.Provider value={tour.highlight}>
        {/* While the tour plays, the screens are a film: taps go nowhere until it ends or is skipped. */}
        <div className={tour.running ? "pointer-events-none select-none" : ""} aria-busy={tour.running}>
          {tour.scene === "site" ? (
            <LandingMock
              form={tour.form}
              onChange={tour.setForm}
              onSubmit={() => tour.submitLanding(tour.form)}
              focus={tour.focus}
              sent={tour.sent}
            />
          ) : (
            <CrmView
              crm={crm}
              ui={ui}
              draft={tour.draft}
              focusStage={tour.focusStage}
              headerEnd={<span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-warn">הדגמה</span>}
            />
          )}
        </div>
        <TourCard
          step={tour.step}
          scene={tour.scene}
          restackKey={`${ui.editing === null}-${tour.scene}`}
          onSkip={tour.skip}
          onReplay={() => void tour.play()}
          onSite={tour.openSite}
          onCrm={() => tour.setScene("crm")}
        />
      </HighlightContext.Provider>
    </DemoModeContext.Provider>
  );
}
