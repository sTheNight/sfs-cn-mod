import axios from "axios";

export interface SponsorWallItem {
  name: string;
  anonymous?: boolean;
}

export interface SponsorQrCode {
  label: string;
  img: string;
}

export interface SponsorData {
  enabled?: boolean;
  headline?: string;
  intro?: string;
  qrcodes?: SponsorQrCode[];
  wall?: SponsorWallItem[];
  wallEmptyText?: string;
  note?: string;
}

const SPONSOR_URL = "https://sfszhmod.pages.dev/data/sponsor.json";

export async function getSponsorData(): Promise<SponsorData> {
  const { data } = await axios.get<SponsorData>(SPONSOR_URL, { timeout: 10000 });
  return data;
}
