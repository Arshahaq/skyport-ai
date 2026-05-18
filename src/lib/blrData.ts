// Realistic seed data for Kempegowda International Airport (BLR / VOBL), Bengaluru.
// Used across all portals for a consistent operational picture.

export const AIRPORT = {
  code: "BLR",
  icao: "VOBL",
  name: "Kempegowda International Airport",
  city: "Bengaluru",
  lat: 13.1986,
  lon: 77.7066,
  elevation: 3000, // ft
  terminals: ["T1", "T2"],
};

export const RUNWAYS = [
  { id: "09L/27R", length: 4000, surface: "Asphalt", status: "ACTIVE", mode: "Departures" },
  { id: "09R/27L", length: 4000, surface: "Asphalt", status: "ACTIVE", mode: "Arrivals" },
] as const;

export type FlightStatus =
  | "ON TIME"
  | "BOARDING"
  | "DELAYED"
  | "DEPARTED"
  | "LANDED"
  | "FINAL APPROACH"
  | "TAXIING"
  | "CANCELLED";

export interface Flight {
  id: string;
  callsign: string;
  flightNo: string;
  airline: string;
  airlineIATA: string;
  origin: string;
  destination: string;
  scheduled: string; // HH:MM
  estimated: string; // HH:MM
  gate: string;
  terminal: "T1" | "T2";
  status: FlightStatus;
  direction: "departure" | "arrival";
  aircraft: string;
  stand?: string;
}

const A = (h: number, m: number) => `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;

export const FLIGHTS: Flight[] = [
  // Departures
  { id: "6E2134", callsign: "IGO2134", flightNo: "6E 2134", airline: "IndiGo", airlineIATA: "6E", origin: "BLR", destination: "DEL", scheduled: A(6, 10), estimated: A(6, 10), gate: "12", terminal: "T1", status: "BOARDING", direction: "departure", aircraft: "A320neo", stand: "S12" },
  { id: "AI803", callsign: "AIC803", flightNo: "AI 803", airline: "Air India", airlineIATA: "AI", origin: "BLR", destination: "BOM", scheduled: A(6, 25), estimated: A(6, 35), gate: "08", terminal: "T2", status: "DELAYED", direction: "departure", aircraft: "A321", stand: "S08" },
  { id: "UK861", callsign: "VTI861", flightNo: "UK 861", airline: "Vistara", airlineIATA: "UK", origin: "BLR", destination: "CCU", scheduled: A(6, 40), estimated: A(6, 40), gate: "15", terminal: "T2", status: "ON TIME", direction: "departure", aircraft: "A320neo", stand: "S15" },
  { id: "EK565", callsign: "UAE565", flightNo: "EK 565", airline: "Emirates", airlineIATA: "EK", origin: "BLR", destination: "DXB", scheduled: A(7, 0), estimated: A(7, 0), gate: "22", terminal: "T2", status: "BOARDING", direction: "departure", aircraft: "B777-300ER", stand: "S22" },
  { id: "LH755", callsign: "DLH755", flightNo: "LH 755", airline: "Lufthansa", airlineIATA: "LH", origin: "BLR", destination: "FRA", scheduled: A(7, 30), estimated: A(7, 30), gate: "23", terminal: "T2", status: "ON TIME", direction: "departure", aircraft: "A350-900", stand: "S23" },
  { id: "6E5421", callsign: "IGO5421", flightNo: "6E 5421", airline: "IndiGo", airlineIATA: "6E", origin: "BLR", destination: "HYD", scheduled: A(7, 45), estimated: A(7, 45), gate: "10", terminal: "T1", status: "ON TIME", direction: "departure", aircraft: "A320", stand: "S10" },
  { id: "QP1437", callsign: "AKJ1437", flightNo: "QP 1437", airline: "Akasa Air", airlineIATA: "QP", origin: "BLR", destination: "PNQ", scheduled: A(8, 15), estimated: A(8, 30), gate: "11", terminal: "T1", status: "DELAYED", direction: "departure", aircraft: "B737 MAX", stand: "S11" },
  { id: "SG215", callsign: "SEJ215", flightNo: "SG 215", airline: "SpiceJet", airlineIATA: "SG", origin: "BLR", destination: "GOI", scheduled: A(8, 50), estimated: A(8, 50), gate: "13", terminal: "T1", status: "ON TIME", direction: "departure", aircraft: "B737-800", stand: "S13" },
  { id: "SQ503", callsign: "SIA503", flightNo: "SQ 503", airline: "Singapore Airlines", airlineIATA: "SQ", origin: "BLR", destination: "SIN", scheduled: A(9, 5), estimated: A(9, 5), gate: "25", terminal: "T2", status: "ON TIME", direction: "departure", aircraft: "B787-10", stand: "S25" },
  { id: "AI133", callsign: "AIC133", flightNo: "AI 133", airline: "Air India", airlineIATA: "AI", origin: "BLR", destination: "LHR", scheduled: A(9, 30), estimated: A(9, 30), gate: "24", terminal: "T2", status: "ON TIME", direction: "departure", aircraft: "B787-8", stand: "S24" },
  // Arrivals
  { id: "6E732", callsign: "IGO732", flightNo: "6E 732", airline: "IndiGo", airlineIATA: "6E", origin: "DEL", destination: "BLR", scheduled: A(6, 5), estimated: A(6, 12), gate: "07", terminal: "T1", status: "FINAL APPROACH", direction: "arrival", aircraft: "A320neo" },
  { id: "AI505", callsign: "AIC505", flightNo: "AI 505", airline: "Air India", airlineIATA: "AI", origin: "BOM", destination: "BLR", scheduled: A(6, 20), estimated: A(6, 25), gate: "09", terminal: "T2", status: "LANDED", direction: "arrival", aircraft: "A321" },
  { id: "QR572", callsign: "QTR572", flightNo: "QR 572", airline: "Qatar Airways", airlineIATA: "QR", origin: "DOH", destination: "BLR", scheduled: A(6, 45), estimated: A(6, 50), gate: "21", terminal: "T2", status: "FINAL APPROACH", direction: "arrival", aircraft: "B777-300ER" },
  { id: "EY278", callsign: "ETD278", flightNo: "EY 278", airline: "Etihad", airlineIATA: "EY", origin: "AUH", destination: "BLR", scheduled: A(7, 10), estimated: A(7, 30), gate: "20", terminal: "T2", status: "DELAYED", direction: "arrival", aircraft: "A320" },
  { id: "UK854", callsign: "VTI854", flightNo: "UK 854", airline: "Vistara", airlineIATA: "UK", origin: "CCU", destination: "BLR", scheduled: A(7, 25), estimated: A(7, 25), gate: "14", terminal: "T2", status: "ON TIME", direction: "arrival", aircraft: "A320neo" },
  { id: "6E912", callsign: "IGO912", flightNo: "6E 912", airline: "IndiGo", airlineIATA: "6E", origin: "MAA", destination: "BLR", scheduled: A(7, 50), estimated: A(7, 50), gate: "06", terminal: "T1", status: "ON TIME", direction: "arrival", aircraft: "A320" },
  { id: "BA199", callsign: "BAW199", flightNo: "BA 199", airline: "British Airways", airlineIATA: "BA", origin: "LHR", destination: "BLR", scheduled: A(8, 5), estimated: A(8, 5), gate: "26", terminal: "T2", status: "FINAL APPROACH", direction: "arrival", aircraft: "B787-9" },
];

export const GATES = Array.from({ length: 28 }, (_, i) => {
  const num = (i + 1).toString().padStart(2, "0");
  const terminal = i < 16 ? "T1" : "T2";
  const flight = FLIGHTS.find((f) => f.gate === num && f.terminal === terminal);
  const states = ["OCCUPIED", "TURNAROUND", "AVAILABLE", "CLEANING"] as const;
  const status = flight ? "OCCUPIED" : states[i % 4];
  return { id: `${terminal}-G${num}`, num, terminal, status, flight: flight?.flightNo ?? null, eta: flight?.estimated ?? null };
});

export const NOTAMS = [
  { id: "A0231/25", subject: "RWY 09L/27R", body: "Edge lights U/S between TWY A3 and A5. Use TWY A6 for backtrack.", severity: "MEDIUM", from: "18 MAY 02:00", to: "18 MAY 18:00" },
  { id: "A0245/25", subject: "BIRD ACTIVITY", body: "Increased avian activity reported vicinity threshold 09L. BHCT active.", severity: "HIGH", from: "18 MAY 05:00", to: "18 MAY 11:00" },
  { id: "A0247/25", subject: "ILS 27L", body: "ILS CAT-I serviceable. CAT-II/III U/S due maintenance.", severity: "LOW", from: "18 MAY 00:00", to: "19 MAY 06:00" },
  { id: "A0250/25", subject: "APRON N3", body: "Stand N3-12 closed for FOD inspection. Adjacent stands operational.", severity: "LOW", from: "18 MAY 04:30", to: "18 MAY 09:30" },
];

export const INCIDENTS = [
  { id: "INC-2034", time: "06:42", severity: "LOW", title: "Belt 4 jam", area: "T2 Baggage", status: "RESOLVED" },
  { id: "INC-2035", time: "06:58", severity: "MEDIUM", title: "Bird strike risk - RWY 09L", area: "Airside", status: "MONITORING" },
  { id: "INC-2036", time: "07:14", severity: "LOW", title: "FOD on TWY A4", area: "Airside", status: "RESPONDING" },
  { id: "INC-2037", time: "07:31", severity: "HIGH", title: "Medical assist - Gate 12", area: "T1", status: "ON SCENE" },
];

export const SERVICE_VEHICLES = [
  { id: "FUEL-07", type: "Fuel", x: 38, y: 52 },
  { id: "BUS-21", type: "Crew Bus", x: 52, y: 60 },
  { id: "PUSH-04", type: "Pushback", x: 46, y: 58 },
  { id: "CAT-12", type: "Catering", x: 60, y: 55 },
  { id: "BAG-09", type: "Baggage Tug", x: 44, y: 64 },
];

export const KPIS = {
  onTimePerformance: 87.4,
  activeFlights: 42,
  avgTaxiTime: 11.2,
  paxThroughput: 14820,
  runwayUtilization: 73,
  baggageOnTime: 96.1,
};

export const HOURLY_MOVEMENTS = [
  { hour: "00", arr: 6, dep: 4 }, { hour: "01", arr: 4, dep: 2 }, { hour: "02", arr: 3, dep: 2 },
  { hour: "03", arr: 5, dep: 3 }, { hour: "04", arr: 7, dep: 4 }, { hour: "05", arr: 10, dep: 8 },
  { hour: "06", arr: 14, dep: 16 }, { hour: "07", arr: 18, dep: 20 }, { hour: "08", arr: 22, dep: 24 },
  { hour: "09", arr: 20, dep: 22 }, { hour: "10", arr: 17, dep: 19 }, { hour: "11", arr: 15, dep: 16 },
];

export const DELAY_CAUSES = [
  { cause: "Weather", value: 28 },
  { cause: "ATC Flow", value: 22 },
  { cause: "Late Inbound", value: 19 },
  { cause: "Tech", value: 12 },
  { cause: "Crew", value: 8 },
  { cause: "Other", value: 11 },
];

export const AIRLINE_OTP = [
  { airline: "IndiGo", otp: 91 }, { airline: "Air India", otp: 84 },
  { airline: "Vistara", otp: 89 }, { airline: "Emirates", otp: 95 },
  { airline: "Lufthansa", otp: 92 }, { airline: "SpiceJet", otp: 78 },
  { airline: "Akasa", otp: 86 }, { airline: "SQ", otp: 96 },
];

export const PASSENGER_FLOW = Array.from({ length: 12 }, (_, i) => ({
  hour: `${i.toString().padStart(2, "0")}:00`,
  security: 400 + Math.round(Math.sin(i / 2) * 200 + i * 60),
  immigration: 250 + Math.round(Math.cos(i / 3) * 150 + i * 40),
}));

// Realistic gate-to-runway taxi path for digital twin (SVG coords, viewBox 0 0 100 60)
export const TAXI_PATHS = {
  T1toRWY09L: "M 30,28 L 30,18 L 88,18 L 88,14",
  T2toRWY09R: "M 60,40 L 60,46 L 88,46 L 88,42",
};

// Demo "next flight" assigned to the logged-in passenger
export const DEMO_PASSENGER_FLIGHT: Flight = FLIGHTS[3]; // EK 565 BLR-DXB
