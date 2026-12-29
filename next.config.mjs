export default {
  outputFileTracingRoot: import.meta.dirname,
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["node-appwrite", "razorpay", "google-auth-library"],
  async redirects() {
    const aliases = {
      "/home": "/", "/passes": "/tickets", "/proshows": "/proshow",
      "/discover": "/events", "/discover/:id": "/events/:id",
      "/guide": "/contact", "/profile": "/shortlist",
      "/terms-and-conditions": "/terms", "/privacy-policy": "/privacy",
      "/cancellation-policy": "/terms", "/refund-policy": "/terms",
    };
    return Object.entries(aliases).map(([source, destination]) => ({
      source, destination, permanent: false,
    }));
  },
  async headers() {
    return ["/sw.js", "/tour-version.json", "/pulse.html"].map(source => ({
      source, headers: [{key: "Cache-Control", value: "no-cache, must-revalidate"}]
    }));
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/app192.png" }];
  },
};
