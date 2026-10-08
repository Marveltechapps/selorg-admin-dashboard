import { DARKSTORE_SPACING_KM, nearestDarkStore, spacingError } from "./darkstoreNetwork";

const adyar = { id: "a", code: "DS-01", name: "Adyar", lat: 13.0067, lng: 80.2571 };

describe("dark store spacing", () => {
  it("allows a pin about 5.6 km away", () => {
    expect(spacingError(adyar.lat + 0.05, adyar.lng, [adyar])).toBeNull();
  });

  it("blocks a pin inside the 5 km circle", () => {
    const message = spacingError(adyar.lat + 0.02, adyar.lng, [adyar]);
    expect(message).toContain("DS-01");
    expect(message).toContain(`${DARKSTORE_SPACING_KM} km`);
  });

  it("ignores the store being moved", () => {
    expect(nearestDarkStore(adyar.lat, adyar.lng, [adyar], adyar.id)).toBeNull();
    expect(spacingError(adyar.lat, adyar.lng, [adyar], adyar.id)).toBeNull();
  });
});
