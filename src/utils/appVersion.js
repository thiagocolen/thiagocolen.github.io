// The app version shown on the site, read from package.json at build time so
// it only ever changes in one place (npm version / /publish-articles).
import pkg from "../../package.json";

export const APP_VERSION = pkg.version;
