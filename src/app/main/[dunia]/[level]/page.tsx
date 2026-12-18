import { redirect } from "next/navigation";
import { isClassicWorldId, LOGIKA_GAMES } from "@/worlds/catalog";
export default async function Legacy({
  params,
}: {
  params: Promise<Record<string, string>>;
}) {
  const id = (await params).dunia;
  redirect(
    isClassicWorldId(id)
      ? "/latihan/" + id
      : id === "kraepelin" || id === "logika"
        ? "/" + id
        : LOGIKA_GAMES.some((g) => g.id === id)
          ? "/logika/" + id
          : "/",
  );
}
