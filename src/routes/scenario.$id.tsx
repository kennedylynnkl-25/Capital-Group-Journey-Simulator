import { createFileRoute, redirect } from "@tanstack/react-router";

// The scenario walkthrough is retired: the journey builder replaces it. Old links land on the journey picker.
export const Route = createFileRoute("/scenario/$id")({
  beforeLoad: () => {
    throw redirect({ to: "/", search: {}, statusCode: 301 });
  },
});
