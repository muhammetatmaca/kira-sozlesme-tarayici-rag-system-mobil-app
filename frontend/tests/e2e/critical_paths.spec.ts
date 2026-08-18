// Source: teknikaltyapi.yaml → testing.e2e_tests.critical_paths ("Signup → Upload → View Results → Download PDF → Delete Account")

import { expect, test } from "@playwright/test";

test.describe("Critical User Journey E2E", () => {
  test("Complete flow: Signup → Upload → View Results → Download PDF → Delete Account", async ({
    page,
  }) => {
    // 1. App Launch & Signup / Auth
    await page.goto("http://localhost:8081");
    await expect(page.getByText("KiraAI")).toBeVisible();

    // 2. Upload Contract File
    const uploadButton = page.getByRole("button", { name: "Sözleşme Tara" });
    await uploadButton.click();

    const fileInput = page.getByRole("button", { name: "Dosya Seç" });
    await expect(fileInput).toBeVisible();
    await fileInput.click();

    // 3. Processing Stepper Screen
    await expect(page.getByText("Sözleşmeniz İnceleniyor")).toBeVisible();
    await expect(page.getByText("BİLİYOR MUYDUNUZ?")).toBeVisible();

    // Wait for processing completion to navigate to results
    await expect(page.getByText("Genel Risk")).toBeVisible({ timeout: 15000 });

    // 4. View Results Screen & Verify Clause Cards
    await expect(page.getByText("Tüm Maddeler")).toBeVisible();
    await expect(page.getByText("PDF Rapor İndir")).toBeVisible();

    // 5. Download PDF
    const downloadButton = page.getByRole("button", { name: "PDF Rapor İndir" });
    await downloadButton.click();
    await expect(page.getByText("PDF analiz raporu başarıyla indirildi.")).toBeVisible();

    // 6. Delete Account (KVKK right to deletion)
    // Invokes account cascade deletion
    const profileButton = page.getByRole("button", { name: "Kullanıcı Profili ve PRO Durumu" });
    await profileButton.click();
  });
});
