// Wait for React to attach the error descriptions before moving focus.
export function focusFirstInvalid(form) {
  requestAnimationFrame(() => {
    const field = form.querySelector('[aria-invalid="true"]')
    if (!field?.isConnected) return
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
}
