import "./src/styles/global.css"
import "./src/styles/fix.css"
import { withPrefix } from "gatsby";

// Makes <Callout> and the pathPrefix-aware <img> available in MDX post bodies.
// Must stay in sync with the same export in gatsby-ssr.js.
export { wrapRootElement } from "./src/wrapRootElement";

const homePath = () => withPrefix("/").replace(/\/$/, "");
const isHome = (location) => location?.pathname.replace(/\/$/, "") === homePath();
const scrollKey = () => `homeScrollPosition:${homePath()}`;
let homeScrollTop;

const saveHomeScroll = () => {
  homeScrollTop = Math.max(0, window.scrollY);
  try {
    window.sessionStorage.setItem(scrollKey(), String(homeScrollTop));
  } catch {
    // Keep the position in memory if session storage is unavailable.
  }
};

export const onClientEntry = () => {
  window.addEventListener("pagehide", () => {
    if (isHome(window.location)) saveHomeScroll();
  });
};

export const onPreRouteUpdate = ({ location, prevLocation }) => {
  if (isHome(prevLocation) && !isHome(location)) saveHomeScroll();
};

export const onRouteUpdate = ({ location, prevLocation }) => {
  if (isHome(location)) {
    if (isHome(prevLocation)) return;

    let top = homeScrollTop;
    if (top === undefined) {
      try {
        top = Number(window.sessionStorage.getItem(scrollKey()));
      } catch {
        // Start at the top if there is no saved position.
      }
    }
    window.scrollTo({
      top: Number.isFinite(top) && top >= 0 ? top : 0,
      left: 0,
      behavior: "instant",
    });
    return;
  }

  window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
};

// Prevent Gatsby's own scroll handling so it doesn't fight the smooth animation
export const shouldUpdateScroll = () => false;