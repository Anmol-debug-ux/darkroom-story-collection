import { describe, expect, it } from "vitest";
import { inquiryInputSchema, projectSchema, youtubeVideoSchema } from "./asai-db";
import { selectedWork } from "./portfolio";
import { quantxploreCounts, quantxploreEpisodes } from "./quantxplore-catalog";

describe("Asai Firestore validation schemas", () => {
  it("accepts a valid contact inquiry", () => {
    const parsed = inquiryInputSchema.safeParse({
      name: "Anmol",
      email: "hello@example.com",
      subject: "Collaboration",
      message: "Let's build an AI automation workflow together.",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid inquiry fields", () => {
    expect(
      inquiryInputSchema.safeParse({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "Too short",
      }).success,
    ).toBe(false);
  });

  it("validates all seeded shipped projects", () => {
    for (const p of selectedWork) {
      const result = projectSchema.safeParse(p);
      expect(result.success, `Project ${p.id} should be valid`).toBe(true);
    }
  });

  it("rejects unsafe javascript: URLs in videos", () => {
    expect(
      youtubeVideoSchema.safeParse({
        id: "vid-1",
        title: "Test Short",
        url: "javascript:alert(1)",
        description: "bad url",
        order: 1,
      }).success,
    ).toBe(false);
  });

  it("ships complete unique QuantXplore catalog (46 Shorts + 6 Long-Form)", () => {
    expect(quantxploreCounts).toEqual({ total: 52, shorts: 46, longForm: 6 });
    const ids = new Set(quantxploreEpisodes.map((e) => e.id));
    expect(ids.size).toBe(52);
  });
});
