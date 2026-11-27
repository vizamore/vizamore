// Review build stand-in for @vizamore/db and @vizamore/mail on the server
// side of a static export: modules that import them still load, but any real
// database call fails loudly so a page that needs one is noticed at build.
const fail = () => {
  throw new Error("No database in the review build. This page needs a demo branch.");
};
export const prisma = new Proxy({}, { get: () => new Proxy(fail, { get: fail, apply: fail }) }) as never;
export const audit = async () => undefined;
export const getSetting = async () => undefined;
export const setSetting = async () => undefined;
export const nextLeadRef = async () => "VZ-26-00000";
export const ensureEnv = () => undefined;
export const loadThread = async () => [];
export const markThreadRead = async () => undefined;
export const ensureTrackToken = async () => "demo";
export const trackUrl = (t: string) => `/track/${t}`;
export const sendMail = async () => undefined;
