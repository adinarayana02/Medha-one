const SUPABASE_VIDEOS_BASE = `${
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://orjajmwdyzmqatphowxg.supabase.co"
}/storage/v1/object/public/videos`;

export function getVideoSources(filename: string) {
  const cleanName = filename.replace(/^\/+/, "");
  return {
    cdn: `${SUPABASE_VIDEOS_BASE}/${cleanName}`,
    local: `/${cleanName}`,
  };
}
