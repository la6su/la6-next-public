// Each document owns one experiment. The native range also handles keyboard and touch.
export const dial = document.querySelector<HTMLElement>('.lab-dial')!
export const input = dial.querySelector('input')!
const reading = dial.querySelector('b')!

export function setDial(value: number) {
  input.valueAsNumber = value
  reading.textContent = input.value
}

input.addEventListener('input', () => {
  reading.textContent = input.value
})
setDial(input.valueAsNumber)
dial.hidden = false
