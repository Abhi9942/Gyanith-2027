import TeamBridge from "./TeamBridge"
import FestivalBrand from "./FestivalBrand"
import type { CSSProperties } from "react"
import Runtime from "./Runtime"
import "./home.css"
import "./voyage.css"
import "./campus.css"
import "./festival-header.css"
import "./finishing.css"
import "./afterhours.css"
import "./timetable.css"
import "./mono.css"
import "./tunnel.css"
import "./festival-effects.css"
function Intro() {
  return (
    <div id={"intro"}>
      <div className="monsoon lowCloud" aria-hidden="true" style={{"--side":-1,"--bias":"18%","--edge":"to right"} as CSSProperties} />
      <div className="monsoon lowCloud" aria-hidden="true" style={{"--side":1,"--bias":"74%","--edge":"to left"} as CSSProperties} />
      <div className="tag micro">NIT Puducherry</div>
      <div id="mobileSeal" aria-hidden="true">
        <svg
          xmlns={"http://www.w3.org/2000/svg"}
          viewBox={"0 0 84 94"}
          fill={"none"}
        >
          {"\n"}
          <path
            d={
              "M50.6402 4.70046L42.3403 0.000469866L0.840088 23.4999L42.3408 47.0007L83.8401 23.5004L58.9401 9.40045L50.6406 14.1001L34.0406 23.5L42.3403 28.2001L58.9403 18.8002L67.24 23.5003L58.94 28.2003L42.34 37.6002L34.0403 32.9001L25.7406 28.2L17.4409 23.4999L50.6402 4.70046Z"
            }
            fill={"#f0feff"}
          />
          {"\n"}
          <path
            d={
              "M42.3403 28.2001L42.34 37.6002L58.94 28.2003L58.9403 18.8002L42.3403 28.2001Z"
            }
            fill={"#0445af"}
          />
          {"\n"}
          <path
            d={"M58.94 28.2003L67.24 23.5003L58.9403 18.8002L58.94 28.2003Z"}
            fill={"#0669df"}
          />
          {"\n"}
          <path
            d={
              "M34.0403 32.9001L42.34 37.6002L42.3403 28.2001L34.0406 23.5L34.0403 32.9001Z"
            }
            fill={"#067cf6"}
          />
          {"\n"}
          <path
            d={
              "M17.4409 23.4999L25.7406 28.2L34.0406 23.5L50.6406 14.1001L50.6402 4.70046L17.4409 23.4999Z"
            }
            fill={"#73cefb"}
          />
          {"\n"}
          <path
            d={
              "M42.3399 56.4001L42.3408 47.0007L0.840088 23.4999L0.840639 70.5001L42.3401 94L42.3399 65.8001L17.4403 51.7001L17.4403 61.1001L34.0401 70.5001L34.0402 79.9001L9.14049 65.8001L9.14035 37.6001L17.4414 42.3008L25.7401 47.0001L42.3399 56.4001Z"
            }
            fill={"#c0f1fd"}
          />
          {"\n"}
          <path
            d={
              "M17.4403 61.1001L17.4403 51.7001L17.4414 42.3008L9.14035 37.6001L9.14049 65.8001L17.4403 61.1001Z"
            }
            fill={"#299cfa"}
          />
          {"\n"}
          <path
            d={
              "M34.0402 79.9001L34.0401 70.5001L17.4403 61.1001L9.14049 65.8001L34.0402 79.9001Z"
            }
            fill={"#53bbfb"}
          />
          {"\n"}
          <path
            d={
              "M25.7401 47.0001L17.4403 51.7001L42.3399 65.8001L67.24 51.7002L59.3934 46.7435L42.3399 56.4001L25.7401 47.0001Z"
            }
            fill={"#88d9fc"}
          />
          {"\n"}
          <path
            d={
              "M42.3408 47.0007L42.3399 56.4001L59.3934 46.7435L67.2402 42.3002L75.5401 37.6003L75.5397 65.8005L50.64 79.9001L50.6401 70.5L67.2399 61.1003L67.24 51.7002L42.3399 65.8001L42.3401 94L83.839 70.4995L83.8401 23.5004L42.3408 47.0007Z"
            }
            fill={"#5fc2fb"}
          />
          {"\n"}
          <path
            d={
              "M75.5401 37.6003L67.2402 42.3002L67.24 51.7002L67.2399 61.1003L75.5397 65.8005L75.5401 37.6003Z"
            }
            fill={"#bceffd"}
          />
          {"\n"}
          <path
            d={
              "M50.6401 70.5L50.64 79.9001L75.5397 65.8005L67.2399 61.1003L50.6401 70.5Z"
            }
            fill={"#79d1fc"}
          />
          {"\n"}
        </svg>
        <svg className="dial" viewBox="0 0 500 500" fill="none" stroke="#79d1fc"><defs><path id="orbit" d="M250 250m-219 0a219 219 0 1 1 438 0a219 219 0 1 1 -438 0"/></defs><circle cx="250" cy="250" r="240" opacity=".45" strokeDasharray="1 5" strokeWidth="6"/><circle cx="250" cy="250" r="206" opacity=".35"/><text fill="#f0fdff" stroke="none" fontFamily="monospace" letterSpacing="5" fontSize="10"><textPath href="#orbit" textLength="1370">GYANITH   ✦   NIT PUDUCHERRY   ✦   KARAIKAL   ✦   GYANITH   ✦   NIT PUDUCHERRY   ✦   KARAIKAL   ✦   </textPath></text><g><circle cx="250" cy="250" r="190" strokeDasharray="180 40 40 150"/><circle cx="250" cy="250" r="142" strokeWidth="14" opacity=".55" strokeDasharray="1 5"/><circle cx="250" cy="250" r="124" strokeDasharray="90 50 4 52"/><circle cx="250" cy="60" r="5" fill="#f0fdff"/></g><circle id="progress" cx="250" cy="250" r="170" strokeWidth="2" stroke="#f0fdff" pathLength="100" strokeDasharray="100" strokeDashoffset="100"/></svg>
      </div>
      <div id="burst" />
      <div className="introBar">
        <output aria-live="off" aria-label="Intro animation">000%</output>
        <button id="skip" className="micro">Skip intro ↗</button>
      </div>
      <div id="fill" />
    </div>
  )
}
function FestivalLinks({phone = false} = {}) {
  return (
    <nav className={phone ? "phoneLinks" : "pillLinks"} id={phone ? "phoneLinks" : undefined} aria-label="Main navigation">
      {!phone && <a href="/about"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/></svg>About</a>}
      <a href="/events"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7 2v4m10-4v4M3 9h18M8 14l3 3 5-5" /></svg>Events</a>
      <a href="/accommodation" aria-label="Accommodation"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4v16m18 0v-7a3 3 0 0 0-3-3h-6v6M3 16h18M9 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z" /></svg>Accommodation</a>
      <a href="/team"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a7 6 0 0 1 14 0M16 4a4 4 0 0 1 0 8m2 3q4 1 4 5" /></svg>Team</a>
      <a href="/map"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10a8 8 0 0 1 16 0q0 5-8 12Q4 15 4 10Zm11 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z" /></svg>Map</a>
      <a href="/sponsors"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4 1.2-7-5-5 7-1Z" /></svg>Sponsors</a>
      <a href="/tickets"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 5v2m0 4v2m0 4v2" /></svg>Passes</a>
    </nav>
  )
}
function Header() {
  return (
    <header id="festivalBar">
      <div className="navRow">
        <FestivalBrand />
        <FestivalLinks />
        <div className="navActions">
          <a className="phoneAbout" href="/about">About</a>
          <a className="registerLink" href="/login"><span>Register</span></a>
          <button className="phoneToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="phoneLinks">
            <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 5h18"/><path d="M3 12h18"/><path d="M3 19h18"/>
            </svg>
          </button>
        </div>
      </div>
      <FestivalLinks phone />
    </header>
  )
}
function Stage() {
  return (
    <section id={"stage"}>
      {"\n"}
      <div id={"skyline"} />
      <canvas id={"sea"} aria-hidden={"true"} />
      <div id="coast" aria-hidden="true"><div className="glints"/></div><div id={"gate"} />
      <div id={"scenes"} /><nav id="beacons" aria-label="City landmarks" />
      <canvas id={"dust"} />
      {"\n"}
      <div id={"splash"}>
        {"\n"}
        <div className="bayLabel">{"NIT Puducherry   /   Tech Fest 2027"}</div>
        <h1 aria-label={"Gyanith"}>
          <svg
            viewBox={"0 0 892 110"}
            fill={"currentColor"}
            aria-hidden={"true"}
          >
            <path
              d={
                "M126 17H28L9 36V79L28 98H124V60H72 M151 15L208 61L265 15 M208 61V99 M267 99L337 12L407 99 M438 99V14L558 98V14 M600 14V99 M636 16H748 M692 16V99 M775 14V99 M883 14V99 M775 57H883"
              }
            />
          </svg>
        </h1>
        <div id={"when"}>
          <span id={"year"}>{"2027"}</span>
          <a href={"/schedule"}>
            <span id={"festivalDate"} />
            <time data-count={""}>{"Dates to be announced"}</time>
          </a>
        </div>
      </div>
      {"\n"}
      <div id={"rail"} />
      <nav className="districts" aria-label="Explore Gyanith">
        <button type="button" id="sail">Explore events <span>↓</span></button>
        <a href="/schedule">Schedule ↗</a>
      </nav>
      <svg className="turbine" viewBox="-100 -100 200 200" aria-hidden="true">
        <circle r="91" strokeDasharray="0.6 3.4" strokeWidth="4" />
        <circle r="85" strokeDasharray="62 5 1 5 30 164" />
        <circle r="79" strokeDasharray="2 6" />
        <path d="M-98 0H-70M70 0H98M0-98V-70M0 70V98" />
      </svg>
      <div id={"meter"} />
      {"\n"}
      <div className={"bar"}>
        <button id={"sound"} aria-label="Unmute" className={"flex"}>
          <span id={"wave"} />
          
        </button>
        <button id={"down"} className={"micro"}>
          <span>{"Descend"}</span>
          <i />
        </button>
        <div className={"location flex micro"}>
          <i className={"pulse"} />
          {"Karaikal, India"}
        </div>
      </div>
      {"\n"}
    </section>
  )
}
function Proshows() {
  return (
    <section id={"proshows"} aria-label={"Proshows"}>
      {"\n"}
      <div className={"soundstage"} />
    </section>
  )
}
function Story() {
  return (
    <section id={"story"}>
      <div>
        <small>{"03   /   About Gyanith"}</small>
        <h2>
          {"Made in"}
          <br />
          {"Karaikal"}
          <span style={{ color: "var(--fire)" } as CSSProperties}>{"."}</span>
        </h2>
        <p>
          {
            "Gyanith is the annual technical festival of NIT Puducherry. On campus, a circuit diagram becomes a working board, a model bridge faces its first load, and a team’s last adjustment gets tested on the RC track."
          }
        </p>
        <a className={"action"} href={"/about"}>
          {"About Gyanith ↗"}
        </a>
      </div>
    </section>
  )
}
function PortalNav() {
  return (
    <section id={"portalNav"} style={{ "--art": "none" } as CSSProperties}>
      <small>{"01   /   Choose your event"}</small>
      <h2>
        {"Programme"}
        <span style={{ color: "var(--fire)" } as CSSProperties}>{"."}</span>
      </h2>
      <div className={"cards"} />
      <div className={"visitLinks"}>
        <a href={"/schedule"}>{"Schedule ↗"}</a>
        <a href={"/accommodation"}>{"Accommodation ↗"}</a>
        <a href={"/map"}>{"Campus map ↗"}</a>
      </div>
      <Proshows />
      <Story />
      {"\n"}
    </section>
  )
}
function Page() {
  return <section id={"page"} hidden={true} />
}
function Main() {
  return (
    <main>
      {"\n"}
      <div id={"journey"} style={{ "--art": "none" } as CSSProperties}>
        <div id="bayWorld" aria-hidden="true">
          <div className="nightSky"/>
          <div id="waterfront">
            <div className="bayLights"/>
            <i className="searchBeam"/><i className="searchBeam second"/>
            <div className="express"><i/></div>
          </div>
          <div className="nearPier" />
        </div>
        <Stage />
        <section id="voyage" aria-label="Gyanith City tour">
          <canvas aria-hidden="true" />
          <div id="tidelight"/>
          <div id="portDate" className="flightClock" hidden role="timer"/>
          <div id="skyDial" aria-hidden="true">27</div>
          <div id="portCopy" aria-live="polite">
            <small>NIT Puducherry · Tech Fest 2027</small>
            <h2>Gyanith</h2>
            <p>Karaikal, India · Dates to be announced</p>
            <div id="portActions"><a href="?train=1">Board train ↓</a></div>
          </div>
          <div id="portPins"/>
          <nav aria-label="City destinations" id="portStops"/>
          <div id="portBase">
            <div id="portAudio">
              <div className="volumePanel" hidden><input type="range" aria-label="Volume" min="0" max="100" defaultValue="65"/></div>
            </div>
            <button id="portNext" hidden>Enter city ↓</button>
            <button id="portSkip" hidden>Schedule ↗</button>
          </div>
          <div id="portProgress" />
        </section>
      </div>
      {"\n"}
      <section id="gyTunnel" aria-label="Gyanith 2026 photo gallery"><div><canvas role="img" aria-label="Concert crowds, live performances and the Gyanith Auto Expo" /></div></section>
      <section id="nightSchedule" aria-label="Three-day festival schedule" hidden={false} />
      <PortalNav />
      {"\n"}
      <Page />
      {"\n"}
    </main>
  )
}
function Footer() {
  return (
    <footer id="festivalFoot" className="mono">
      <div className="footWrap">
        <button className="footSunset" type="button" aria-label="Illuminate the Gyanith wordmark"><canvas aria-hidden="true" /></button>
        <div className="footContent">
          <div className="footMeta"><strong>Gyanith 2027</strong><p>Annual technical festival<br /><span>NIT Puducherry, Karaikal, India</span></p></div>
      <div className="footDirectory">
        <div><small>Festival</small>
          <a href="/team">Team</a>
          <a href="/sponsors">Sponsors</a>
        </div>
        <div><small>Programme</small>
          <a href="/events">Events</a>
          <a href="/workshops">Workshops</a>
          <a href="/gaming">Games</a>
          <a href="/proshow">Pro Shows</a>
        </div>
        <div><small>Visit</small>
          <a href="/schedule">Schedule</a>
          <a href="/map">Campus map</a>
          <a href="/accommodation">Accommodation</a>
          <a href="/contact">Contacts &amp; FAQ</a>
        </div>
      </div>
      </div>
      <div className="footBase">
        <a href="/">© 2027 Gyanith</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a id="organiser" href="/admin">Organiser login ↗</a>
        <button id={"replay"}>{"↻ Replay intro"}</button>
        <button data-nav-action={"top"}>{"Back to top ↑"}</button>
      </div>
      </div>
    </footer>
  )
}
function Dialog() {
  return (
    <dialog>
      <button aria-label={"Close"} data-nav-action={"close"}>
        {"×"}
      </button>
      <div />
    </dialog>
  )
}
function BookingActions() {
  return (
    <div id={"bookingActions"} hidden={true}>
      <button data-id={"3"} />
    </div>
  )
}
function ArcadeBox() {
  return (
    <dialog id={"arcadeBox"} aria-label={"Solar Rush arcade"}>
      {"\n"}
      <canvas
        aria-label={
          "Switch lanes to collect cyan crystals and dodge orange barricades"
        }
      />
      {"\n"}
      <div id={"gamePanel"}>
        <small>{"Gyanith   /   Arcade 01"}</small>
        <h2>{"Solar Rush"}</h2>
        <p />
        <button id={"ignite"}>{"Start run ↗"}</button>
        <button id={"publishRun"} hidden={true}>
          {"Post score anonymously"}
        </button>
        <div id={"rankMsg"} />
        <a
          style={
            {
              pointerEvents: "auto",
              color: "#ffd39e",
              fontSize: "13px",
              marginTop: "10px",
            } as CSSProperties
          }
          href={"/leaderboard"}
          data-nav-action={"close"}
        >
          {"Leaderboard ↗"}
        </a>
      </div>
      {"\n"}
      <div className={"hud"}>
        <div className={"result"}>
          <small>{"Score"}</small>
          <span id={"points"}>{"00000"}</span>
        </div>
        <div className={"result"}>
          <small>{"Best"}</small>
          <span id={"record"}>{"00000"}</span>
        </div>
        <button id={"halt"} aria-label={"Pause game"}>
          {"Ⅱ"}
        </button>
        <button id={"exitGame"} aria-label={"Close game"}>
          {"×"}
        </button>
      </div>
      {"\n"}
      <div id={"fuel"} aria-live={"polite"} />
      {"\n"}
      <div id={"steer"}>
        <button aria-label={"Move left"}>{"←"}</button>
        <small>{"← →   /   A D   /   Swipe"}</small>
        <button aria-label={"Move right"}>{"→"}</button>
      </div>
      {"\n"}
    </dialog>
  )
}
function Lightbox() {
  return (
    <dialog id={"lightbox"}>
      <button data-nav-action={"close"} aria-label={"Close photo"}>
        {"×"}
      </button>
      <img alt={""} />
      <p />
    </dialog>
  )
}
export default function FestivalPage({ path }: { path: string }) {
  const canonical = "https://gyanith-next.appwrite.network" + path
  return (
    <>
      {path === "/" && <>
        <link rel="preload" href="/city-stills/0.webp" as="image" fetchPriority="high" />
        <link rel="preload" href="/cloud-bank.webp" as="image" media="(min-width:801px) and (pointer:fine) and (prefers-reduced-motion:no-preference)" />
        {["voyage.js?v=stage33","afterhours.js?v=fast28","rail.js?v=fast28","geometry.js?v=fast28","three-170.js?v=summit16"].map(file =>
          <link key={file} rel="modulepreload" href={"/"+file} />)}
        {["afterhours"].map(name =>
          <link key={name} rel="preload" as="fetch" crossOrigin="anonymous" href={"/"+name+".planes.gz?v=fast28"} />)}
        {["stone-768","rain-normal-768","passes","register"].map(name =>
          <link key={name} rel="preload" as="image" crossOrigin="anonymous" href={"/"+name+".webp?v=fast28"} fetchPriority="low" />)}
      </>}
      {path !== "/" && <span hidden data-inner-route="" />}
      {path === "/tickets" && <link rel="preload" as="style" href="/engraved.css?v=reg27-lens1" />}
      {path === "/team" && <link rel="preload" as="style" href="/roster.css?v=lens1" />}
      <link rel="canonical" href={canonical} />
      <meta property="og:url" content={canonical} />
    </>
  )
}

export function FestivalShell() {
  return (
    <>
      <meta name={"theme-color"} content={"#070a0c"} />
      <meta
        name={"description"}
        content={
          "Explore Gyanith 2027 at NIT Puducherry, Karaikal. Browse competitions, workshops, festival passes and the event schedule."
        }
      />
      <meta property={"og:type"} content={"website"} />
      <meta property={"og:title"} content={"Gyanith 2027 · NIT Puducherry"} />
      <meta
        property={"og:description"}
        content={
          "Explore competitions, workshops, passes and the festival schedule in Karaikal."
        }
      />
      <meta
        property={"og:image"}
        content={"https://gyanith-next.appwrite.network/city-stills/0.webp"}
      />
      <meta property="og:image:alt" content="Gyanith 2027 festival city at NIT Puducherry" />
      <meta name="twitter:image" content="https://gyanith-next.appwrite.network/city-stills/0.webp" />
      <meta name={"twitter:card"} content={"summary_large_image"} />
      <title>{"Gyanith 2027 — NIT Puducherry"}</title>

      <link rel={"manifest"} href={"/manifest.webmanifest"} />
      <meta name={"theme-color"} content={"#10141a"} />
      
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/bebas-neue.woff2" />
      <link rel="stylesheet" href="/placeholders.css?v=cards1" precedence="festival" />
      <Intro />
      <Header />
      <Main />
      <Footer />
      <Dialog />
      <BookingActions />
      <ArcadeBox />
      <Lightbox />
      <TeamBridge />
      <Runtime
        scripts={[
          { src: "/routes.js?v=reg27", module: false, defer: false },
          { src: "/home-0.js?v=summit16", module: false, defer: false },
          { src: "/home-1.js?v=stage33", module: false, defer: false },
          { src: "/home-3.js?v=stage33", module: false, defer: false },
          { src: "/voyage.js?v=stage33", module: true, defer: false },
          { src: "/tunnel.js?v=fast28", module: true, defer: false },
          { src: "/home-4.js?v=stage33", module: true, defer: false },
          { src: "/register.js?v=reg27", module: false, defer: true },
        ]}
      />
    </>
  )
}
