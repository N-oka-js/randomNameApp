import { test, expect, devices, type Locator, type Page } from "@playwright/test";

const names = ["テスト甲", "テスト乙", "テスト丙", "テスト丁"];
const homePath = "/random_name_app/home";

const candidates = (page: Page) =>
  page
    .locator("details")
    .filter({
      has: page.getByText("抽選候補リスト(折りたためます)", { exact: true }),
    })
    .locator("p");
const selected = (page: Page) =>
  page
    .locator("details")
    .filter({ has: page.getByText("抽選済みリスト", { exact: true }) })
    .locator("p");

async function createList(page: Page, roster = names) {
  await page.goto(homePath);
  await expect(page.getByText("Sample_偉人", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "新規リスト" }).click();
  const input = page.locator("#textarea");
  await input.fill(roster.join("\n"));
  await expect(
    page.getByText(`合計 : ${roster.length}人`, { exact: true })
  ).toBeVisible();
  await input.blur();
  await expect(page.locator(".formatted-list p")).toHaveText(roster);
}

async function startBingo(page: Page) {
  await page.getByRole("link", { name: "ビンゴスタート" }).click();
  await expect(page).toHaveURL(/\/random_name_app\/id\/[^/]+$/);
}

// PCでは実際のキー操作で選択・確定し、タッチ操作も従来どおり確認する。
async function chooseDialog(
  page: Page,
  dialog: Locator,
  input: "keyboard" | "touch",
  accept: boolean
) {
  const yes = dialog.getByRole("button", { name: "はい" });
  const no = dialog.getByRole("button", { name: "いいえ" });
  if (input === "touch") {
    await (accept ? yes : no).tap();
    return;
  }

  await expect(yes).toBeFocused();
  if (!accept) {
    // 同じ矢印キーの連続押下でも、対応する選択肢に固定される。
    await page.keyboard.press("ArrowDown");
    await expect(no).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(no).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(yes).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(yes).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(no).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(yes).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(yes).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(no).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(no).toBeFocused();
  }
  await page.keyboard.press("Enter");
}

async function confirmDraw(
  page: Page,
  input: "keyboard" | "touch",
  accept: boolean,
  dialogInput = input
) {
  const start = page.getByText(
    input === "keyboard" ? "Enterキーでスタート!!" : "タッチでスタート!!",
    { exact: true }
  );
  const stop = page.getByText(
    input === "keyboard" ? "Enterキーでストップ!!" : "タッチでストップ!!",
    { exact: true }
  );
  await expect(start).toBeVisible();
  const lastCandidate =
    (await candidates(page).innerText()).trim().split(/\s+/).length === 1;
  if (input === "keyboard") await page.keyboard.press("Enter");
  else await start.tap();
  await expect(stop).toBeVisible();

  // 最後の1名の再開確認は、いいえを選んで通常の抽選を続ける。
  const restart = page
    .getByRole("dialog")
    .filter({ hasText: "最後の1人になりました。" });
  if (lastCandidate) {
    await expect(restart.getByRole("button", { name: "いいえ" })).toBeVisible();
    await chooseDialog(page, restart, dialogInput, false);
    await expect(
      restart.getByRole("button", { name: "いいえ" })
    ).not.toBeVisible();
  }

  if (input === "keyboard") await page.keyboard.press("Enter");
  else await stop.tap();
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "を抽選済みリストに移動しますか？" });
  await expect(dialog.locator("p")).toBeVisible();
  const result = await dialog.locator("p").innerText();
  const match = result.match(/^\{(.+)\}を抽選済みリストに移動しますか？$/);
  expect(match).not.toBeNull();
  await chooseDialog(page, dialog, dialogInput, accept);
  await expect(dialog.locator("p")).not.toBeVisible();
  return match![1];
}

test("名簿を作成・編集し、再読み込みしても保持する", async ({ page }) => {
  await createList(page);
  const updated = [...names, "テスト戊"];
  await page.locator("#textarea").fill(updated.join("\n"));
  await expect(page.locator(".formatted-list p")).toHaveText(updated);
  await page.locator("#textarea").blur();
  await page.reload();
  await page.getByText("New List", { exact: true }).click();
  await expect(page.locator("#textarea")).toHaveValue(updated.join("\n"));
  await expect(page.locator(".formatted-list p")).toHaveText(updated);
});

test("PCのEnter操作で確定した名前は重複せず、最後の1人まで抽選できる", async ({
  page,
}) => {
  await createList(page);
  await startBingo(page);
  await expect(candidates(page)).toHaveText(names.join(" "));
  const drawn: string[] = [];
  for (let i = 0; i < names.length; i++) {
    const result = await confirmDraw(page, "keyboard", true);
    expect(names).toContain(result);
    expect(drawn).not.toContain(result);
    drawn.push(result);
    await expect(selected(page)).toHaveText(drawn.join(" "));
    await expect(candidates(page)).toHaveText(
      names.filter((name) => !drawn.includes(name)).join(" ")
    );
  }
  expect([...drawn].sort()).toEqual([...names].sort());
});

test("Enter長押しで抽選が停止・確定されず、改めて押すと一度だけ確定できる", async ({
  page,
}) => {
  await createList(page);
  await startBingo(page);
  const start = page.getByText("Enterキーでスタート!!", { exact: true });
  const stop = page.getByText("Enterキーでストップ!!", { exact: true });
  const dialog = page
    .getByRole("dialog")
    .filter({ hasText: "を抽選済みリストに移動しますか？" });
  const yes = dialog.getByRole("button", { name: "はい" });

  // Playwrightでは同じキーをupせずにdownするとrepeat付きのkeydownになる。
  await expect(start).toBeVisible();
  await page.keyboard.down("Enter");
  await expect(stop).toBeVisible();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await expect(stop).toBeVisible();
  await page.keyboard.up("Enter");

  // 停止時の長押しで確認モーダルが意図せず確定されない。
  await page.keyboard.down("Enter");
  await expect(yes).toBeFocused();
  const result = (await dialog.locator("p").innerText()).match(
    /^\{(.+)\}を抽選済みリストに移動しますか？$/
  );
  expect(result).not.toBeNull();
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(selected(page)).toHaveText("");
  await expect(candidates(page)).toHaveText(names.join(" "));
  await expect(yes).toBeFocused();

  // 改めて確定した際のキーリピートでも、同じ結果を重複登録しない。
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.down("Enter");
  await page.keyboard.up("Enter");
  await expect(dialog.locator("p")).not.toBeVisible();
  await expect(selected(page)).toHaveText(result![1]);
  await expect(candidates(page)).toHaveText(
    names.filter((name) => name !== result![1]).join(" ")
  );
  await expect(start).toBeVisible();
});

test("除外設定は再読み込み後も維持され、抽選候補に含まれない", async ({
  page,
}) => {
  await createList(page);
  const excluded = page.locator(".formatted input[type=checkbox]").nth(1);
  await excluded.check();
  await page.reload();
  await page.getByText("New List", { exact: true }).click();
  await expect(excluded).toBeChecked();
  await startBingo(page);
  await expect(candidates(page)).toHaveText(
    [names[0], names[2], names[3]].join(" ")
  );
  await expect(candidates(page)).not.toContainText(names[1]);
});

test("結果をキャンセルしてもリストは変わらず、再抽選を確定できる", async ({
  page,
}) => {
  await createList(page);
  await startBingo(page);
  await expect(candidates(page)).toHaveText(names.join(" "));
  await confirmDraw(page, "keyboard", false);
  await expect(candidates(page)).toHaveText(names.join(" "));
  await expect(selected(page)).toHaveText("");
  const result = await confirmDraw(page, "keyboard", true);
  await expect(selected(page)).toHaveText(result);
  await expect(candidates(page)).toHaveText(
    names.filter((name) => name !== result).join(" ")
  );
});

test("スマホ縦表示でキー操作のキャンセルとタップ操作の確定ができる", async ({
  page,
  browser,
  baseURL,
}) => {
  // 名前の登録は実際のUIから行い、その状態をタッチ端末に引き継ぐ。
  await createList(page);
  await startBingo(page);
  await expect(candidates(page)).toHaveText(names.join(" "));
  const mobile = await browser.newContext({
    ...devices["Pixel 7"],
    baseURL,
    storageState: await page.context().storageState(),
  });
  try {
    const phone = await mobile.newPage();
    await phone.goto(page.url());
    await expect(candidates(phone)).toHaveText(names.join(" "));
    // スマホ縦表示ではタップで抽選し、外付けキーボード相当の操作でキャンセル。
    await confirmDraw(phone, "touch", false, "keyboard");
    await expect(candidates(phone)).toHaveText(names.join(" "));
    await expect(selected(phone)).toHaveText("");
    const result = await confirmDraw(phone, "touch", true);
    await expect(selected(phone)).toHaveText(result);
    await expect(candidates(phone)).toHaveText(
      names.filter((name) => name !== result).join(" ")
    );
  } finally {
    await mobile.close();
  }
});

test("グループ分けで人数を変更しても、対象の名前が1回ずつ表示される", async ({
  page,
}) => {
  const roster = [...names, "テスト戊", "テスト己", "テスト庚"];
  await createList(page, roster);
  await page.locator(".formatted input[type=checkbox]").nth(6).check();
  await page.getByRole("link", { name: "グループスタート" }).click();
  await expect(page).toHaveURL(/\/random_name_app\/group\/[^/]+$/);
  const size = page.getByRole("combobox");
  await size.selectOption("3");
  await expect(size).toHaveValue("3");
  const start = page.getByRole("button", { name: "Enterキーでスタート" });
  const stop = page.getByRole("button", { name: "Enterキーでストップ" });
  await start.click();
  await expect(stop).toBeVisible();
  await stop.click();
  await expect(start).toBeVisible();
  const displayed = page.locator(".grid.grid-cols-3 > div");
  await expect(displayed).toHaveCount(6);
  expect((await displayed.allTextContents()).sort()).toEqual(
    roster.slice(0, 6).sort()
  );
  for (const name of roster.slice(0, 6)) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(roster[6], { exact: true })).toHaveCount(0);
});
