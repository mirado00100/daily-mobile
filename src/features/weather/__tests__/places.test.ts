import { addPlace, ANTANANARIVO, placeKey, readPlaces, removePlace, type Place } from '../places';

const toamasina: Place = { name: 'Toamasina', latitude: -18.1492, longitude: 49.40234 };
const start = { places: [ANTANANARIVO], selected: placeKey(ANTANANARIVO) };

test('positions about a kilometre apart are the same place', () => {
  expect(placeKey(toamasina)).toBe('-18.15,49.40');
});

test('an added place is selected, and never listed twice', () => {
  const once = addPlace(start, toamasina);
  expect(once.places).toEqual([ANTANANARIVO, toamasina]);
  expect(once.selected).toBe(placeKey(toamasina));
  expect(addPlace(once, { ...toamasina, name: 'Tamatave' }).places).toHaveLength(2);
});

test('a new position of the phone replaces the last one', () => {
  const here = { name: '', here: true, latitude: 1, longitude: 1 };
  const moved = addPlace(addPlace(start, here), { ...here, latitude: 2 });
  expect(moved.places).toEqual([ANTANANARIVO, { ...here, latitude: 2 }]);
});

test('the phone can be at a listed place, which then keeps its name', () => {
  const here = { name: '', here: true, latitude: -18.149, longitude: 49.402 };
  const both = addPlace(addPlace(start, toamasina), here);
  expect(both.places).toEqual([ANTANANARIVO, toamasina]);
  expect(both.selected).toBe(placeKey(toamasina));
});

test('removing the selected place selects the first one, and the last place stays', () => {
  const removed = removePlace(addPlace(start, toamasina), placeKey(toamasina));
  expect(removed).toEqual(start);
  expect(removePlace(start, start.selected)).toEqual(start);
});

test('saved places are checked', () => {
  expect(readPlaces(start)).toEqual(start);
  expect(readPlaces({ places: [], selected: '' })).toBeNull();
  expect(readPlaces({ places: [{ name: 'x' }], selected: 'x' })).toBeNull();
  expect(readPlaces({ ...start, selected: 'gone' })).toEqual(start);
});

test('a place found by name replaces the unnamed position of the phone', () => {
  const here = { name: '', here: true, latitude: -18.149, longitude: 49.402 };
  const named = addPlace(addPlace(start, here), toamasina);
  expect(named.places).toEqual([ANTANANARIVO, toamasina]);
  expect(named.selected).toBe(placeKey(toamasina));
});
