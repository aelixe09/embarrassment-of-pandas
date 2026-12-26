import type { Me } from "@/lib/draft";
import { EASEL } from "@/panda/menu";
import { PARTS } from "@/panda/parts";
import { sit } from "@/panda/poses";

/* Pictures are always taken in daylight. These match the light half of globals.css. */
export const DAY =
  "--fur:#fffdfb;--shade:#e7def6;--blk:#2d2733;--deep:#16111b;--rim:#574c63;--pad:#d3a4fb;--blush:#c878f5;--leaf:#7cc46b;--bam:#3f9d5d;--bam2:#1f7350";

/** A portrait to keep: the panda on its favorite color with its name underneath, as a PNG. */
export async function picture(me: Me): Promise<Blob> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="990" viewBox="-130 -158 260 286" style="${DAY}"><defs>${PARTS}</defs><style>.lids{display:none}</style>${sit(me)}</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1240;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("This browser can’t draw pictures");
  g.fillStyle = EASEL[me.color][0];
  g.fillRect(0, 0, 1080, 1240);
  g.drawImage(img, 90, 46, 900, 990);
  g.fillStyle = "#2d2733";
  g.textAlign = "center";
  g.font = `92px ${getComputedStyle(document.documentElement).getPropertyValue("--fat")}`;
  g.fillText(me.name.trim() || "Nobody", 540, 1150, 980);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture came out empty"))), "image/png");
  });
}

/** "Crème Brûlée" becomes creme-brulee.png. */
export const fileName = (name: string) =>
  `${
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "panda"
  }.png`;
