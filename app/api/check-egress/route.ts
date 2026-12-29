export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const response = await fetch("https://api.ipify.org?format=json", { cache: "no-store" });
  const data = await response.json();
  console.log("Temporary egress diagnostic:", data.ip);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
