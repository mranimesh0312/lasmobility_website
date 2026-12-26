import Need from "@/components/ui/Need";
import type { PlannedNotes } from "../FeatureFrame";
import type { FeatureContent } from "../types";

/**
 * Dash cam is planned. The product has no camera or video feature today
 * (V2-PLAN.md, section 5), so this page describes the intention in general
 * terms only and marks every undecided detail for the business to confirm.
 */
const content: FeatureContent = {
  slug: "dash-cam-dvr",
  title: "Dash cam is not in the product yet.",
  lead: "It is planned. What we are considering is video from a camera at the windscreen, shown beside the trip it belongs to. If your fleet needs that, tell us.",
  description:
    "Dash cam video is planned for LAS Mobility and is not in the product today. See what is being considered, what is undecided, and how to tell us you want it.",

  demo: {
    title: "Where it would fit",
    hint: "A drawing of the idea. It is not a screen from the product.",
  },

  problem: {
    title: "A trip record says what happened. It does not show it.",
    body: [
      "Today LAS Mobility records each trip as a route on the map with its stops, and raises alerts for overspeed and harsh driving. That answers where and when.",
      "It cannot show the road in front of the vehicle at that moment. Video from a camera at the windscreen would, and that is what is planned.",
      "Until it exists, this page says so plainly. Nothing here describes a working feature.",
    ],
    signs: [
      "A harsh braking alert, and no way to see what the driver braked for",
      "Two different accounts of the same incident",
      "A complaint about driving that the trip record cannot settle",
    ],
  },

  how: {
    title: "What is being considered",
    steps: [
      { title: "A camera at the windscreen", body: "Fitted behind the glass, looking at the road ahead." },
      { title: "Video tied to the trip", body: "Each clip would belong to the trip it was recorded on, at the moment it was recorded." },
      { title: "Shown beside the trip", body: "Open a trip and its video would sit next to the route and the stops." },
    ],
    note: <p>This is the intention, not a specification. What is still undecided is listed below.</p>,
  },

  /* Nothing to list: the frame prints the undecided points in this place. */
  hardware: { title: "Hardware", items: [] },

  related: ["smart-alerts", "driver-safety", "route-analytics"],

  questions: [
    {
      q: "Can I get dash cam video from LAS Mobility today?",
      a: "No. The product has no camera or video feature today. Everything on this page describes what is planned.",
    },
    {
      q: "When will it be ready?",
      a: "There is no date yet. Registering interest tells us how many fleets want it and what they need from it.",
    },
    {
      q: "Which cameras will it support?",
      a: "That is not decided. If your vehicles already carry cameras, tell us the make and model when you get in touch.",
    },
    {
      q: "Will there be a live view?",
      a: "Not decided. Tell us whether you need to watch live or only look back at a clip.",
    },
    {
      q: "What can I use today to look into an incident?",
      a: "Trips and replay shows the route a vehicle took and where it stopped. Alerts record overspeed, harsh braking, harsh acceleration and harsh cornering. Driver safety gives each driver a score from overspeed and harsh acceleration and braking.",
    },
  ],
};

export default content;

/** What the frame needs to present a feature that does not exist yet. */
export const planned: PlannedNotes = {
  status: "LAS Mobility has no camera or video feature today.",
  label: "Planned, not in the product today",
  interest: { label: "Tell us you want this", source: "dash cam interest" },
  open: {
    title: "What is not decided yet",
    intro: "These are open questions, not promises. What your fleet needs from each one is useful to us.",
    items: [
      {
        name: "Camera models",
        detail: "Which cameras would be supported, and whether cameras already fitted could be used.",
        state: <Need fallback="Not decided">camera makes and models to be supported</Need>,
      },
      {
        name: "Channels",
        detail: "The road ahead only, or the cab and other views as well.",
        state: <Need fallback="Not decided">number of camera channels</Need>,
      },
      {
        name: "Storage",
        detail: "Where video would be kept, and for how long.",
        state: <Need fallback="Not decided">where video is stored and how long it is kept</Need>,
      },
      {
        name: "Live view",
        detail: "Whether video could be watched while the vehicle is on the road, or only afterwards.",
        state: <Need fallback="Not decided">whether live view is in scope</Need>,
      },
      {
        name: "Date",
        detail: "When a first version could be tried.",
        state: <Need fallback="No date set">target date for dash cam, or confirmation that there is none</Need>,
      },
    ],
  },
  today: {
    title: "What you can use today",
    intro: "In the product now. They cover part of the need.",
  },
  call: {
    title: "Tell us you want dash cam.",
    text: "Use this form and your request reaches us marked as dash cam interest. We can also show you what the product does today.",
    cardTitle: "Register interest",
    submitLabel: "Send my interest",
  },
};
