import Terms from "../Terms"
import "./privacy.css"
function Main() {
  return (
    <main>
      <a href={"/"}>{"← Gyanith 2027"}</a>
      <h1>{"Privacy & terms"}</h1>
      <a href={"/terms"}>{"Registration and cancellation terms →"}</a>
      <h2>{"Privacy policy"}</h2>
      {"\n"}
      <p>
        {
          "Gyanith 2027 is the technical festival of NIT Puducherry. This notice covers the festival website and Passport."
        }
      </p>
      {"\n"}
      <h2>{"Signing in"}</h2>
      <p>
        {
          "When you choose Google sign-in, Google provides an identity token containing your account ID, email and basic profile information. The site uses your verified identity and email to match registrations and establish your session. It does not request access to your Gmail messages, contacts or Drive files. A secure cookie keeps you signed in. Sign out before leaving a shared device."
        }
      </p>
      {"\n"}
      <h2>{"Registration and attendance"}</h2>
      <p>
        {
          "We store your name, verified email, phone, school or college, district, state, date of birth and gender selection in a private participant profile for registration and eligibility checks. A unique Gyanith ID identifies your profile. If you enable group bookings, signed-in participants with that ID can see your name and book a place for you. Disable this option in Edit profile to prevent new group bookings. Your Gyanith ID cannot be used as an entry QR. We store pass and team details, payment references and status, QR identifiers, check-ins and certificate records. Festival staff use this information to manage bookings, resolve issues and verify entry. Keep your QR code private."
        }
      </p>
      {"\n"}
      <h2>{"Services and storage"}</h2>
      <p>
        {
          "Appwrite hosts the website and festival records. Google handles Google sign-in. Razorpay processes online payments under its own privacy policy. The site stores preferences and shortlisted events on your device and caches public festival content for offline viewing. Clearing site data removes local preferences but does not cancel registrations."
        }
      </p>
      {"\n"}
      <Terms />
      {"\n"}
      <h2>{"Questions and deletion requests"}</h2>
      <p>
        {"Contact "}
        <a href={"mailto:gyan@natpy.ac.in"}>{"gyan@natpy.ac.in"}</a>
        {" or "}
        <a href={"mailto:gyanith@nitpy.ac.in"}>{"gyanith@nitpy.ac.in"}</a>
        {
          " from your registration email to ask about access, corrections, retention or deletion. Include the event name. Do not send passwords, payment credentials or QR codes."
        }
      </p>
    </main>
  )
}
export default function Page() {
  return (
    <>
      <title>{"Privacy & terms · Gyanith 2027"}</title>
      <Main />
    </>
  )
}

