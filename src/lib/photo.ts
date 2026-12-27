import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type PickResult = { ok: true; uri: string } | { ok: false; reason: 'cancelled' | 'denied' | 'failed' };

/**
 * Let the user pick a profile photo and shrink it to a small square JPEG.
 * The result is a data URI, so it survives reloads on every platform (web blob: URLs don't).
 */
export async function pickProfilePhoto(): Promise<PickResult> {
  try {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return { ok: false, reason: 'denied' };

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });
    if (picked.canceled || !picked.assets?.[0]) return { ok: false, reason: 'cancelled' };

    const asset = picked.assets[0];
    const side = Math.min(asset.width || 512, asset.height || 512);
    const ctx = ImageManipulator.manipulate(asset.uri);
    // Centre-crop to a square (the web picker has no crop UI), then shrink.
    if (asset.width && asset.height && asset.width !== asset.height) {
      ctx.crop({ originX: (asset.width - side) / 2, originY: (asset.height - side) / 2, width: side, height: side });
    }
    ctx.resize({ width: 320, height: 320 });
    const image = await ctx.renderAsync();
    const saved = await image.saveAsync({ base64: true, compress: 0.75, format: SaveFormat.JPEG });
    if (!saved.base64) return { ok: false, reason: 'failed' };
    return { ok: true, uri: `data:image/jpeg;base64,${saved.base64}` };
  } catch {
    return { ok: false, reason: 'failed' };
  }
}
