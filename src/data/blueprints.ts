import type { Blueprint, BlueprintData } from "@/models/Blueprint";
import axios from "axios";

const BLUEPRINT_URL = "https://sfszhmod.pages.dev/data/blueprints.json";

export async function getBlueprints(): Promise<Blueprint[]> {
  const { data } = await axios.get<BlueprintData>(BLUEPRINT_URL, {
    timeout: 15000,
  });
  if (!Array.isArray(data?.blueprints)) {
    throw new TypeError("蓝图数据格式错误：接口没有返回数组");
  }
  return data.blueprints;
}
