import type { CSSProperties } from "react"
import Runtime from "../Runtime"
import "./admin.css"
function Header() {
  return (
    <header>
      <a href={"/"}>{"◈   G Y A N I T H   /   ADMIN"}</a>
      <div className={"flex"}>
        <span id={"gateway"} />
        <button id={"out"} hidden={true}>
          {"Sign out"}
        </button>
      </div>
    </header>
  )
}
function Error() {
  return <div id={"error"} role={"alert"} />
}
function Login() {
  return (
    <form id={"login"} method="post">
      <small>{"NIT PUDUCHERRY"}</small>
      <h1>{"Organiser sign in"}</h1>
      <label>
        {"Email"}
        <input
          name={"email"}
          type={"email"}
          required={true}
          autoComplete={"username"}
        />
      </label>
      <label>
        {"Password"}
        <input
          name={"password"}
          type={"password"}
          required={true}
          autoComplete={"current-password"}
        />
      </label>
      <div id="verifyOrg" hidden>
        <p id="codeHint">Verify your email once to activate organiser access.</p>
        <button type="button" id="restartStaff" hidden>Start again</button>
        <button type="button" id="sendOrgCode">Send verification code</button>
        <label>Code from email<input name="orgCode" inputMode="numeric" autoComplete="one-time-code" maxLength={12} /></label>
      </div>
      <button className={"hot"}>{"Sign in →"}</button>
    </form>
  )
}
function DeskInfo() {
  return <section id={"deskInfo"} />
}
function GateBox() {
  return (
    <section className={"box"} id={"gateBox"}>
      <h2 id="scanTitle">Gate check-in</h2>
      <div className={"flex"}>
        <input
          id={"reference"}
          placeholder={"Registration reference"}
          aria-label={"Registration reference"}
        />
        <button id={"lookup"}>{"Check pass"}</button>
        <button id={"scan"}>{"Scan QR"}</button>
      </div>
      <video
        id={"camera"}
        hidden={true}
        style={{ width: "min(100%,380px)" } as CSSProperties}
        playsInline={true}
        muted={true}
      />
      <select
        hidden={true}
        id={"doorChoice"}
        aria-label={"Choose event to check in"}
      />
      <p role={"status"} id={"result"} />
      <button className={"hot"} id={"admit"} hidden={true}>
        {"Confirm entry"}
      </button>
    </section>
  )
}
function People() {
  return (
    <section id={"people"}>
      <details className={"box"}>
        <summary>{"Teams and participants"}</summary>
        <div id={"teams"} />
      </details>
      <details className={"box"}>
        <summary id="activitySummary">Staff activity</summary>
        <label>Find staff activity<input type="search" id="auditSearch" placeholder="Email, ID, action or reference"/></label>
        <label>Severity
          <select id="severity">
            <option value="">All levels</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="notice">Notice</option>
            <option value="info">Info</option>
          </select>
        </label>
        <div
          id={"history"}
          style={{ maxHeight: "320px", overflow: "auto" } as CSSProperties}
        />
        <button id="olderLogs" hidden>Load earlier activity</button>
      </details>
      <h1>{"Registrations"}</h1>
      <div className={"stats"} />
      <div className={"flex"}>
        <input
          id={"search"}
          placeholder={"Search name, college, ID…"}
          aria-label={"Search"}
        />
        <select id={"college"} aria-label={"College"} />
        <select id={"event"} aria-label={"Event"} />
        <select id={"status"} aria-label={"Status"}>
          <option value={""}>{"All statuses"}</option>
          <option>{"paid"}</option>
          <option>{"free"}</option>
          <option>{"pending"}</option>
          <option>{"failed"}</option>
          <option>{"creating"}</option>
          <option>{"refunded"}</option>
          <option>{"review"}</option>
        </select>
        <select id="paymentMode" aria-label="Payment mode" />
        <select id="refundFilter" aria-label="Refund status" />
        <button id={"csv"}>{"Export CSV ↓"}</button>
      </div>
      <div id={"summary"} className={"box"} />
      <div className={"box"} id={"records"} />
    </section>
  )
}
function PassPanel() {
  return (
    <section id={"passPanel"} hidden={true}>
      <h1>{"Festival passes"}</h1>
      <p>
        {
          "Each pass gives one person one entry per selected event. Included events are locked after the first registration. Close sales before changing the selection."
        }
      </p>
      <div id={"plans"} />
    </section>
  )
}
function Catalog() {
  return (
    <section id={"catalog"} hidden={true}>
      <h1>{"Programme & website"}</h1>
      <p>
        {
          "Publish events, contacts and photos here. Choose Festival dates to turn on the countdown. Only the newest published date entry is used."
        }
      </p>
      <select id={"categoryFilter"} aria-label={"Filter content"}>
        <option value={""}>{"All categories"}</option>
      </select>
      <div className={"box"} id={"items"} />
    </section>
  )
}
function Main() {
  return (
    <main hidden={true}>
      <nav>
        <button id={"reg"}>{"Registrations"}</button>
        <button id={"bundles"}>{"Passes"}</button>
        <button id={"cat"}>{"Programme & website"}</button>
        <select id="switchDesk" aria-label="Switch desk" hidden />
        <button id={"refresh"}>{"Refresh"}</button>
        <button id="loadMoreRows" type="button" hidden>Load more</button>
        <button id={"add"} className={"hot"}>
          {"+ Add event or content"}
        </button>
      </nav>
      {"\n"}
      <section id="ownerTools" hidden>
        <div className="flex">
          <button id="displayMode" aria-pressed="false">Public ₹1 demo · Off</button>
          <span id="displayNote" />
        </div>
        <details id="gatewaySettings" className="box" hidden>
          <summary>Payment settings</summary>
          <div />
        </details>
        <details className="box">
          <summary id="accessTitle">Staff access</summary>
          <p>Choose one or more desks. Staff sign in with their verified Appwrite email, password and email code. Changes require a fresh sign-in.</p>
          <form id="accessForm">
            <label>Staff email<input type="email" name="staffEmail" required maxLength={254} autoComplete="off"/></label>
            <div id="roleList" />
            <div className="flex"><button className="hot">Save access</button><button type="reset">Clear</button></div>
          </form>
          <div id="grants" />
        </details>
      </section>
      <p id="progress" role="status" />
      <DeskInfo />
      <section id="staffDesk" hidden>
        <h1 id="deskTitle" />
        <form id="cashReceipt" className="box" hidden>
          <h2>Record a cash payment</h2>
          <label>Registration reference<input name="reference" required pattern="[a-f0-9]{32}" /></label>
          <label>Cash received in ₹<input name="amount" type="number" step="0.01" min="1" required /></label>
          <button className="hot">Confirm receipt</button>
        </form>
        <label>Find a booking<input type="search" id="deskSearch" placeholder="Search by name or event" /></label>
        <div className="flex">
          <select id="deskCollege" aria-label="College" />
          <select id="deskEvent" aria-label="Event" />
          <select id="deskStatus" aria-label="Status" />
          <select id="deskMode" aria-label="Payment mode" />
          <select id="deskRefund" aria-label="Refund status" />
        </div>
        <div id="deskTotals" className="stats" />
        <div id="deskRows" className="box" />
      </section>
      <GateBox />
      {"\n"}
      <People />
      {"\n"}
      <PassPanel />
      {"\n"}
      {"\n"}
      <Catalog />
    </main>
  )
}
function Dialog() {
  return (
    <dialog>
      <form id={"editor"}>
        <small>{"PROGRAMME"}</small>
        <h2>{"Event details"}</h2>
        <label>
          {"Category"}
          <select name={"category"}>
            <option value={"0"}>{"Competition"}</option>
            <option value={"1"}>{"Workshop"}</option>
            <option value={"2"}>{"Gaming & strategy"}</option>
            <option value={"3"}>{"Proshow"}</option>
            <option value={"6"}>{"Sponsor"}</option>
            <option value={"7"}>{"Organising team"}</option>
            <option value={"8"}>{"FAQ"}</option>
            <option value={"9"}>{"Contact"}</option>
            <option value={"11"}>{"Festival dates"}</option>
            <option value={"12"}>{"Accommodation"}</option>
            <option value={"13"}>{"Campus landmark"}</option>
          </select>
        </label>
        <label>Display order · lower numbers first
          <input type="number" name="position" placeholder="Automatic" min={0} max={9999}/>
        </label>
        <div id={"mediaBox"}>
          <label>
            {"Photo or poster · JPG, PNG or WebP up to 16 MB"}
            <small>Saved losslessly with smaller display copies</small>
            <input
              id={"upload"}
              type={"file"}
              accept={"image/png,image/jpeg,image/webp"}
            />
          </label>
          <label>
            {"Or use a public HTTPS image"}
            <input id={"showPhoto"} type={"url"} maxLength={1000} />
          </label>
          <label id={"clearBox"}>
            <input type={"checkbox"} id={"clear"} />
            {" Remove existing upload"}
          </label>
        </div>
        {"\n"}
        <label id={"external"}>
          {"Website or contact link (HTTPS)"}
          <input
            name={"link"}
            type={"url"}
            placeholder={"https://…"}
            maxLength={500}
          />
        </label>
        {"\n"}
        <div id={"entrySettings"}>
            <label>Early bird price per person (₹)
              <input type="number" name="earlyFee" step="0.01" min="1" max="99999.99" placeholder="Optional" />
            </label>
            <label>Early bird ends (IST)
              <input type="datetime-local" name="earlyUntil" />
            </label>
          <label>
            {"Department or interest"}
            <input
              name={"department"}
              maxLength={60}
              placeholder={"Robotics"}
            />
          </label>
          <label>
            {"Rulebook URL"}
            <input
              type={"url"}
              name={"rulebook"}
              maxLength={400}
              placeholder={"https://…"}
              pattern={"https://.*"}
            />
          </label>
          <label>
            {"Participation"}
            <select name={"format"}>
              <option value={""}>{"To be announced"}</option>
              <option>{"Solo"}</option>
              <option>{"Team"}</option>
            </select>
          </label>
          <label>
            {"Rules, eligibility and team size"}
            <textarea name={"rules"} maxLength={900} />
          </label>
          <label>
            {"Event FAQ · one question | answer per line"}
            <textarea
              name={"faq"}
              maxLength={900}
              placeholder={"What should I bring? | Bring your college ID."}
            />
          </label>
        </div>
        <label id={"prizeLabel"}>
          {"Prize pool (optional, include currency)"}
          <input name={"prize"} maxLength={40} placeholder={"₹10,000"} />
        </label>
        <label id={"tierLabel"}>
          {"Sponsor tier or team department"}
          <input name={"tier"} maxLength={60} list={"sponsorTiers"} />
        </label>
        <fieldset id={"crewFields"} hidden={true}>
          <legend>
            {"Optional public profile · publish only with permission"}
          </legend>
          <label>Team level
            <select name="level"><option value="">Unspecified</option><option>Coordinator</option><option>Head</option><option>Subhead</option><option>Member</option></select>
          </label>
          <label>Reports to<select name="reportsTo"><option value="">No direct lead</option></select></label>
          <label>
            {"Public title (optional)"}
            <input name="role" maxLength={80} placeholder="Festival coordinator" />
          </label>
          <label>
            {"Member message (back of badge)"}
            <input name={"message"} maxLength={160} placeholder="Find me at the help desk." />
          </label>
          <label>
            {"GitHub profile URL or username"}
            <input name={"github"} maxLength={250} />
          </label>
          <label>
            {"Instagram profile URL or handle"}
            <input name={"instagram"} maxLength={250} />
          </label>
          <label>
            {"LinkedIn profile URL or username"}
            <input
              name={"linkedin"}
              maxLength={250}
              placeholder={"https://www.linkedin.com/in/username"}
            />
          </label>
          <label>
            {"Public member email"}
              <input name="publicEmail" type="email" maxLength={160} />
            </label>
            <label>
              {"Department email (shared by the department)"}
              <input name="teamEmail" type="email" maxLength={160} />
            </label>
            <label>
              {"Public phone with country code"}
            <input
              name={"phone"}
              type={"tel"}
              placeholder={"+91…"}
              maxLength={16}
            />
          </label>
        </fieldset>
        <datalist id={"sponsorTiers"}>
          <option value={"Title Sponsors"} />
          <option value={"Co-Title Sponsors"} />
          <option value={"Powered By"} />
          <option value={"Platinum Sponsors"} />
          <option value={"Gold Sponsors"} />
          <option value={"Silver Sponsors"} />
          <option value={"Bronze Sponsors"} />
          <option value={"Media Partners"} />
          <option value={"Partners"} />
        </datalist>
        {"\n"}
        <div id={"dates"}>
          <small>{"All times in India (IST)"}</small>
          <div className={"pair"}>
            <label>
              {"Starts"}
              <input name={"start"} type={"datetime-local"} />
            </label>
            <label>
              {"Ends"}
              <input name={"end"} type={"datetime-local"} />
            </label>
          </div>
        </div>
        {"\n"}
        <div id={"capacity"} className={"pair"}>
          <label>
            {"Registration closes"}
            <input name={"deadline"} type={"datetime-local"} />
          </label>
          <label>
            {"Seats including reservations"}
            <input
              name={"limit"}
              type={"number"}
              min={"1"}
              max={"100000"}
              placeholder={"Unlimited"}
            />
          </label>
        </div>
        {"\n"}
        <label id={"secret"}>
          {"Reveal artist at (IST)"}
          <input name={"reveal"} type={"datetime-local"} />
        </label>
        {"\n"}
        <label>
          {"Title"}
          <input name={"title"} maxLength={120} required={true} />
        </label>
        <label>
          {"Description or caption"}
          <textarea
            name={"details"}
            rows={5}
            required={true}
            maxLength={4500}
          />
        </label>
        <label>
          {"Date and time (IST)"}
          <input name={"schedule"} placeholder={"e.g. 12 March, 10 AM"} />
        </label>
        <label>
          {"Venue"}
          <input name={"venue"} maxLength={160} />
        </label>
        <details id={"pinDetails"}>
          <summary>{"Campus map · place a pin"}</summary>
          <div id={"picker"} />
        </details>
        <label>
          {"Fee in ₹ per person (0 for free)"}
          <input
            type={"number"}
            step={".01"}
            min={"0"}
            max={"100000"}
            name={"fee"}
            required={true}
          />
        </label>
        <p id={"publishHint"} />
        <label>
          {"Visibility"}
          <select name={"state"}>
            <option value={"draft"}>{"Draft · hidden"}</option>
            <option value={"open"}>{"Open registration"}</option>
            <option value={"closed"}>{"Closed · visible"}</option>
            <option value={"archive"}>{"2026 archive"}</option>
          </select>
        </label>
        <p className={"warn"} />
        <div className={"flex"}>
          <button className={"hot"}>{"Save event"}</button>
          <button type={"button"} id={"cancel"}>
            {"Cancel"}
          </button>
          <button type={"button"} id={"remove"}>
            {"Delete"}
          </button>
        </div>
      </form>
    </dialog>
  )
}
export default function Page() {
  return (
    <>
      <title>{"Gyanith | Festival admin"}</title>
      <Header />
      <Error />
      <Login />
      <Main />
      <Dialog />
      <Runtime
        scripts={[{ src: "/admin-0.js?v=ops31", module: false, defer: false }]}
      />
    </>
  )
}

