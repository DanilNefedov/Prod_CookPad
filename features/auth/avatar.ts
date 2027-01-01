import "server-only";
import { getCloudinary } from "@/shared/server/cloudinary";

const SIZE = 256;

/** Saves the picture as a small square and returns its address. */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
    const content = Buffer.from(await file.arrayBuffer()).toString("base64");
    const { secure_url } = await getCloudinary().uploader.upload(
        `data:${file.type};base64,${content}`,
        {
            public_id: getPublicId(userId),
            format: "webp",
            transformation: { width: SIZE, height: SIZE, crop: "fill" },
            timeout: 30_000,
        },
    );
    return secure_url;
}

export async function deleteAvatar(userId: string) {
    await getCloudinary().uploader.destroy(getPublicId(userId));
}

const getPublicId = (userId: string) => `avatars/${userId}`;
