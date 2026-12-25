import { test, expect } from "@playwright/test";

const baseUrl = process.env.BASE_URL ?? "";

test("Test: make login with valid credentials", async ({ page }) => {
  const email = process.env.EMAIL ?? "";
  const password = process.env.PASSWORD ?? "";

  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
});

test("Test: when e-mail is blank, must be show message error", async ({
  page,
}) => {
  const password = process.env.PASSWORD ?? "";

  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill("");
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("Informe e-mail e senha.")).toBeVisible();
});

test("Test: when password is incorrect, must be show message error", async ({
  page,
}) => {
  const email = process.env.EMAIL ?? "";

  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("password-test");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("E-mail ou senha inválidos.")).toBeVisible();
});

test("Test: when password is blank, must be show message error", async ({
  page,
}) => {
  const email = process.env.EMAIL ?? "";

  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("Informe e-mail e senha.")).toBeVisible();
});

test("Test: when e-mail and password are blank, must be show message error", async ({
  page,
}) => {
  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill("");
  await page.getByLabel("Senha").fill("");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("Informe e-mail e senha.")).toBeVisible();
});
