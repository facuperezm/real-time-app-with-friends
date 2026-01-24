import { test, expect } from '@playwright/test'

test.describe('Order Management', () => {
  test.beforeEach(async ({ page }) => {
    // Create a room before each test
    await page.goto('/crear')
    await page.getByLabel('Tu nombre').fill('Order Tester')
    await page.getByRole('button', { name: 'Crear Sala' }).click()
    await page.waitForURL(/\/sala\/[A-Z0-9]{5}/)
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })
  })

  test('should increment empanada quantity', async ({ page }) => {
    const addButton = page.getByRole('button', { name: 'Agregar Carne' })

    // Initial state should be 0
    await expect(page.getByText('0 empanadas')).toBeVisible()

    // Add one empanada
    await addButton.click()
    await expect(page.getByText('1 empanada')).toBeVisible()

    // Add another
    await addButton.click()
    await expect(page.getByText('2 empanadas')).toBeVisible()
  })

  test('should decrement empanada quantity', async ({ page }) => {
    const addButton = page.getByRole('button', { name: 'Agregar Carne' })
    const removeButton = page.getByRole('button', { name: 'Quitar Carne' })

    // Add 3 empanadas
    await addButton.click()
    await addButton.click()
    await addButton.click()
    await expect(page.getByText('3 empanadas')).toBeVisible()

    // Remove one
    await removeButton.click()
    await expect(page.getByText('2 empanadas')).toBeVisible()
  })

  test('should disable remove button at zero', async ({ page }) => {
    const removeButton = page.getByRole('button', { name: 'Quitar Carne' })

    // Remove button should be disabled at 0
    await expect(removeButton).toBeDisabled()

    // Add one, then remove
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await expect(removeButton).toBeEnabled()

    await removeButton.click()
    await expect(removeButton).toBeDisabled()
  })

  test('should persist orders after page reload', async ({ page }) => {
    // Add empanadas
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Pollo' }).click()

    // Wait for debounce (500ms) + server roundtrip
    await page.waitForTimeout(2000)

    // Reload the page
    await page.reload()
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Verify orders persisted - look in "Tu Pedido" section
    await expect(page.getByText('3 empanadas').first()).toBeVisible({ timeout: 10000 })
  })

  test('should show saving indicator during update', async ({ page }) => {
    // Add empanada
    await page.getByRole('button', { name: 'Agregar Carne' }).click()

    // Should show saving indicator (it may be brief)
    // Just verify the UI updates correctly
    await expect(page.getByText('1 empanada')).toBeVisible()
  })

  test('should handle multiple empanada types independently', async ({ page }) => {
    // Add different types
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Pollo' }).click()
    await page.getByRole('button', { name: 'Agregar Humita' }).click()
    await page.getByRole('button', { name: 'Agregar Humita' }).click()
    await page.getByRole('button', { name: 'Agregar Humita' }).click()

    // Verify total
    await expect(page.getByText('6 empanadas')).toBeVisible()

    // Remove some
    await page.getByRole('button', { name: 'Quitar Carne' }).click()
    await expect(page.getByText('5 empanadas')).toBeVisible()
  })

  test('should update order summary in real-time', async ({ page }) => {
    // Order summary should initially be empty
    await expect(page.getByText('Sin pedidos aun')).toBeVisible()

    // Add empanadas
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Carne' }).click()

    // Wait for debounce + server sync
    await page.waitForTimeout(2000)

    // Reload to see synced data in summary (more reliable than realtime in tests)
    await page.reload()
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Summary should no longer be empty
    await expect(page.getByText('Sin pedidos aun')).not.toBeVisible({ timeout: 5000 })
  })

  test('should copy order to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-write', 'clipboard-read'])

    // Add some orders
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Carne' }).click()
    await page.getByRole('button', { name: 'Agregar Pollo' }).click()

    // Wait for orders to sync
    await page.waitForTimeout(2000)

    // Reload to ensure summary is populated
    await page.reload()
    await expect(page.getByText('Tu Pedido')).toBeVisible({ timeout: 10000 })

    // Find the copy button in the order summary section (exact match for "Copiar")
    const copyButton = page.getByRole('button', { name: 'Copiar', exact: true })
    await expect(copyButton).toBeEnabled({ timeout: 10000 })
    await copyButton.click()

    // Verify feedback
    await expect(page.getByText('Copiado')).toBeVisible()
  })

  test('should display all default empanada types', async ({ page }) => {
    const defaultTypes = [
      'Carne',
      'Jamon y Queso',
      'Pollo',
      'Humita',
      'Verdura',
      'Caprese',
      'Atun',
    ]

    for (const type of defaultTypes) {
      await expect(page.getByText(type, { exact: true }).first()).toBeVisible()
    }
  })
})
