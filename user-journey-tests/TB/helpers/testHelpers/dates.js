export const getFutureDateParts = (daysAhead = 7) => {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  return {
    day: String(date.getDate()),
    month: String(date.getMonth() + 1),
    year: String(date.getFullYear())
  }
}

export const getSlaughterDateFixture = () => {
  const year = String(new Date().getFullYear() + 1)
  return {
    input: { day: ' 09 ', month: ' 01 ', year: ` ${year} ` },
    value: { day: '9', month: '1', year },
    displayText: `9 January ${year}`
  }
}
