/**
 * What the platform reads through each make of tracker.
 *
 * Read on 26 December 2026 in the product's parser (Lasmobility_Parser):
 *   Teltonika   parsers/teltonika: Codec 8 and Codec 8 Extended, with the
 *               element tables for fuel level, Dallas temperature, iButton
 *               and RFID, OBD and CAN. Immobilize: a Codec 12 command that
 *               sets a digital output (tcp/command_profiles.py).
 *   Concox      parsers/concox: the GT06 protocol. Position, speed, ignition
 *               and the tracker's own alarms. No fuel probe, no temperature
 *               probe, no driver key, no OBD or CAN. Immobilize: the relay
 *               command (tcp/command_profiles.py).
 *   Galileosky  parsers/galileosky: position, speed, ignition, RS485 level
 *               probes, the Dallas thermometer bus, iButton ids and the
 *               fixed CAN tags. No RFID.
 *
 * Open point (in the builder's report): the parser builds the immobilize
 * command for Teltonika and Concox only, so the table says "No" for
 * Galileosky. A marker on the page asks the business to confirm.
 */

export interface ReadRow {
  key: string;
  name: string;
}

/** What can be read, in the order the table lists it. */
export const READ_ROWS: ReadRow[] = [
  { key: "position", name: "Position, speed and ignition" },
  { key: "fuel", name: "Fuel level probe" },
  { key: "temperature", name: "Temperature probes" },
  { key: "keys", name: "Driver keys" },
  { key: "engine", name: "Engine data" },
  { key: "immobilize", name: "Remote immobilize" },
];

export interface Reading {
  ok: boolean;
  /** What exactly, where "Yes" alone would say too little. */
  note?: string;
}

export interface TrackerMake {
  id: string;
  name: string;
  protocol: string;
  /** One entry for every key in READ_ROWS. */
  reads: Record<string, Reading>;
}

const yes = (note?: string): Reading => ({ ok: true, note });
const no: Reading = { ok: false };

export const TRACKER_MAKES: TrackerMake[] = [
  {
    id: "teltonika",
    name: "Teltonika",
    protocol: "Codec 8 and 8E",
    reads: {
      position: yes(),
      fuel: yes(),
      temperature: yes("Up to four Dallas probes"),
      keys: yes("iButton and RFID"),
      engine: yes("OBD and CAN"),
      immobilize: yes("Through a digital output"),
    },
  },
  {
    id: "concox",
    name: "Concox",
    protocol: "GT06",
    reads: {
      position: yes(),
      fuel: no,
      temperature: no,
      keys: no,
      engine: no,
      immobilize: yes("Through the tracker's relay"),
    },
  },
  {
    id: "galileosky",
    name: "Galileosky",
    protocol: "Galileosky's own",
    reads: {
      position: yes(),
      fuel: yes(),
      temperature: yes("Up to four Dallas probes"),
      keys: yes("iButton"),
      engine: yes("CAN"),
      immobilize: no,
    },
  },
];
