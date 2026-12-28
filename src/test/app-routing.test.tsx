import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it("matches / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/").at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches /admin, /chat, /blog, /privacy, and /terms", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const path of ["/admin", "/chat", "/blog", "/privacy", "/terms"]) {
      const matched = router.matchRoutes(path).at(-1)?.routeId;
      expect(matched, `${path} should match a route`).toBeDefined();
      expect(matched).not.toBe(rootRouteId);
    }
  });
});
