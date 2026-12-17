import {
  IconBrandReact,
  IconGenderMale,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
  IconFileDescription,
} from "@tabler/icons-react";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "./contact";

export const keyPoints = [
  {
    icon: IconFileDescription,
    iconClass: "text-red-400",
    text: "Resume",
    type: "link",
    href: "/bobby.pdf",
    copyValue: "https://asius.in/bobby.pdf",
  },
  {
    icon: IconBrandReact,
    iconClass: "text-cyan-400",
    text: "Full Stack Developer",
    type: "text",
  },
  {
    icon: IconMapPin,
    iconClass: "text-pink-400",
    text: "New Delhi, India",
    type: "text",
  },
  {
    icon: IconPhone,
    iconClass: "text-green-400",
    text: "+91 93154 05304",
    type: "phone",
    href: "tel:+919315405304",
    copyValue: "+91 93154 05304",
  },
  {
    icon: IconMail,
    iconClass: "text-yellow-400",
    text: CONTACT_EMAIL,
    type: "email",
    href: CONTACT_MAILTO,
    copyValue: CONTACT_EMAIL,
  },
  {
    icon: IconWorld,
    iconClass: "text-purple-400",
    text: "asius.in",
    type: "site",
    href: "https://asius.in",
    copyValue: "https://asius.in",
  },
  {
    icon: IconGenderMale,
    iconClass: "text-blue-400",
    text: "He/him",
    type: "text",
  },
];
