// Browser-only test build of the simulator, for previewing outside Lovable (e.g. as a Claude artifact).
// Not used by the Lovable / TanStack Start build. Navigation is in memory: reloading returns to the home page,
// while saved journeys stay in this browser's storage.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { Route as RootRoute } from "@/routes/__root";
import "@/styles.css";

// The root route's shell renders <html>/<body> for server rendering; a browser-only build mounts inside #app instead.
RootRoute.update({ shellComponent: undefined } as never);

const queryClient = new QueryClient();
const router = createRouter({
  routeTree,
  context: { queryClient },
  history: createMemoryHistory({ initialEntries: ["/"] }),
});
router.subscribe("onResolved", () => window.scrollTo(0, 0));

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
