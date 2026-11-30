import {
  LayoutDashboard,
  Compass,
  Layers3,
  ShieldCheck,
  Bell,
  UserRound,
  Radio,
  Activity,
  BriefcaseBusiness,
  Trophy,
  GraduationCap,
  FlaskConical,
} from "lucide-react";

export const icons = {
  internship: BriefcaseBusiness,
  hackathon: Trophy,
  scholarship: GraduationCap,
  fellowship: FlaskConical,
  competition: Trophy,
  research: FlaskConical,
};
export const nav = [
  ["overview", "Overview", LayoutDashboard],
  ["opportunities", "Opportunities", Compass],
  ["applications", "Applications", Layers3],
  ["approvals", "Approval queue", ShieldCheck],
  ["inbox", "Inbox", Bell],
  ["profile", "My profile", UserRound],
  ["sources", "Sources", Radio],
  ["activity", "Activity log", Activity],
];
