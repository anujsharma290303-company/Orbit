import { describe, it, expect } from "vitest";
import { server } from "../../mocks/server";
import { http, HttpResponse } from "msw";
import { getCurrentWeather } from "../weather";

// ── getCurrentWeather ─────────────────────────────────────────────────────────

describe("getCurrentWeather", () => {
  it("returns current_weather data on success", async () => {
    const weather = await getCurrentWeather(52.52, 13.41);
    expect(weather).toBeDefined();
    expect(weather).toBeTypeOf("object");
  });

  it("returns a temperature field as a number", async () => {
    const weather = await getCurrentWeather(52.52, 13.41);
    expect(weather).toHaveProperty("temperature");
    expect(weather.temperature).toBeTypeOf("number");
  });

  it("returns a windspeed field as a number", async () => {
    const weather = await getCurrentWeather(52.52, 13.41);
    expect(weather).toHaveProperty("windspeed");
    expect(weather.windspeed).toBeTypeOf("number");
  });

  it("returns a weathercode field", async () => {
    const weather = await getCurrentWeather(52.52, 13.41);
    expect(weather).toHaveProperty("weathercode");
  });

  it("returns a time field", async () => {
    const weather = await getCurrentWeather(52.52, 13.41);
    expect(weather).toHaveProperty("time");
  });

  it("passes latitude, longitude and current_weather=true as query params", async () => {
    let capturedUrl = "";
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({
          current_weather: {
            temperature: 15.0,
            windspeed: 5.0,
            weathercode: 0,
            time: new Date().toISOString(),
          },
        });
      })
    );
    await getCurrentWeather(48.85, 2.35);
    expect(capturedUrl).toContain("latitude=48.85");
    expect(capturedUrl).toContain("longitude=2.35");
    expect(capturedUrl).toContain("current_weather=true");
  });

  it("throws with status code on 500 server error", async () => {
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () =>
        new HttpResponse(null, { status: 500 })
      )
    );
    await expect(getCurrentWeather(52.52, 13.41)).rejects.toThrow("500");
  });

  it("throws with status code on 400 bad request", async () => {
    server.use(
      http.get("https://api.open-meteo.com/v1/forecast", () =>
        HttpResponse.json({ reason: "bad coordinates" }, { status: 400 })
      )
    );
    await expect(getCurrentWeather(999, 999)).rejects.toThrow("400");
  });
});