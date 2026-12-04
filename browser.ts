import catalog from './catalog.js';
import { SportsCar, SUV, Crossover, Truck, PassengerCar } from './vehicles.js';
import type { CatalogVehicle, VehicleInput } from './vehicles.js';

type VehicleConstructor = new (data: VehicleInput) => VehicleInput & { tires: string };
type Category = {
  label: string;
  models: CatalogVehicle[];
  VehicleClass: VehicleConstructor;
  fields: [string, keyof VehicleInput][];
  image: string;
};

const categories: Record<string, Category> = {
  sportsCars: { label: 'Sports cars', models: catalog.sportsCars, VehicleClass: SportsCar, fields: [['Top speed', 'topSpeed'], ['0-60 mph', 'zeroToSixty']], image: 'Sports-car.svg' },
  suvs: { label: 'SUVs', models: catalog.suvs, VehicleClass: SUV, fields: [['Seating options', 'seatingDetails'], ['Cargo capacity', 'cargoCapacity']], image: 'SUV-body.svg' },
  crossovers: { label: 'Crossovers', models: catalog.crossovers, VehicleClass: Crossover, fields: [['Cargo capacity', 'cargoCapacity']], image: 'SUV-crossover.svg' },
  trucks: { label: 'Trucks', models: catalog.trucks, VehicleClass: Truck, fields: [['Towing capacity', 'towingCapacity']], image: 'Truck-blue.svg' },
  passengerCars: { label: 'Passenger cars', models: catalog.passengerCars, VehicleClass: PassengerCar, fields: [['Style', 'style']], image: 'Sedan-blue.svg' },
};

const categorySelect = document.querySelector<HTMLSelectElement>('#category')!;
const modelSelect = document.querySelector<HTMLSelectElement>('#model')!;
const categoryImage = document.querySelector<HTMLImageElement>('#category-image')!;
const details = document.querySelector<HTMLElement>('#vehicle-details')!;

for (const [key, category] of Object.entries(categories)) {
  categorySelect.add(new Option(category.label, key));
}

function showPlaceholder(message: string): void {
  details.replaceChildren();
  const title = document.createElement('h2');
  title.id = 'details-title';
  title.textContent = 'Your next discovery starts here.';
  const text = document.createElement('p');
  text.textContent = message;
  details.append(title, text);
}

categorySelect.addEventListener('change', () => {
  const category = categories[categorySelect.value];
  categoryImage.hidden = !category;
  if (category) {
    categoryImage.src = `./images/${category.image}`;
  } else {
    categoryImage.removeAttribute('src');
  }
  modelSelect.replaceChildren(new Option(category ? 'Select a model' : 'Select a category first', ''));
  modelSelect.disabled = !category;
  if (category) category.models.forEach((model, index) => modelSelect.add(new Option(`${model.make} ${model.model}`, String(index))));
  showPlaceholder(category ? 'Choose a model to see its specifications and review.' : 'Choose a vehicle to see its specifications and review.');
});

modelSelect.addEventListener('change', () => {
  const category = categories[categorySelect.value];
  if (!category || modelSelect.value === '') {
    showPlaceholder('Choose a model to see its specifications and review.');
    return;
  }
  const model = category.models[Number(modelSelect.value)];
  if (!model) return;
  const vehicle = new category.VehicleClass({ ...model, year: model.year ?? 2026 });
  const title = document.createElement('h2');
  title.id = 'details-title';
  title.textContent = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const subtitle = document.createElement('p');
  subtitle.className = 'subtitle';
  subtitle.textContent = 'Specifications may describe different trims or options.';
  const list = document.createElement('dl');
  const price = vehicle.basePrice == null ? 'Unavailable' : `$${vehicle.basePrice.toLocaleString('en-US')}${vehicle.basePriceNote ? ` (${vehicle.basePriceNote})` : ''}`;
  const fields: [string, string | number | undefined][] = [
    ['Base model starting MSRP', price], ['Powertrain', vehicle.powertrain], ['Drivetrain', vehicle.drivetrain],
    ['Horsepower', vehicle.horsepower], ['Fuel economy (combined)', vehicle.fuelEconomy], ['Max seating', vehicle.maxSeating],
    ['Resale estimate', vehicle.resaleValue], ['App default tires', vehicle.tires],
    ...category.fields.map(([label, key]): [string, string | number | undefined] => [label, vehicle[key]]),
  ];
  for (const [label, value] of fields) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value == null || value === '' ? 'Unavailable' : String(value);
    row.append(term, description);
    list.append(row);
  }
  const review = document.createElement('div');
  review.className = 'review';
  const reviewTitle = document.createElement('h3');
  reviewTitle.textContent = `Project review: ${model.rating} / 5`;
  const reviewText = document.createElement('p');
  reviewText.textContent = model.review;
  review.append(reviewTitle, reviewText);
  details.replaceChildren(title, subtitle, list, review);
  if (model.manufacturerUrl) {
    const link = document.createElement('a');
    link.href = model.manufacturerUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Visit manufacturer website (opens in a new tab)';
    details.append(link);
  }
});
