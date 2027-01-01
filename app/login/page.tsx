import FestivalBrand from "../FestivalBrand"
import Runtime from "../Runtime"
import "./login.css"
import "./glass.css"
import "./tickets.css"
export default function Page(){
 return <>
 <title>Passport · Gyanith 2027</title>
 <link rel="preload" as="image" href="/passport-glass.webp" />
 <main id="app"><span className="sessionCheck" role="status">Checking your session…</span></main>
 <div id="parking" hidden>
   <FestivalBrand />
 <div id={"signin"} hidden={true}>
        {"\n"}
        <form id={"auth"} method={"post"}>
          {"\n"}
          <h2 id={"authTitle"}>{"Sign in"}</h2>
          {"\n"}
          <label id={"emailRow"}>
            {"Email address"}
            <input
              id={"mail"}
              type={"email"}
              autoComplete={"username"}
              placeholder={"you@college.edu"}
              required={true}
              maxLength={200}
            />
          </label>
          {"\n"}
          <label hidden={true} id={"codeRow"}>
            <span>Verification code</span>
            <span className="splitField">
              <span id="digits" aria-hidden="true" />
            <input
              id={"code"}
              aria-label="Verification code"
              aria-describedby="notice"
              type="text"
              autoComplete={"one-time-code"}
              inputMode={"numeric"}
              pattern={"[0-9]{6,12}"}
              maxLength={12}
              disabled={true}
              required={true}
            />
            </span>
          </label>
          {"\n"}
          <p id={"guide"} hidden={true} />
          {"\n"}
          <button id={"submitAuth"}>{"Send code →"}</button>
          {"\n"}
          <button type={"button"} hidden={true} id={"switchMode"}>
            {"Resend code"}
          </button>
          {"\n"}
          <div id={"notice"} role={"status"} />
          {"\n"}
          <div id={"social"}>
            <div className="divider">or continue with</div>
            <div id={"googleButton"} />
            <button type="button" id="googleRetry"><strong aria-hidden="true">G</strong>Continue with Google</button>
            <div id={"googleNote"} role={"status"} />

          </div>
          {"\n"}
        </form>
        {"\n"}
        <a href={"/privacy"} className={"policy"}>
          {"Privacy & terms ↗"}
        </a>
      </div>
      {"\n"}


 </div>
 <div id="certificate"/>
 <dialog id="modal" aria-labelledby="title"/>
 <div id="toast" role="status"/>
 <Runtime scripts={[{src:"/login-0.js?v=about28",module:false,defer:false}]}/>
 </>
}
