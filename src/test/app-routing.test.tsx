import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing across all educational pages", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  const routes = [
    { path: "/", expectedRouteId: "/" },
    { path: "/foundations", expectedRouteId: "/foundations" },
    { path: "/tsne", expectedRouteId: "/tsne" },
    { path: "/svd", expectedRouteId: "/svd" },
    { path: "/lab", expectedRouteId: "/lab" },
    { path: "/comparison", expectedRouteId: "/comparison" },
  ];

  routes.forEach(({ path, expectedRouteId }) => {
    it(`matches valid route for ${path} instead of root or 404`, () => {
      const matches = router.matchRoutes(path);
      expect(matches.length).toBeGreaterThan(0);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
      expect(matches.at(-1)?.routeId).toBe(expectedRouteId);
    });
  });
});
