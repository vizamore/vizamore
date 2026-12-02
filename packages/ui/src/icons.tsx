/**
 * The site's icon set: Phosphor, filled. Pictorial icons (stamp, palm, plane,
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
export const Plane = fill(P.AirplaneTilt, "Plane");
export const PlaneLanding = fill(P.AirplaneLanding, "PlaneLanding");
export const PlaneTakeoff = fill(P.AirplaneTakeoff, "PlaneTakeoff");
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
