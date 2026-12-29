import FestivalBrand from "../FestivalBrand"
import Runtime from "../Runtime"
import "./login.css"
export default function Page(){
 return <>
 <title>Passport · Gyanith 2027</title>
 <main id="app">Checking your session…</main>
 <div id="parking" hidden>
   <FestivalBrand />
 <div id={"signin"} hidden={true}>
        {"\n"}
        <form id={"auth"} method={"post"}>
          {"\n"}
          <h2 id={"authTitle"}>{"Sign in"}</h2>
          {"\n"}
          <div id={"social"}>
            <div id={"googleButton"} />
            <div id={"googleNote"} role={"status"} />
            <div className={"divider"}>{"or use email"}</div>
          </div>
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
            {"Email verification code"}
            <input
              id={"code"}
              autoComplete={"one-time-code"}
              inputMode={"numeric"}
              pattern={"[0-9]{6,12}"}
              maxLength={12}
              disabled={true}
              required={true}
            />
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
 <Runtime scripts={[{src:"/login-0.js?v=harbour3",module:false,defer:false}]}/>
 </>
}
