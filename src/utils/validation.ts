export function exceedsRoomCapacity(guestCount: number, maxPerson: number): boolean {
  return guestCount > maxPerson;
}

export function guestCapacityError(guestCount: number, maxPerson: number): string {
  return `This room fits up to ${maxPerson} guest${maxPerson === 1 ? '' : 's'}, but you searched for ${guestCount}.`;
}
