import { getVehicleOptions } from "@/lib/data";

export const revalidate = 3600;
/** The car list for the fit checker. Loaded only when a visitor opens it, so product pages stay light. */
export async function GET() {
  return Response.json((await getVehicleOptions()).filter((v) => v.models.length).map(({ name, slug, luxury, models, years }) => ({ name, slug, luxury, models, years })), { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600" } });
}
