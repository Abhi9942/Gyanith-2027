import { watchGlass as observe } from "../public/liquid.js"
import { tahoeButtons } from "../components/ui/apple-tahoe-liquid-glass-button"

type Host = HTMLElement & {stopGlass?: () => void}

export function watchGlass(container: Document | HTMLElement | ShadowRoot): () => void {
  const root = container.getRootNode() as Document | ShadowRoot
  const stop = observe(container, tahoeButtons(root))
  if (!(container instanceof Document)) return stop

  // These two route controllers create open shadow roots after hydration.
  const hosts = new Set<Host>()
  const attach = (event: Event) => {
    const host = event.target as Host
    if (!host.shadowRoot || host.stopGlass) return
    const cleanup = watchGlass(host.shadowRoot)
    hosts.add(host)
    host.stopGlass = () => {
      cleanup()
      hosts.delete(host)
      delete host.stopGlass
    }
  }
  const removed = new MutationObserver(() => {
    for (const host of hosts) if (!host.isConnected) host.stopGlass?.()
  })
  container.addEventListener("gy-glass", attach)
  removed.observe(container.body,{childList:true,subtree:true})
  return () => {
    stop()
    removed.disconnect()
    container.removeEventListener("gy-glass", attach)
    hosts.forEach(host=>host.stopGlass?.())
  }
}
