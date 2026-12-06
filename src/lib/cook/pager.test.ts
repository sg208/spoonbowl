import { describe, expect, it } from "vitest"
import { describePosition } from "./pager"

describe("describePosition", () => {
  it("starts at mise en place with Prev disabled", () => {
    expect(describePosition(0, 7)).toEqual({
      counter: "Mise en place",
      isFirst: true,
      isLast: false,
      nextLabel: "Next",
    })
  })
  it("counts steps from 1", () => {
    expect(describePosition(2, 7).counter).toBe("Step 2 of 7")
  })
  it("turns Next into Done on the last step", () => {
    expect(describePosition(7, 7)).toMatchObject({
      isLast: true,
      nextLabel: "Done",
      isFirst: false,
    })
  })
})

describe("describePosition in other languages", () => {
  it("speaks the reader's language", () => {
    expect(describePosition(0, 6, "es").counter).toBe("Mise en place")
    expect(describePosition(2, 6, "es")).toMatchObject({
      counter: "Paso 2 de 6",
      nextLabel: "Siguiente",
    })
    expect(describePosition(6, 6, "nl")).toMatchObject({
      counter: "Stap 6 van 6",
      nextLabel: "Klaar",
    })
  })
})
