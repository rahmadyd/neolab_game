import { test, expect } from "@playwright/test";
test("table 12 and ten replays", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await p.goto("/");
  await p.getByText("Perkalian", { exact: true }).click();
  await p.getByText("Mode Santai").click();
  await p.getByText("Pengaturan lanjutan").click();
  await p.getByText("Kosongkan").click();
  await p.getByRole("button", { name: "12", exact: true }).click();
  await p.getByRole("button", { name: "Mulai Latihan", exact: true }).click();
  for (let cycle = 0; cycle <= 10; cycle++) {
    await expect(p.getByText("Soal 1 / 10", { exact: true })).toBeVisible();
    for (let i = 1; i <= 10; i++) {
      await expect(
        p.getByRole("heading", { name: "12 × " + i, exact: true }),
      ).toBeVisible();
      await p.keyboard.type(String(i * 12));
      await p
        .getByRole("button", { name: "Kirim jawaban", exact: true })
        .click();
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
    if (path === "/kraepelin") await p.getByText("Tangga").click();
    await p.getByRole("button", { name: "Mulai Latihan", exact: true }).click();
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
  await p.getByText("Mode Santai").click();
  await p.getByText("Pengaturan lanjutan").click();
  await p.getByRole("combobox", { name: "Waktu" }).selectOption("-1");
  await p.getByLabel("Detik (1–3600)").fill("1");
  await p.getByRole("button", { name: "Mulai Latihan", exact: true }).click();
  await expect(p.getByRole("timer")).toHaveCount(1);
  await expect(p.getByText("Waktu habis")).toBeVisible();
  await p.getByRole("link", { name: "Kembali ke Beranda" }).click();
  await p.waitForTimeout(1300);
  await expect(p).toHaveURL("/");
});
test("settings and wrong-answer retry", async ({ page: p }) => {
  await p.goto("/pengaturan");
  await p.getByLabel("Tema gelap").check();
  await p.reload();
  await expect(p.locator("html")).toHaveAttribute("data-theme", "dark");
  await p.goto("/latihan/perkalian");
  await p.getByText("Mode Santai").click();
  await p.getByText("Pengaturan lanjutan").click();
  await p.getByRole("button", { name: "Mulai Latihan", exact: true }).click();
  await p
    .getByRole("group", { name: "Keypad angka" })
    .getByRole("button", { name: "9", exact: true })
    .click();
  await p.getByRole("button", { name: "Kirim jawaban", exact: true }).click();
  await p.getByText("Selesai").click();
  await p.getByText("Latih Jawaban Salah").click();
  await expect(p.getByText("2 × 1", { exact: true })).toBeVisible();
  await expect(p.getByText("Soal 1 / 1")).toBeVisible();
});

test("quick modes, custom numbers and keypad", async ({ page: p }) => {
  await p.goto("/latihan/perkalian");
  await p.getByText("Kilat 60 Detik").click();
  await p.getByText("Mulai dari angka sendiri").click();
  await p.getByLabel("Angka pertama").fill("31");
  await p.getByLabel("Angka kedua").fill("0");
  await p.getByText("Mulai dari 31 × 0").click();
  await expect(p.getByRole("timer")).toBeVisible();
  await expect(p.getByRole("heading", { name: "31 × 0" })).toBeVisible();
  await p.getByRole("button", { name: "0", exact: true }).click();
  await p.getByRole("button", { name: "Kirim jawaban" }).click();
  await expect(p.getByText("Benar! × 1")).toBeVisible();
  await p.getByRole("link", { name: "← Kembali" }).click();
  await expect(p.getByText("Perkalian", { exact: true })).toBeVisible();
  await p.goto("/kraepelin");
  await p.getByText("Tangga").click();
  await p.getByRole("button", { name: "Mulai Latihan" }).click();
  await p.getByRole("button", { name: "3", exact: true }).click();
  await expect(p.getByText(/Benar!|Jawaban tadi/)).toBeVisible();
  await expect(p.getByRole("textbox")).toHaveCount(0);
});

test("mode navigation and quick table on a phone", async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 740 });
  await p.goto("/latihan/perkalian");
  await p.getByText("Pilih Jawaban").click();
  await p.getByRole("button", { name: "← Kembali" }).click();
  await p.getByText("Mode Santai").click();
  await p.getByText(/Tabel berurutan/).click();
  await p.getByRole("button", { name: "Tabel 12", exact: true }).click();
  await expect(p.getByRole("heading", { name: "12 × 1" })).toBeVisible();
  await expect(p.getByRole("group", { name: "Keypad angka" })).toBeInViewport({
    ratio: 1,
  });
});

test("Kraepelin curve shows attempted columns and resets", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 740 });
  await p.goto("/kraepelin");
  await p.getByText("Tangga").click();
  await p.getByRole("button", { name: "Mulai Latihan" }).click();
  const key = p.getByRole("button", { name: "3", exact: true });
  for (let i = 0; i < 27; i++) await key.click();
  await p.getByText("Selesai").click();
  await expect(
    p.getByRole("heading", { name: "Grafik kerja Kraepelin" }),
  ).toBeVisible();
  await expect(p.getByText("Kolom 1 · 26 dijawab")).toBeVisible();
  await p.getByRole("button", { name: /Kolom 2,/ }).click();
  await expect(p.getByText("Kolom 2 · 1 dijawab")).toBeVisible();
  await expect(p.getByRole("button", { name: /Kolom 3,/ })).toHaveCount(0);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await p.getByText("Main Lagi").click();
  await p.getByText("Selesai").click();
  await expect(p.getByText(/Jawab setidaknya/)).toBeVisible();
});

test("Python from existing card, guidance, review and retry", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 740 });
  await p.goto("/");
  await p.getByRole("link", { name: "Pemrograman" }).click();
  await p.getByText("Perulangan", { exact: true }).click();
  await p.getByText("Mode Santai").click();
  await p.getByText("Medium", { exact: true }).click();
  const code = p.getByLabel("Kode Python");
  await expect(code).toContainText("print");
  const original = await code.innerText();
  await p.getByRole("button", { name: "Telusuri kode" }).click();
  await expect(p.getByText(/Mulai dengan x/)).toBeVisible();
  await p.keyboard.type("9999");
  await p.getByRole("button", { name: "Kirim jawaban" }).click();
  await p.getByText("Selesai").click();
  await expect(p.getByText(/print menampilkan/)).toBeVisible();
  await p.getByText("Latih Jawaban Salah").click();
  await expect(
    p.getByRole("heading", { name: "Apa keluaran kode ini?" }),
  ).toBeVisible();
  expect(await p.locator("pre:visible").innerText()).toBe(original);
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("Python code completion and countdown", async ({ page: p }) => {
  for (const mode of ["Lengkapi Kode", "Kilat 60 Detik", "Pilih Jawaban"]) {
    await p.goto("/latihan/pemrograman");
    await p.getByText("Percabangan", { exact: true }).click();
    await p.getByText(mode, { exact: true }).click();
    await p.getByText("Easy", { exact: true }).click();
    await expect(p.getByLabel("Kode Python")).toBeVisible();
    if (mode === "Lengkapi Kode")
      await expect(p.getByLabel("Kode Python")).toContainText("___");
    if (mode === "Kilat 60 Detik")
      await expect(p.getByRole("timer")).toBeVisible();
    if (mode === "Pilih Jawaban")
      await expect(p.getByRole("button", { name: /^\d+$/ })).toHaveCount(4);
  }
});

test("rapid digits and submit use the latest answer", async ({ page: p }) => {
  await p.goto("/latihan/perkalian");
  await p.getByText("Mode Santai").click();
  await p.getByText(/Tabel berurutan/).click();
  await p.getByRole("button", { name: "Tabel 12", exact: true }).click();
  await expect(p.getByRole("heading", { name: "12 × 1" })).toBeVisible();
  await p.keyboard.press("1");
  await expect(p.getByLabel("Jawaban", { exact: true })).toHaveText("1");
  await p.evaluate(() => {
    for (const key of ["2", "Enter"])
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true }),
      );
  });
  await expect(p.getByText("Benar! × 1")).toBeVisible({ timeout: 1800 });
  await expect(p.getByRole("heading", { name: "12 × 2" })).toBeVisible();
});
test("fast second click on a new choice question is accepted", async ({
  page: p,
}) => {
  await p.goto("/latihan/perkalian");
  await p.getByText("Pilih Jawaban").click();
  await p.getByText("Main Acak").click();
  const choices = p.getByRole("button", { name: /^\d+$/ });
  await choices.first().click();
  await expect(p.getByText("Soal 2 / 10")).toBeVisible();
  await choices.first().dispatchEvent("click", { detail: 2 });
  await expect(p.getByText("Soal 3 / 10")).toBeVisible({ timeout: 1800 });
});

test("random multiplication stays within its beginner range on replay", async ({
  page: p,
}) => {
  await p.goto("/latihan/perkalian");
  await p.getByText("Mode Santai").click();
  await expect(p.getByText(/1–20 × 0–10/)).toBeVisible();
  await p.getByRole("button", { name: "Main Acak" }).click();

  // Match each question before answering, including the first question on replay.
  const equation = p.getByRole("heading", { name: /^\d+ × \d+$/ });
  for (let question = 1; question <= 10; question++) {
    await expect(p.getByText("Soal " + question + " / 10")).toBeVisible();
    const [table, multiplier] = (await equation.innerText())
      .split(" × ")
      .map(Number);
    expect(table).toBeGreaterThanOrEqual(1);
    expect(table).toBeLessThanOrEqual(20);
    expect(multiplier).toBeGreaterThanOrEqual(0);
    expect(multiplier).toBeLessThanOrEqual(10);
    await p.keyboard.type(String(table * multiplier));
    await p.getByRole("button", { name: "Kirim jawaban" }).click();
  }

  await p.getByText("Main Lagi").click();
  await expect(equation).toHaveText(/^(?:[1-9]|1[0-9]|20) × (?:[0-9]|10)$/);
});
