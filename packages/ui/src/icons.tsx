/**
 * The site's icon set: Phosphor, filled. Pictorial icons (stamp, palm, suitcase,
 * phone, pin…) use the "fill" weight; small glyphs that are only a stroke
 * (arrows, carets, check, plus, minus, close) use "bold" so they sit at the
 * same visual weight as the filled shapes beside them.
 *
 * Names match the lucide names the code used before, so call sites read the
 * same. Server-safe: built on Phosphor's SSR entry (no React context).
 */
import type { ComponentType, SVGProps } from "react";
import * as P from "@phosphor-icons/react/ssr";
import type { IconProps as PIconProps, IconWeight } from "@phosphor-icons/react";

type PhosphorIcon = ComponentType<PIconProps>;
export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  /** Accepted for call-site compatibility; Phosphor weights replace stroke widths. */
  strokeWidth?: number | string;
};
export type Icon = ComponentType<IconProps>;

function make(Base: PhosphorIcon, weight: IconWeight, name: string): Icon {
  function VzIcon({ strokeWidth: _sw, className, ...rest }: IconProps) {
    // Size comes from className (size-5 etc.); "1em" is only the fallback.
    return <Base weight={weight} size="1em" className={className} {...(rest as PIconProps)} />;
  }
  VzIcon.displayName = name;
  return VzIcon;
}
const fill = (B: PhosphorIcon, n: string) => make(B, "fill", n);
const bold = (B: PhosphorIcon, n: string) => make(B, "bold", n);

/**
 * Planes come from Material Symbols Rounded (filled, weight 400; Apache 2.0)
 * instead of Phosphor: Phosphor's filled planes have a heavy, stubby body,
 * these keep a slim fuselage and thin wings while staying solid.
 */
function material(d: string, name: string, rotate?: number): Icon {
  function VzIcon({ strokeWidth: _sw, className, ...rest }: IconProps) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 -960 960 960" fill="currentColor" className={className} {...rest}>
        <path d={d} transform={rotate ? `rotate(${rotate} 480 -480)` : undefined} />
      </svg>
    );
  }
  VzIcon.displayName = name;
  return VzIcon;
}

// Pictorial, filled
export const AlertCircle = fill(P.WarningCircle, "AlertCircle");
export const BedDouble = fill(P.Bed, "BedDouble");
export const Briefcase = fill(P.Briefcase, "Briefcase");
export const Building2 = fill(P.Buildings, "Building2");
export const CalendarDays = fill(P.CalendarDots, "CalendarDays");
export const CheckCircle2 = fill(P.CheckCircle, "CheckCircle2");
export const Clock = fill(P.Clock, "Clock");
export const Compass = fill(P.Compass, "Compass");
export const FileUp = fill(P.FileArrowUp, "FileUp");
export const Heart = fill(P.Heart, "Heart");
export const Home = fill(P.House, "Home");
export const Info = fill(P.Info, "Info");
export const LogOut = fill(P.SignOut, "LogOut");
export const Luggage = fill(P.SuitcaseRolling, "Luggage");
export const Mail = fill(P.Envelope, "Mail");
export const MapPin = fill(P.MapPin, "MapPin");
export const MessageCircle = fill(P.WhatsappLogo, "MessageCircle");
export const Moon = fill(P.Moon, "Moon");
export const Sun = fill(P.Sun, "Sun");
export const Phone = fill(P.Phone, "Phone");
export const Plane = material(
  "M400-408 147-307q-24 10-45.5-4.5T80-352v-22q0-12 5.5-23t15.5-18l299-209v-176q0-33 23.5-56.5T480-880q33 0 56.5 23.5T560-800v176l299 209q10 7 15.5 18t5.5 23v22q0 26-21.5 40.5T813-307L560-408v144l103 72q8 6 12.5 14.5T680-159v24q0 20-16.5 32.5T627-96l-147-44-147 44q-20 6-36.5-6.5T280-135v-24q0-10 4.5-18.5T297-192l103-72v-144Z",
  "Plane",
  45,
);
export const PlaneLanding = material(
  "M160-120q-17 0-28.5-11.5T120-160q0-17 11.5-28.5T160-200h640q17 0 28.5 11.5T840-160q0 17-11.5 28.5T800-120H160Zm582-202L178-482q-26-8-42-29t-16-48v-177q0-20 16-32t36-7l23 6q10 3 17.5 9.5T223-743l41 119 138 39-28-271q-3-26 17.5-42.5T437-907l21 6q11 3 19.5 11.5T490-870l120 345 172 49q25 8 41.5 29t16.5 48q0 35-28.5 61.5T742-322Z",
  "PlaneLanding",
);
export const PlaneTakeoff = material(
  "M808-487 248-336q-26 7-50.5-3T159-372L68-524q-11-17-3.5-36T92-584l23-6q10-2 19.5-.5T152-582l96 80 140-37-163-218q-16-21-8-45.5t34-31.5l21-5q11-3 23.5-1t21.5 10l279 235 170-46q32-9 60.5 7.5T864-585q9 32-7.5 60.5T808-487ZM160-120q-17 0-28.5-11.5T120-160q0-17 11.5-28.5T160-200h640q17 0 28.5 11.5T840-160q0 17-11.5 28.5T800-120H160Z",
  "PlaneTakeoff",
);
export const Search = fill(P.MagnifyingGlass, "Search");
export const ShieldCheck = fill(P.ShieldCheck, "ShieldCheck");
export const Stamp = fill(P.Stamp, "Stamp");
export const TreePalm = fill(P.TreePalm, "TreePalm");
export const TriangleAlert = fill(P.Warning, "TriangleAlert");
export const UserRound = fill(P.User, "UserRound");
export const Globe = fill(P.GlobeHemisphereEast, "Globe");

// Stroke glyphs, bold
export const ArrowDown = bold(P.ArrowDown, "ArrowDown");
export const ArrowRight = bold(P.ArrowRight, "ArrowRight");
export const ArrowUp = bold(P.ArrowUp, "ArrowUp");
export const ArrowUpRight = bold(P.ArrowUpRight, "ArrowUpRight");
export const Check = bold(P.Check, "Check");
export const ChevronDown = bold(P.CaretDown, "ChevronDown");
export const ChevronLeft = bold(P.CaretLeft, "ChevronLeft");
export const ChevronRight = bold(P.CaretRight, "ChevronRight");
export const Menu = bold(P.List, "Menu");
export const Minus = bold(P.Minus, "Minus");
export const Plus = bold(P.Plus, "Plus");
export const X = bold(P.X, "X");

// Brand marks (filled) for social links
export const InstagramLogo = fill(P.InstagramLogo, "InstagramLogo");
export const FacebookLogo = fill(P.FacebookLogo, "FacebookLogo");
export const LinkedinLogo = fill(P.LinkedinLogo, "LinkedinLogo");
export const TiktokLogo = fill(P.TiktokLogo, "TiktokLogo");
export const XLogo = fill(P.XLogo, "XLogo");
export const WhatsappLogo = fill(P.WhatsappLogo, "WhatsappLogo");
export const Route = fill(P.Path, "Route");
export const Chat = fill(P.ChatCircleDots, "Chat");
export const AtSign = fill(P.At, "AtSign");
export const Ticket = fill(P.Ticket, "Ticket");
