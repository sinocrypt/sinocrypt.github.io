import { load } from "js-yaml";
import catalogRaw from "../data/catalog.yml?raw";
import manifestRaw from "../data/docs-manifest.json";

export type Lang = "en" | "zh-Hans" | "zh-Hant";

export interface Standard {
  id: string;
  prefix: string;
  number: string;
  year: number;
  "title-zh"?: string;
  "title-en"?: string;
  family: string;
  status: "current" | "superseded" | "to-verify";
  "superseded-by"?: string;
  supersedes?: string;
  "published-date"?: string;
  "implemented-date"?: string;
  placeholder?: boolean;
  official?: {
    platform?: string;
    record?: string | null;
    announcement?: string | null;
    "official-english-text"?: string;
  };
}

// On sinocrypt.org we display all GM/T standards plus only the GB/T standards
// that relate to the SM algorithm families (SM2/SM3/SM4/SM9/ZUC).
export const standards = (load(catalogRaw) as { standards: Standard[] }).standards.filter(
  (s) => !s.id.includes("placeholder-") && (s.prefix === "GM/T" || s.family !== "related"),
);

export const manifest = manifestRaw as Record<string, string[]>;

export const filesFor = (id: string): string[] => manifest[id] || [];

export const hasDocs = (s: Standard) => filesFor(s.id).length > 0;

export const familyOrder = ["SM2", "SM3", "SM4", "SM9", "ZUC", "related"];
export const familyLabel: Record<string, Record<Lang, string>> = {
  SM2: { en: "SM2 · elliptic curve public key cryptography", "zh-Hans": "SM2 椭圆曲线公钥密码算法", "zh-Hant": "SM2 橢圓曲線公鑰密碼演算法" },
  SM3: { en: "SM3 · cryptographic hash", "zh-Hans": "SM3 密码杂凑算法", "zh-Hant": "SM3 密碼雜湊演算法" },
  SM4: { en: "SM4 · block cipher", "zh-Hans": "SM4 分组密码算法", "zh-Hant": "SM4 分組密碼演算法" },
  SM9: { en: "SM9 · identity-based cryptography", "zh-Hans": "SM9 标识密码算法", "zh-Hant": "SM9 標識密碼演算法" },
  ZUC: { en: "ZUC · stream cipher", "zh-Hans": "祖冲之序列密码算法", "zh-Hant": "祖沖之序列密碼演算法" },
  related: { en: "Application & management standards", "zh-Hans": "应用与管理类标准", "zh-Hant": "應用與管理類標準" },
};

export const statusLabel: Record<string, Record<Lang, string>> = {
  current: { en: "Current", "zh-Hans": "现行", "zh-Hant": "現行" },
  superseded: { en: "Superseded", "zh-Hans": "已替代", "zh-Hant": "已替代" },
  "to-verify": { en: "To verify", "zh-Hans": "待核实", "zh-Hant": "待核實" },
};

export const officialEn = (s: Standard): string | null => s.official?.["official-english-text"] ?? null;

export const code = (s: Standard) => `${s.prefix} ${s.number}—${s.year}`;

export const byId = Object.fromEntries(standards.map((s) => [s.id, s]));
