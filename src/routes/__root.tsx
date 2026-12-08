import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "MAP Journey Simulator" },
      { name: "description", content: "Workshop simulator for marketing activation journeys, handoffs and collaboration." },
      { property: "og:title", content: "MAP Journey Simulator" },
      { property: "og:description", content: "Workshop simulator for marketing activation journeys, handoffs and collaboration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const SELF_HEAL = `(function(){var k="map-self-heal",d=document.documentElement,errs=[];function ready(){return d.hasAttribute("data-ready")}function note(m){if(m&&errs.length<6&&errs.indexOf(m)<0)errs.push(String(m).slice(0,160))}window.addEventListener("error",function(e){var t=e.target;if(t&&t!==window&&(t.src||t.href))note("Blocked or failed file: "+(t.src||t.href).replace(location.origin,""));else note(e.message)},true);window.addEventListener("unhandledrejection",function(e){var r=e.reason;note(r&&r.message?r.message:String(r))});function report(){var info="[map] app did not start. "+(errs.join(" | ")||"No error reported; scripts may be blocked by a browser extension or network filter.")+" UA="+navigator.userAgent;try{console.error(info)}catch(e){}setTimeout(function(){throw new Error(info.slice(0,500))},0)}function banner(){if(ready()||document.getElementById("map-stalled"))return;report();var b=document.createElement("div");b.id="map-stalled";b.setAttribute("role","alert");b.style.cssText="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;width:min(560px,92vw);padding:12px 16px;border-radius:12px;background:#0b2545;color:#fff;font:600 14px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)";var row=document.createElement("div");row.style.cssText="display:flex;gap:12px;align-items:center";var t=document.createElement("span");t.textContent="The page didn\u2019t finish loading, so buttons won\u2019t respond. Something in this browser may be blocking the site.";var r=document.createElement("button");r.type="button";r.textContent="Reload";r.style.cssText="flex-shrink:0;padding:6px 14px;border:0;border-radius:999px;background:#f2b705;color:#0b2545;font:700 14px system-ui,sans-serif;cursor:pointer";r.onclick=function(){try{sessionStorage.removeItem(k)}catch(e){}location.reload()};row.appendChild(t);row.appendChild(r);b.appendChild(row);var dt=document.createElement("p");dt.style.cssText="margin:8px 0 0;font:400 11px/1.4 ui-monospace,monospace;opacity:.8;word-break:break-word";dt.textContent="Details: "+(errs.join(" | ")||"no error reported (likely an extension or network filter)");b.appendChild(dt);(document.body||d).appendChild(b)}function heal(){var tried=false;try{tried=!!sessionStorage.getItem(k);if(!tried)sessionStorage.setItem(k,String(Date.now()))}catch(e){tried=true}if(tried){banner();return}location.reload()}window.addEventListener("vite:preloadError",heal);setTimeout(function(){if(!ready())heal()},8000)})();`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Self-heal: if the page's interactive code never starts (stale tab, interrupted download), reload once. */}
        <script dangerouslySetInnerHTML={{ __html: SELF_HEAL }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => {
    document.documentElement.setAttribute("data-ready", "");
    document.getElementById("map-stalled")?.remove();
    try { sessionStorage.removeItem("map-self-heal"); } catch { /* storage unavailable */ }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
