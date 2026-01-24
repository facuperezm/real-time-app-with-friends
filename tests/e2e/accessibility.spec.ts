import { test, expect } from '@playwright/test'

test.describe('Accessibility', () => {
  test('home page should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/')

    // Should have exactly one h1
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toHaveCount(1)
    await expect(h1).toHaveText('Pedido de Empanadas')
  })

  test('create room page should have proper labels', async ({ page }) => {
    await page.goto('/crear')

    // Name input should have associated label
    const nameInput = page.getByLabel('Tu nombre')
    await expect(nameInput).toBeVisible()
    await expect(nameInput).toHaveAttribute('type', 'text')
  })

  test('join room page should have proper labels', async ({ page }) => {
    await page.goto('/unirse')

    // Both inputs should have associated labels
    await expect(page.getByLabel('Codigo de sala')).toBeVisible()
    await expect(page.getByLabel('Tu nombre')).toBeVisible()
  })

  test('buttons should have accessible names', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Accessibility Tester')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Verify increment/decrement buttons have accessible names
    await expect(page.getByRole('button', { name: 'Agregar Carne' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Quitar Carne' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Agregar Pollo' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Quitar Pollo' })).toBeVisible()
  })

  test('disabled buttons should have proper aria attributes', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('A11y Test')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Remove buttons at 0 should be disabled
    const removeButton = page.getByRole('button', { name: 'Quitar Carne' })
    await expect(removeButton).toBeDisabled()
  })

  test('form inputs should be keyboard navigable', async ({ page }) => {
    await page.goto('/crear')

    // Tab to name input
    await page.keyboard.press('Tab')

    // Should be able to type in input
    const nameInput = page.getByLabel('Tu nombre')
    await nameInput.fill('Keyboard User')

    // Tab to submit button
    await page.keyboard.press('Tab')

    // Press Enter to submit
    await page.keyboard.press('Enter')

    // Should navigate to room
    await expect(page).toHaveURL(/\/sala\/[A-Z0-9]{5}/)
  })

  test('room page should have proper section structure', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Section Tester')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Check for main sections
    await expect(page.getByText('Tu Pedido')).toBeVisible()
    await expect(page.getByText('Resumen del Pedido')).toBeVisible()
  })

  test('interactive elements should be focusable', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Focus Test')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Focus on add button
    const addButton = page.getByRole('button', { name: 'Agregar Carne' })
    await addButton.focus()

    // Should be focused
    await expect(addButton).toBeFocused()

    // Should be able to activate with keyboard
    await page.keyboard.press('Enter')
    await expect(page.getByText('1 empanada')).toBeVisible()
  })
})

test.describe('Error States', () => {
  test('should handle invalid room code gracefully', async ({ page }) => {
    await page.goto('/unirse')

    await page.getByLabel('Codigo de sala').fill('ZZZZZ')
    await page.getByLabel('Tu nombre').fill('Error Tester')
    await page.getByRole('button', { name: 'Unirse' }).click()

    // Should show error message
    await expect(page.getByText(/no encontrada|no existe|error/i)).toBeVisible({ timeout: 10000 })

    // Should stay on join page
    await expect(page).toHaveURL('/unirse')
  })

  test('should handle duplicate empanada type error', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Duplicate Tester')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Try to add existing type
    const customInput = page.getByPlaceholder('Agregar tipo personalizado...')
    await customInput.fill('carne') // lowercase to test case-insensitivity
    await page.getByRole('button', { name: 'Agregar', exact: true }).click()

    // Should show error
    await expect(page.getByText(/ya existe/i)).toBeVisible({ timeout: 5000 })
  })

  test('should not submit empty custom type', async ({ page }) => {
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Empty Tester')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Button should be disabled with empty input
    const addButton = page.getByRole('button', { name: 'Agregar', exact: true })
    await expect(addButton).toBeDisabled()
  })
})

test.describe('Responsive Behavior', () => {
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }) // iPhone SE

    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Pedido de Empanadas' })).toBeVisible()

    await page.getByRole('link', { name: 'Crear Sala' }).click()
    await page.getByLabel('Tu nombre').fill('Mobile User')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    // Core functionality should work
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await expect(page.getByText('1 empanada')).toBeVisible()
  })

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 }) // iPad

    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Tablet User')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)

    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('Resumen del Pedido')).toBeVisible()
  })
})
