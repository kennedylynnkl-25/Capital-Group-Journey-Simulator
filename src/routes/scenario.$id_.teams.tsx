import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/scenario/$id_/teams")({
  beforeLoad: () => {
    throw redirect({ to: "/", search: {}, statusCode: 301 });
  },
});
