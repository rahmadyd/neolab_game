import { test, expect } from "@playwright/test";
test("table 12 and ten replays", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await p.goto("/");
  await p.getByText("Perkalian", { exact: true }).click();
  await p.getByText("Kosongkan").click();
  await p.getByRole("button", { name: "12", exact: true }).click();
  await p.getByText("Mulai Latihan").click();
  for (let cycle = 0; cycle <= 10; cycle++) {
    await expect(p.getByText("Soal 1 / 10", { exact: true })).toBeVisible();
    for (let i = 1; i <= 10; i++) {
      await expect(
        p.getByRole("heading", { name: "12 × " + i, exact: true }),
      ).toBeVisible();
      await p.getByLabel("Jawaban", { exact: true }).fill(String(i * 12));
      await p.getByRole("button", { name: "Jawab", exact: true }).click();
    }
    await expect(p.getByText("100%", { exact: true })).toBeVisible();
    if (cycle < 10) await p.getByText("Main Lagi").click();
  }
  await p.reload();
  await expect(p.getByText("Belum ada hasil latihan.")).toBeVisible();
  expect(errors).toEqual([]);
});
for (const path of ["/kraepelin", "/logika/pola-angka"])
  test(path + " mobile replay", async ({ page: p }) => {
    await p.setViewportSize({ width: 360, height: 740 });
    await p.goto(path);
    await p.getByText("Mulai Latihan").click();
    await p.getByText("Selesai").click();
    await p.getByText("Main Lagi").click();
    await expect(p.getByText("Jeda")).toBeVisible();
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await p.goBack();
    await p.goForward();
    await expect(
      p
        .getByText("Pilih latihan dulu, yuk!")
        .or(p.getByText("Lanjutkan"))
        .or(p.getByText("Jeda")),
    ).toBeVisible();
  });
test("bad storage and invalid routes", async ({ page: p }) => {
  await p.addInitScript(() => localStorage.setItem("neolab-settings-v3", "{"));
  await p.goto("/logika/invalid/1");
  await expect(p.getByText("Perkalian", { exact: true })).toBeVisible();
  await p.goto("/main/invalid");
  await expect(p.getByText("Pilih latihan dulu, yuk!")).toBeVisible();
});
test("expiration and exit", async ({ page: p }) => {
  await p.goto("/latihan/perkalian");
  await p.getByText("Pengaturan lanjutan").click();
  await p.getByRole("combobox", { name: "Waktu" }).selectOption("-1");
  await p.getByLabel("Detik (1–3600)").fill("1");
  await p.getByText("Mulai Latihan").click();
  await expect(p.getByRole("timer")).toHaveCount(1);
  await expect(p.getByText("Waktu habis")).toBeVisible();
  await p.getByRole("link", {name:"Kembali ke Beranda"}).click();
  await p.waitForTimeout(1300);
  await expect(p).toHaveURL("/");
});
test("settings and wrong-answer retry", async ({ page: p }) => {
  await p.goto("/pengaturan");
  await p.getByLabel("Tema gelap").check();
  await p.reload();
  await expect(p.locator("html")).toHaveAttribute("data-theme", "dark");
  await p.goto("/latihan/perkalian");
  await p.getByText("Mulai Latihan").click();
  await p.getByLabel("Jawaban", { exact: true }).fill("99");
  await p.getByRole("button", { name: "Jawab", exact: true }).click();
  await p.getByText("Selesai").click();
  await p.getByText("Latih Jawaban Salah").click();
  await expect(p.getByText("2 × 1", { exact: true })).toBeVisible();
  await expect(p.getByText("Soal 1 / 1")).toBeVisible();
});
