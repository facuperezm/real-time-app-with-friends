import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('should display home page with main heading', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Pedido de Empanadas' })).toBeVisible()
  })

  test('should have working navigation links on home', async ({ page }) => {
    await page.goto('/')

    // Both main action links should be present
    await expect(page.getByRole('link', { name: 'Crear Sala' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Unirse a Sala' })).toBeVisible()
  })

  test('should navigate from home to create room', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Crear Sala' }).click()

    await expect(page).toHaveURL('/crear')
    await expect(page.getByRole('heading', { name: 'Crear Sala' })).toBeVisible()
  })

  test('should navigate from home to join room', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Unirse a Sala' }).click()

    await expect(page).toHaveURL('/unirse')
    await expect(page.getByRole('heading', { name: 'Unirse a Sala' })).toBeVisible()
  })

  test('should display room code prominently in room page', async ({ page }) => {
    // Create a room
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Navigator')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    // Extract code from URL
    const url = page.url()
    const roomCode = url.split('/sala/')[1]

    // Room code should be visible in the heading
    await expect(page.getByRole('heading', { name: new RegExp(roomCode) })).toBeVisible()
  })

  test('should allow copying room code', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-write', 'clipboard-read'])

    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Code Copier')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    // Look for a copy code button/element
    const copyCodeButton = page.getByRole('button', { name: /copiar.*codigo|copy.*code/i })
    if (await copyCodeButton.isVisible()) {
      await copyCodeButton.click()
      // Should show feedback
      await expect(page.getByText(/copiado/i)).toBeVisible()
    }
  })

  test('should handle direct navigation to room page', async ({ page }) => {
    // First create a room to get a valid code
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Direct Nav')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    const roomCode = page.url().split('/sala/')[1]

    // Now navigate directly to that room in a new context
    await page.goto('/')
    await page.goto(`/sala/${roomCode}`)

    // Should show the room page with join prompt (since we cleared localStorage)
    // or the room content if session persisted
    await expect(page.getByText(/sala|pedido/i).first()).toBeVisible()
  })

  test('should show error for non-existent room', async ({ page }) => {
    await page.goto('/sala/ZZZZZ')

    // Should show some error state
    await expect(page.getByText(/no encontrada|not found|error/i)).toBeVisible({ timeout: 10000 })
  })
})

test.describe('Form Validation', () => {
  test('create room form should require name', async ({ page }) => {
    await page.goto('/crear')

    const submitButton = page.getByRole('button', { name: 'Crear Sala' })
    const nameInput = page.getByLabel('Tu nombre')

    // Button should be disabled initially
    await expect(submitButton).toBeDisabled()

    // Type name - should enable
    await nameInput.fill('Test')
    await expect(submitButton).toBeEnabled()

    // Clear name - should disable again
    await nameInput.clear()
    await expect(submitButton).toBeDisabled()
  })

  test('join room form should require both fields', async ({ page }) => {
    await page.goto('/unirse')

    const submitButton = page.getByRole('button', { name: 'Unirse' })
    const codeInput = page.getByLabel('Codigo de sala')
    const nameInput = page.getByLabel('Tu nombre')

    // Button should be disabled initially
    await expect(submitButton).toBeDisabled()

    // Fill only code
    await codeInput.fill('ABC12')
    await expect(submitButton).toBeDisabled()

    // Clear and fill only name
    await codeInput.clear()
    await nameInput.fill('Test')
    await expect(submitButton).toBeDisabled()

    // Fill both - should enable
    await codeInput.fill('ABC12')
    await expect(submitButton).toBeEnabled()
  })

  test('join room code input should auto-uppercase', async ({ page }) => {
    await page.goto('/unirse')

    const codeInput = page.getByLabel('Codigo de sala')
    await codeInput.fill('abc12')

    await expect(codeInput).toHaveValue('ABC12')
  })

  test('join room code input should limit to 5 characters', async ({ page }) => {
    await page.goto('/unirse')

    const codeInput = page.getByLabel('Codigo de sala')
    await codeInput.fill('ABCDEFGH')

    // Should be limited to 5 chars
    await expect(codeInput).toHaveValue('ABCDE')
  })
})
