import type { APIRoute } from "astro";
import { standards, code } from "../lib/catalog";

export const GET: APIRoute = () => {
  const items = standards.map((s) => ({
    id: s.id,
    code: code(s),
    zh: s["title-zh"] ?? "",
    en: s["title-en"] ?? "",
    family: s.family,
    status: s.status,
  }));
  return new Response(JSON.stringify(items), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
