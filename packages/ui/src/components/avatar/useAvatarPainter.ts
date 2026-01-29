import type { AvatarConfig } from "../../types/avatar";
import {
  AVATAR_COLORS,
  HAIR_STYLES,
  EYES,
  MOUTH,
  CLOTHES,
  EARS_PATH,
  FACE_MAIN_PATH,
} from "./avatar-assets";

export const defaultAvatarConfig: AvatarConfig = {
  size: 256,
  bgParams: AVATAR_COLORS.background[0],
  skinParams: AVATAR_COLORS.skin[0],
  hairParams: AVATAR_COLORS.hair[0],
  clothesParams: AVATAR_COLORS.clothes[0],
  hairId: HAIR_STYLES[0].id,
  eyesId: EYES[0].id,
  mouthId: MOUTH[0].id,
  clothesId: CLOTHES[0].id,
};

function randomItem<T>(arr: T[] | readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getRandomAvatarConfig(size = 256): AvatarConfig {
  return {
    size,
    bgParams: randomItem(AVATAR_COLORS.background),
    skinParams: randomItem(AVATAR_COLORS.skin),
    hairParams: randomItem(AVATAR_COLORS.hair),
    clothesParams: randomItem(AVATAR_COLORS.clothes),
    hairId: randomItem(HAIR_STYLES).id,
    eyesId: randomItem(EYES).id,
    mouthId: randomItem(MOUTH).id,
    clothesId: randomItem(CLOTHES).id,
  };
}

export function generateAvatarSvg(config: AvatarConfig): string {
  const currentHair = HAIR_STYLES.find((h) => h.id === config.hairId);
  const currentEyes = EYES.find((e) => e.id === config.eyesId);
  const currentMouth = MOUTH.find((m) => m.id === config.mouthId);
  const currentClothes = CLOTHES.find((c) => c.id === config.clothesId);
  const outlineColor = AVATAR_COLORS.outline;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="${
      config.size
    }" height="${config.size}">
      <rect width="100%" height="100%" fill="${config.bgParams}"/>
      
      ${
        currentHair && currentHair.backPath
          ? `<path d="${currentHair.backPath}" fill="${config.hairParams}" stroke="${outlineColor}" stroke-width="5" stroke-linejoin="round"/>`
          : ""
      }
      <path d="${EARS_PATH}" fill="${
    config.skinParams
  }" stroke="${outlineColor}" stroke-width="4"/>
      <path d="${FACE_MAIN_PATH}" fill="${
    config.skinParams
  }" stroke="${outlineColor}" stroke-width="5"/>
      
      ${
        currentClothes
          ? `<path d="${currentClothes.path}" fill="${config.clothesParams}" stroke="${outlineColor}" stroke-width="5"/>`
          : ""
      }
      
      ${
        currentMouth
          ? `<path d="${currentMouth.path}" fill="none" stroke="${outlineColor}" stroke-width="6" stroke-linecap="round"/>`
          : ""
      }
      ${
        currentEyes
          ? `<path d="${currentEyes.path}" fill="none" stroke="${outlineColor}" stroke-width="6" stroke-linecap="round"/>`
          : ""
      }
      
      ${
        currentHair
          ? `<path d="${currentHair.path}" fill="${config.hairParams}" stroke="${outlineColor}" stroke-width="5" stroke-linejoin="round"/>`
          : ""
      }
    </svg>
  `;
}

export function exportAvatarToPng(
  svgString: string,
  size: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Use blob to avoid encoding issues
    const svgBlob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Cannot get canvas context"));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
