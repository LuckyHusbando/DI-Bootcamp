import { Heart, Home, Stethoscope } from "lucide-react";

// The three kinds of community members this app serves.
export const profileRoles = [
  {
    value: "adopter",
    Icon: Heart,
    labelKey: "role.adopter",
    descKey: "role.adopter.desc",
    badge: "bg-primary/10 text-primary",
  },
  {
    value: "rescue_worker",
    Icon: Home,
    labelKey: "role.rescue",
    descKey: "role.rescue.desc",
    badge: "bg-accent/15 text-accent",
  },
  {
    value: "veterinarian",
    Icon: Stethoscope,
    labelKey: "role.vet",
    descKey: "role.vet.desc",
    badge: "bg-chart-4/15 text-chart-4",
  },
];

export const roleMeta = (value) => profileRoles.find((role) => role.value === value) ?? profileRoles[0];