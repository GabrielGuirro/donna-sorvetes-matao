#!/usr/bin/env node
/**
 * Atualiza assets/js/google-data.js com os dados do perfil da Donna no Google.
 *
 * Mesmo racional do site da JVP: a Places API (New) é chamada só aqui, com a
 * chave secreta GOOGLE_PLACES_API_KEY (nunca vai para o navegador). O site é
 * estático e lê apenas o arquivo gerado.
 *
 * Uso:
 *   GOOGLE_PLACES_API_KEY=... node scripts/sync-google.mjs
 *   node scripts/sync-google.mjs --raw=resposta-places.json   (converte uma resposta salva, sem rede)
 *   node scripts/sync-google.mjs --place-id=ChIJ...           (outro perfil)
 *
 * A chave precisa da "Places API (New)" habilitada no Google Cloud. O Place ID
 * da Donna é ChIJIdB20sofuZQRY4pQL3arLt8 (perfil "Sorvete Dio Madona").
 * Se a chamada falhar, o arquivo atual não é alterado.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "assets", "js", "google-data.js");

const PLACE_ID = (process.argv.find((a) => a.startsWith("--place-id=")) || "").split("=")[1]
  || process.env.GOOGLE_PLACE_ID
  || "ChIJIdB20sofuZQRY4pQL3arLt8";
const RAW = (process.argv.find((a) => a.startsWith("--raw=")) || "").split("=")[1] || "";
const MIN_RATING = 5; // o site mostra nos cartões apenas avaliações com esta nota ou mais
const MAPS_SHORT = "https://maps.app.goo.gl/KKvmyPhw8AE6N5hq7?g_st=ic";

const FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "nationalPhoneNumber",
  "regularOpeningHours",
  "googleMapsUri",
  "rating",
  "userRatingCount",
  "reviews",
  "location",
].join(",");

function normalizeReview(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = raw.authorAttribution?.displayName;
  if (typeof name !== "string" || !name.trim()) return null;
  const rating = Number(raw.rating);
  if (!Number.isFinite(rating) || rating <= 0 || rating > 5) return null;
  const text =
    (typeof raw.text?.text === "string" && raw.text.text.trim()) ||
    (typeof raw.originalText?.text === "string" && raw.originalText.text.trim()) ||
    "";
  return {
    authorName: name.trim(),
    rating,
    relativeTime: typeof raw.relativePublishTimeDescription === "string" ? raw.relativePublishTimeDescription : "",
    text,
  };
}

function buildData(place) {
  const reviews = (Array.isArray(place.reviews) ? place.reviews : [])
    .map(normalizeReview)
    .filter(Boolean);
  return {
    source: "google",
    fetchedAt: new Date().toISOString(),
    placeId: place.id || PLACE_ID,
    listName: place.displayName?.text || "",
    address: place.formattedAddress || "",
    phone: place.nationalPhoneNumber || "",
    mapsUrl: MAPS_SHORT || place.googleMapsUri || "",
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    rating: Number(place.rating) || 0,
    total: Number(place.userRatingCount) || 0,
    minRating: MIN_RATING,
    openingHours: place.regularOpeningHours?.weekdayDescriptions ?? [],
    periods: place.regularOpeningHours?.periods ?? [],
    reviews,
  };
}

function write(data) {
  const body = JSON.stringify(data, null, 2);
  const out = `/*
 * Perfil da Donna Sorvetes no Google Maps (listado como "Sorvete Dio Madona").
 * Horários, nota, total de avaliações e as avaliações exibidas no site.
 *
 * Arquivo gerado por scripts/sync-google.mjs (${data.source === "google" ? "Places API (New)" : "snapshot público"} em ${data.fetchedAt}).
 * O navegador não chama nenhuma API: o site lê apenas este arquivo.
 */
window.DONNA_GOOGLE = ${body};
`;
  writeFileSync(outPath, out, "utf8");
}

async function main() {
  let place;
  if (RAW) {
    place = JSON.parse(readFileSync(RAW, "utf8"));
  } else {
    const key = (process.env.GOOGLE_PLACES_API_KEY || "").trim();
    if (!key) {
      console.error("GOOGLE_PLACES_API_KEY ausente. Defina a variável (chave da Places API New) ou use --raw=arquivo.json.");
      process.exit(1);
    }
    const url = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}`);
    url.searchParams.set("languageCode", "pt-BR");
    url.searchParams.set("regionCode", "BR");
    const res = await fetch(url, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`Falha na Places API (HTTP ${res.status}):\n${detail.slice(0, 400)}\nO arquivo atual não foi alterado.`);
      process.exit(1);
    }
    place = await res.json();
  }
  const data = buildData(place);
  if (!data.rating || data.reviews.length === 0) {
    console.error("Resposta sem nota ou sem avaliações; arquivo atual mantido.");
    process.exit(1);
  }
  write(data);
  console.log(`google-data.js atualizado: nota ${data.rating} (${data.total} avaliações), ${data.reviews.length} avaliações, ${data.openingHours.length} dias de horário.`);
}

main().catch((err) => {
  console.error("Erro:", err?.message || err);
  process.exit(1);
});
