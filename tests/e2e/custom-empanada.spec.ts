import { test, expect } from '@playwright/test'

test.describe('Custom Empanada Types', () => {
  test('should add a custom empanada type', async ({ page }) => {
    // Create a room
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Test User')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    // Wait for page to fully load
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Add a custom empanada type
    const customInput = page.getByPlaceholder('Agregar tipo personalizado...')
    await customInput.fill('Calabresa')
    await page.getByRole('button', { name: 'Agregar', exact: true }).click()

    // Wait for the type to be added (reload if needed for consistency)
    await page.waitForTimeout(1000)

    // Verify the custom type appears in the selector
    await expect(page.getByText('Calabresa')).toBeVisible({ timeout: 5000 })

    // Verify we can interact with it (the add button should exist)
    await expect(page.getByRole('button', { name: 'Agregar Calabresa' })).toBeVisible()
  })

  test('should show error for duplicate empanada type', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Test User')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Try to add a duplicate of an existing type
    const customInput = page.getByPlaceholder('Agregar tipo personalizado...')
    await customInput.fill('Carne')
    await page.getByRole('button', { name: 'Agregar', exact: true }).click()

    // Should show error
    await expect(page.getByText(/ya existe/i)).toBeVisible({ timeout: 5000 })
  })

  test('should sync custom empanada types between participants', async ({ browser }) => {
    const contextA = await browser.newContext()
    const contextB = await browser.newContext()
    const pageA = await contextA.newPage()
    const pageB = await contextB.newPage()

    // User A creates room
    await pageA.goto('/crear')
    await pageA.getByLabel('Tu nombre').fill('User A')
    await pageA.getByRole('button', { name: 'Crear Sala' }).click()
    await pageA.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    const roomCode = pageA.url().split('/sala/')[1]

    // User B joins
    await pageB.goto('/unirse')
    await pageB.getByLabel('Codigo de sala').fill(roomCode)
    await pageB.getByLabel('Tu nombre').fill('User B')
    await pageB.getByRole('button', { name: 'Unirse' }).click()
    await pageB.waitForURL(`/sala/${roomCode}`)

    // Wait for both pages to load
    await expect(pageA.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })
    await expect(pageB.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // User A adds a custom type
    await pageA.getByPlaceholder('Agregar tipo personalizado...').fill('Roquefort')
    await pageA.getByRole('button', { name: 'Agregar', exact: true }).click()

    // Wait for type to appear on pageA first
    await expect(pageA.getByText('Roquefort')).toBeVisible({ timeout: 5000 })

    // Reload User B to see the new type (more reliable than realtime in tests)
    await pageB.reload()
    await expect(pageB.getByText('Tu Pedido')).toBeVisible({ timeout: 5000 })

    // User B should see it
    await expect(pageB.getByText('Roquefort')).toBeVisible({ timeout: 5000 })

    await contextA.close()
    await contextB.close()
  })
})
