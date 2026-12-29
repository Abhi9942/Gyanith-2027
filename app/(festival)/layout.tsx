import { FestivalShell } from "../FestivalPage"

// Keep the canvas and its DOM controllers mounted across festival history entries.
export default function FestivalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <FestivalShell />
    </>
  )
}
