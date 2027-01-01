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
  const multipart = path === "/save" && request.method === "POST" && headers["content-type"]?.startsWith("multipart/form-data;")
  if (multipart && (!process.env.PUBLIC_ORIGIN || headers.origin !== process.env.PUBLIC_ORIGIN || !/(?:^|;\s*)__Host-gyanith=.+/.test(headers.cookie || "")))
    return Response.json({error:"Staff session required"}, {status:403})
  const reader=request.body?.getReader()
  const chunks: Uint8Array[]=[]
  let size=0
  while(reader){
    const {done,value}=await reader.read()
    if(done)break
    size+=value.byteLength
    if(size >= (multipart ? 16_110_000 : 100_000)){
      await reader.cancel()
      return Response.json({error:'Request too large'},{status:413})
    }
    chunks.push(value)
  }
  let bodyBinary=Buffer.concat(chunks)
  let upload: Buffer | undefined
  if (multipart) {
    try {
      const form = await new Response(new Uint8Array(bodyBinary), { headers: { "content-type": headers["content-type"] } }).formData()
      const file = form.get("file"), fields = form.get("fields")
      if (!(file instanceof Blob) || file.size > 16_000_000 || !file.size || typeof fields !== "string" || fields.length >= 100_000) throw Error()
      upload = Buffer.from(await file.arrayBuffer())
      bodyBinary = Buffer.from(fields)
      headers["content-type"] = "application/json"
    } catch {
      return Response.json({error:"Invalid upload. Choose a photo up to 16 MB."}, {status:400})
    }
  }
  return main({
    req: { method: request.method, path, headers, bodyBinary, upload },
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
