import { test, expect } from "@playwright/test";

const baseUrl = process.env.BASE_URL ?? "";

test("Test: make login with valid credentials and create a task", async ({
  page,
}) => {
  const email = process.env.EMAIL ?? "";
  const password = process.env.PASSWORD ?? "";

  await page.goto(`${baseUrl}/index.html`);

  await expect(
    page.getByRole("heading", { name: "Entre no TaskFlow" }),
  ).toBeVisible();

  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();

  await expect(page.getByRole("button", { name: "Nova tarefa" })).toBeVisible();

  await page.getByRole("button", { name: "Nova tarefa" }).click();
  await expect(
    page.getByRole("heading", { name: "Nova tarefa", exact: true }),
  ).toBeVisible();

  await expect(page.getByText("Gerenciamento")).toBeVisible();

  await expect(page.getByLabel(/Título/)).toBeVisible();
  await expect(page.getByLabel("Descrição")).toBeVisible();
  await expect(page.getByLabel("Prioridade", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Status", { exact: true })).toBeVisible();

  await page.getByLabel(/Título/).fill("New task");
  await page.getByLabel("Descrição").fill("New description");

  await page.getByLabel("Prioridade", { exact: true }).selectOption("high");
  await page.getByLabel("Status", { exact: true }).selectOption("progress");

  await page.getByRole("button", { name: "Salvar tarefa" }).click();

  await expect(page.getByText("New task", { exact: true })).toBeVisible();
});
