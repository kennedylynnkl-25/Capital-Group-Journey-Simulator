import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { JOURNEY_TYPES, NO_BRIEF_NOTE, blankJourney, type JourneyType } from "@/lib/builder/model";
import { TEMPLATES } from "@/lib/builder/templates";
import { saveJourney } from "@/lib/builder/store";
import { Field, TextInput } from "@/components/builder/fields";
import { Wordmark } from "@/components/map/Wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/new")({
  head: () => ({
    meta: [
      { title: "Create your own journey — MAP Journey Simulator" },
      {
        name: "description",
        content: "Start a new journey from a blank brief or from one of the worked examples.",
      },
      { property: "og:title", content: "Create your own journey — MAP Journey Simulator" },
      {
        property: "og:description",
        content: "Start a new journey from a blank brief or from one of the worked examples.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NewJourney,
});

function NewJourney() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState("");
  const [type, setType] = useState<JourneyType>("nurture");
  const [start, setStart] = useState<string>("blank");

  function create() {
    const base =
      start === "blank"
        ? blankJourney(type)
        : { ...structuredClone(TEMPLATES.find((t) => t.id === start)!), id: blankJourney().id };
    delete base.templateId;
    const j = saveJourney({
      ...base,
      type,
      title: title.trim() || base.title,
      audience: audience.trim() || base.audience,
    });
    void navigate({ to: "/journey/$id", params: { id: j.id }, search: { section: "audience" } });
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
      <div className="py-3">
        <Link to="/">
          <Wordmark />
        </Link>
      </div>
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        All journeys
      </Link>
      <h1 className="mt-3 text-3xl font-semibold text-primary">Create your own journey</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick an audience and a journey type, then build it up: brief, steps and decisions, flow,
        rules and roles. It saves in this browser.
      </p>

      <div className="mt-6 space-y-5">
        <Field label="Journey name">
          <TextInput
            value={title}
            placeholder="For example: Model portfolio follow-up"
            onChange={setTitle}
          />
        </Field>
        <Field label="Audience">
          <TextInput
            value={audience}
            placeholder="For example: RIA advisors who downloaded a model fact sheet"
            onChange={setAudience}
          />
        </Field>
        <div>
          <p className="text-xs font-semibold text-primary">Journey type</p>
          <div
            className="mt-2 grid gap-2 sm:grid-cols-3"
            role="radiogroup"
            aria-label="Journey type"
          >
            {(Object.keys(JOURNEY_TYPES) as JourneyType[]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={type === t}
                onClick={() => setType(t)}
                className={cn(
                  "rounded-lg border p-3 text-left",
                  type === t ? "border-primary bg-secondary" : "hover:bg-muted",
                )}
              >
                <span className="text-sm font-semibold text-primary">
                  {JOURNEY_TYPES[t].label}{" "}
                  <span className="font-normal text-muted-foreground">
                    · {JOURNEY_TYPES[t].mode}
                  </span>
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {JOURNEY_TYPES[t].meaning}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{NO_BRIEF_NOTE}</p>
        </div>
        <Field label="Start from">
          <select
            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          >
            <option value="blank">A blank brief</option>
            {TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                A copy of: {t.title}
              </option>
            ))}
          </select>
        </Field>
        <Button onClick={create}>
          Start building
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </main>
  );
}
