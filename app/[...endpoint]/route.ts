import main from "../../server/main.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function handle(request: Request): Promise<Response> {
  const headers = Object.fromEntries(request.headers);
  // Appwrite Sites injects a scoped, per-request key at its SSR gateway.
  // Standalone servers must never accept the incoming header.
  const runtimeKey = process.env.GYANITH_SITE_RUNTIME === "appwrite"
    ? headers["x-appwrite-key"] : undefined;
  headers["x-appwrite-key"] = process.env.APPWRITE_API_KEY || runtimeKey || "";
  const pathname = new URL(request.url).pathname;
  // Unmatched page URLs should never require a database connection.
  if (request.method === "GET" && !/^\/(api\/(events|board)$|images\/|media\/)/.test(pathname))
    return new Response("Not found", { status: 404 });
  const path = pathname === "/api/admin-session" ? "/login" : pathname === "/api/team-action" ? "/team" : pathname;
  const reader=request.body?.getReader()
  const chunks: Uint8Array[]=[]
  let size=0
  while(reader){
    const {done,value}=await reader.read()
    if(done)break
    size+=value.byteLength
    if(size>=100000){
      await reader.cancel()
      return Response.json({error:'Request too large'},{status:413})
    }
    chunks.push(value)
  }
  const bodyBinary=Buffer.concat(chunks)
  return main({
    req: { method: request.method, path, headers, bodyBinary },
    res: {
      json: (value: unknown, status: number, headers: HeadersInit) =>
        Response.json(value, { status, headers }),
      binary: (value: Uint8Array, status: number, headers: HeadersInit) =>
        new Response(new Uint8Array(value), { status, headers }),
    },
    error: console.error,
  });
}
export { handle as GET, handle as POST };
