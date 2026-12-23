import { isValidPinCode } from '../utils/validators';

const SERVICEABLE_PINS = {
  '400001': { city: 'Mumbai', state: 'Maharashtra', days: 2, express: true, cod: true },
  '400050': { city: 'Mumbai (Bandra)', state: 'Maharashtra', days: 2, express: true, cod: true },
  '110001': { city: 'New Delhi', state: 'Delhi', days: 2, express: true, cod: true },
  '560001': { city: 'Bengaluru', state: 'Karnataka', days: 2, express: true, cod: true },
  '560034': { city: 'Bengaluru (Koramangala)', state: 'Karnataka', days: 1, express: true, cod: true },
  '500001': { city: 'Hyderabad', state: 'Telangana', days: 2, express: true, cod: true },
  '500081': { city: 'Hyderabad (HITEC City)', state: 'Telangana', days: 2, express: true, cod: true },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', days: 2, express: true, cod: true },
  '411001': { city: 'Pune', state: 'Maharashtra', days: 2, express: true, cod: true },
  '700001': { city: 'Kolkata', state: 'West Bengal', days: 3, express: true, cod: true },
  '380001': { city: 'Ahmedabad', state: 'Gujarat', days: 3, express: false, cod: true },
  '302001': { city: 'Jaipur', state: 'Rajasthan', days: 3, express: false, cod: true },
  '226001': { city: 'Lucknow', state: 'Uttar Pradesh', days: 3, express: false, cod: true },
  '160017': { city: 'Chandigarh', state: 'Chandigarh', days: 3, express: false, cod: true },
  '682001': { city: 'Kochi', state: 'Kerala', days: 4, express: false, cod: true },
  '452001': { city: 'Indore', state: 'Madhya Pradesh', days: 3, express: false, cod: true },
  '395001': { city: 'Surat', state: 'Gujarat', days: 3, express: false, cod: true },
  '440001': { city: 'Nagpur', state: 'Maharashtra', days: 3, express: false, cod: true },
  '201301': { city: 'Noida', state: 'Uttar Pradesh', days: 2, express: true, cod: true },
  '122001': { city: 'Gurugram', state: 'Haryana', days: 2, express: true, cod: true },
};

const STATE_BY_PREFIX = {
  '1': 'Delhi / NCR & North India',
  '2': 'Uttar Pradesh / Uttarakhand',
  '3': 'Rajasthan / Gujarat',
  '4': 'Maharashtra / Goa / MP',
  '5': 'Karnataka / Telangana / AP',
  '6': 'Tamil Nadu / Kerala',
  '7': 'West Bengal / Odisha / East',
  '8': 'Bihar / Jharkhand',
};

const NON_SERVICEABLE_SAMPLE = new Set(['799999', '999999', '199999']);

function addDaysFormatted(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export const deliveryService = {
  checkPinCode(pinCode) {
    const clean = String(pinCode || '').trim();
    if (!isValidPinCode(clean)) {
      return {
        serviceable: false,
        pinCode: clean,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      };
    }

    if (NON_SERVICEABLE_SAMPLE.has(clean)) {
      return {
        serviceable: false,
        pinCode: clean,
        message: `Delivery is currently unavailable for PIN ${clean}.`,
      };
    }

    const exact = SERVICEABLE_PINS[clean];
    const days = exact ? exact.days : 4;
    const expressAvailable = exact ? exact.express : ['1', '4', '5', '6'].includes(clean[0]);
    const city = exact ? exact.city : `Zone ${clean.slice(0, 3)}`;
    const state = exact ? exact.state : STATE_BY_PREFIX[clean[0]] || 'India';

    return {
      serviceable: true,
      pinCode: clean,
      city,
      state,
      standardDays: days,
      standardDate: addDaysFormatted(days),
      expressAvailable,
      expressDate: expressAvailable ? addDaysFormatted(Math.max(1, days - 1)) : null,
      codAvailable: exact ? exact.cod : true,
      message: `Estimated delivery by ${addDaysFormatted(days)} to ${city} (${clean}) · Simulated logistics`,
    };
  },

  getPresetLocations() {
    return Object.entries(SERVICEABLE_PINS)
      .slice(0, 8)
      .map(([pin, info]) => ({ pinCode: pin, ...info }));
  },
};
