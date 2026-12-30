import { CONTACT_EMAIL } from "./contact";

const RESUME_DOC_ID = "1LBudtoGT0Xdp4lTMxWFoCfrDMrK2MjkJr0IkDbysgDQ";

export const profile = {
  name: "Bobby",
  role: "Full-Stack AI Engineer",
  location: "New Delhi, India",
  availability: "Open to work",
  email: CONTACT_EMAIL,
  resume: "/resume",
  resumePdf: "/bobby.pdf",
  resumePreviewUrl: `https://docs.google.com/document/d/${RESUME_DOC_ID}/preview`,
  resumeExportUrl: `https://docs.google.com/document/d/${RESUME_DOC_ID}/export?format=pdf`,
  resumeDocUrl: `https://docs.google.com/document/d/${RESUME_DOC_ID}/edit?usp=drivesdk`,
} as const;
