"use client"
import { useEffect } from "react"
import type { Root } from "react-dom/client"
import type { Roster } from "./TeamDirectory"

// The festival router owns the host and refreshes its data without a page reload.
export default function TeamBridge() {
  useEffect(() => {
    if (customElements.get("gy-roster")) return
    customElements.define("gy-roster", class extends HTMLElement {
      declare roster?: Roster
      private root?: Root
      private update = async () => {
        if (!this.roster) return
        try {
          const { renderDirectory } = await import("./TeamDirectory")
          if (this.isConnected) this.root = renderDirectory(this, this.roster, this.root)
        } catch {
          this.textContent = "Could not load the team. Please refresh."
        }
      }
      connectedCallback() {
        this.addEventListener("roster-update", this.update)
        this.update()
      }
      disconnectedCallback() {
        this.removeEventListener("roster-update", this.update)
        this.root?.unmount()
        this.root = undefined
      }
    })
  }, [])
  return null
}
