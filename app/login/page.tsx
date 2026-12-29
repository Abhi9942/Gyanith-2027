import type { CSSProperties } from "react"
import Runtime from "../Runtime"
import "./login.css"
function Section() {
  return (
    <section hidden={true}>
      <a className={"pill"} href={"/tickets"}>
        {"Browse passes ↗"}
      </a>
      <a className={"pill"} href={"/my"}>
        {"My schedule"}
      </a>{" "}
      <button className={"alt"} id={"out"}>
        {"Sign out"}
      </button>
      <div id={"cards"} />
    </section>
  )
}
function Main() {
  return (
    <main>
      <header>
        <a href={"/"}>{"↖ GYANITH / 27"}</a>
        <a href={"/admin"}>{"ORGANISERS"}</a>
      </header>
      {"\n"}
      <small>{"NIT PUDUCHERRY   /   PARTICIPANT"}</small>
      <h1>{"Passport"}</h1>
      {"\n"}
      <nav
        style={
          {
            padding: "16px 0",
            borderBlock: "1px solid #ffffff40",
            marginBottom: "20px",
          } as CSSProperties
        }
      >
        <a href={"/my"}>{"My schedule ↗"}</a>
        {"   /   "}
        <a href={"/tickets"}>{"Choose a pass ↗"}</a>
        {"   /   "}
        <a href={"/schedule"}>{"Schedule ↗"}</a>
      </nav>
      <p id={"intro"}>
        {
          "Sign in with your registration email to access passes, QR codes and teams. NIT Puducherry students should use their @nitpy.ac.in address."
        }
      </p>
      {"\n"}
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
      <p id={"msg"} role={"status"}>
        {"Checking your session…"}
      </p>
      <Section />
    </main>
  )
}
function Certificate() {
  return <div id={"certificate"} />
}
export default function Page() {
  return (
    <>
      <title>{"Passport · Gyanith 2027"}</title>
      <Main />
      <Certificate />
      <Runtime
        scripts={[{ src: "/login-0.js", module: false, defer: false }]}
      />
    </>
  )
}

