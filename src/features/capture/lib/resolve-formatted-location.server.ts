import "server-only";

import { clientEnv } from "@/config/env.client";

const MAPBOX_REVERSE_GEOCODING_URL =
  "https://api.mapbox.com/search/geocode/v6/reverse";
const MAPBOX_REQUEST_TIMEOUT_MS = 8_000;
const MAX_FORMATTED_LOCATION_LENGTH = 500;
const PREFERRED_FEATURE_TYPES = [
  "address",
  "street",
  "neighborhood",
  "locality",
  "place",
] as const;

interface MapboxFeature {
  properties?: {
    feature_type?: string;
    full_address?: string;
    name?: string;
    place_formatted?: string;
  };
}

interface MapboxReverseGeocodingResponse {
  features?: MapboxFeature[];
}

const getFeatureLabel = (feature: MapboxFeature) => {
  const properties = feature.properties;

  if (!properties) {
    return null;
  }

  const label =
    properties.full_address ||
    [properties.name, properties.place_formatted].filter(Boolean).join(", ");

  return label.trim().slice(0, MAX_FORMATTED_LOCATION_LENGTH) || null;
};

const resolveFormattedLocation = async ({
  language,
  latitude,
  longitude,
}: {
  language: string;
  latitude: number;
  longitude: number;
}): Promise<null | string> => {
  try {
    const url = new URL(MAPBOX_REVERSE_GEOCODING_URL);
    url.search = new URLSearchParams({
      access_token: clientEnv.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN,
      language: language.split("-")[0],
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      permanent: "true",
    }).toString();

    const response = await fetch(url, {
      signal: AbortSignal.timeout(MAPBOX_REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as MapboxReverseGeocodingResponse;
    const features = data.features ?? [];
    const preferredFeature = PREFERRED_FEATURE_TYPES.map((featureType) =>
      features.find(
        (feature) => feature.properties?.feature_type === featureType,
      ),
    ).find((feature): feature is MapboxFeature => Boolean(feature));

    return getFeatureLabel(preferredFeature ?? features[0] ?? {});
  } catch {
    return null;
  }
};

export { resolveFormattedLocation };
