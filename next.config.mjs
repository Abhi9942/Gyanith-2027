// Appwrite starts Next with the config outside the build scripts directory.
const scripts='programme home-0 home-1 home-3 home-4 routes register voyage rail geometry afterhours street signage optics arcade blocks facades timetable clouds tunnel three-170 admin-0 login-0 scanner showcase coast light-speed engraved pulse'.split(' ')
const jsPath='/:file('+scripts.join('|')+').js'
const br=[{type:'header',key:'accept-encoding',value:'(?:.*?,\\s*)?br(?:\\s*;\\s*q=(?:1(?:\\.0+)?|0?\\.0*[1-9]\\d*))?\\s*(?:,.*)?'}]
const production=process.env.NODE_ENV==='production'
export default {
  outputFileTracingRoot: import.meta.dirname,
  devIndicators: false,
  poweredByHeader: false,
  serverExternalPackages: ["node-appwrite", "razorpay", "google-auth-library"],
  async redirects() {
    const aliases = {
      "/my": "/login?view=registrations", "/home": "/", "/passes": "/tickets", "/proshows": "/proshow",
      "/discover": "/events", "/discover/:id": "/events/:id",
      "/guide": "/contact", "/profile": "/login",
      "/terms-and-conditions": "/terms", "/privacy-policy": "/privacy",
      "/cancellation-policy": "/terms", "/refund-policy": "/terms",
    };
    return Object.entries(aliases).map(([source, destination]) => ({
      source, destination, permanent: false,
    }));
  },
  async headers() {
    return [...(production?[
      {source:jsPath,headers:[{key:'Vary',value:'Accept-Encoding'},{key:'Content-Type',value:'application/javascript; charset=utf-8'}]},
      {source:jsPath,has:br,headers:[{key:'Content-Encoding',value:'br'}]}
    ]:[]),
    {source:"/:file(home-1|home-3|home-4|voyage|pulse).js",has:[{type:"query",key:"v",value:"stage33"}],headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
    {source:"/:file(admin-0|login-0|programme).js",has:[{type:"query",key:"v",value:"ops31"}],headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
    {source:"/:item(home-1|voyage|register|programme|placeholders).:format(js|css)",has:[{type:"query",key:"v",value:"cards1"}],headers:[{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
    { source: "/:asset(afterhours|carriage|stone-768|stone-1536|rain-normal-768|rain-normal-1536|passes|register|rail|geometry|voyage|home-1|tunnel|timetable).:ext(planes\\.gz|webp|js)", has: [{type:"query",key:"v",value:"fast28"}], headers: [{key:"Cache-Control",value:"public, max-age=31536000, immutable"}] }, ...["/sw.js", "/tour-version.json", "/pulse.html"].map(source => ({
      source, headers: [{key: "Cache-Control", value: "no-cache, must-revalidate"}]
    }))];
  },
  async rewrites() {
    return {beforeFiles:[
      ...(production?[
        {source:jsPath,has:br,destination:'/fast28/:file.js.br'},
        {source:jsPath,destination:'/fast28/:file.js'}
      ]:[]),
      {source:'/favicon.ico',destination:'/app192.png'}
    ]};
  },
};
