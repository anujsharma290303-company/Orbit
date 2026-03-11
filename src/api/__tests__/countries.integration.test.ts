import { describe, it, expect } from "vitest";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";
import { getCountryByName } from "../countries";

// ── getCountryByName ──────────────────────────────────────────────────────────

describe("getCountryByName", () => {
  it("returns the first country object from the response array", async () => {
    const country = await getCountryByName("Germany");
    expect(country).toBeDefined();
    expect(country).toBeTypeOf("object");
  });

  it("returns a country with a name.common field", async () => {
    const country = await getCountryByName("Germany");
    expect(country).toHaveProperty("name");
    expect(country.name).toHaveProperty("common");
  });

  it("returns a country with capital and population fields", async () => {
    const country = await getCountryByName("Germany");
    expect(country).toHaveProperty("capital");
    expect(country).toHaveProperty("population");
    expect(country.population).toBeTypeOf("number");
  });

  it("returns a country with a flags.svg field", async () => {
    const country = await getCountryByName("Germany");
    expect(country).toHaveProperty("flags");
    expect(country.flags).toHaveProperty("svg");
  });

  it("returns a country with a region field", async () => {
    const country = await getCountryByName("Germany");
    expect(country).toHaveProperty("region");
  });

  it("URL-encodes spaces in the country name", async () => {
    let capturedUrl = "";
    server.use(
      http.get("https://restcountries.com/v3.1/name/:name", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json([
          {
            name: { common: "New Zealand", official: "New Zealand" },
            capital: ["Wellington"],
            population: 5000000,
            flags: { svg: "https://flagcdn.com/nz.svg" },
            region: "Oceania",
          },
        ]);
      })
    );
    await getCountryByName("New Zealand");
    expect(capturedUrl).toContain("New%20Zealand");
  });

  it("throws with status code on 404 when country is not found", async () => {
    server.use(
      http.get("https://restcountries.com/v3.1/name/:name", () =>
        HttpResponse.json({ status: 404, message: "Not Found" }, { status: 404 })
      )
    );
    await expect(getCountryByName("Fakeland")).rejects.toThrow("404");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://restcountries.com/v3.1/name/:name", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(getCountryByName("Germany")).rejects.toThrow("500");
  });
});