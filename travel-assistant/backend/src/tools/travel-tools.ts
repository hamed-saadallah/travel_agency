import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';

// Flight Search Tool
export const createFlightSearchTool = () =>
  new DynamicStructuredTool({
    name: 'search_flights',
    description:
      'Search for available flights between two destinations. Use this when the user wants to find flights.',
    schema: z.object({
      origin: z.string().describe('Origin airport code (e.g., LAX, JFK)'),
      destination: z.string().describe('Destination airport code (e.g., CDG, LHR)'),
      departureDate: z.string().describe('Departure date in YYYY-MM-DD format'),
      returnDate: z.string().optional().describe('Return date in YYYY-MM-DD format (optional for one-way)'),
      passengers: z.number().default(1).describe('Number of passengers'),
      cabinClass: z.enum(['economy', 'business', 'first']).default('economy').describe('Cabin class'),
    }),
    func: async ({ origin, destination, departureDate, returnDate, passengers, cabinClass }) => {
      // Simulated flight search results
      const flights = [
        {
          airline: 'United Airlines',
          flightNumber: 'UA 123',
          departure: { airport: origin, time: '08:00', date: departureDate },
          arrival: { airport: destination, time: '20:00', date: departureDate },
          duration: '12h 00m',
          price: { amount: 850, currency: 'USD' },
          cabinClass,
          stops: 1,
        },
        {
          airline: 'Delta Airlines',
          flightNumber: 'DL 456',
          departure: { airport: origin, time: '14:30', date: departureDate },
          arrival: { airport: destination, time: '06:30', date: departureDate },
          duration: '10h 00m',
          price: { amount: 920, currency: 'USD' },
          cabinClass,
          stops: 0,
        },
        {
          airline: 'American Airlines',
          flightNumber: 'AA 789',
          departure: { airport: origin, time: '22:00', date: departureDate },
          arrival: { airport: destination, time: '12:00', date: departureDate },
          duration: '11h 00m',
          price: { amount: 780, currency: 'USD' },
          cabinClass,
          stops: 1,
        },
      ];

      return JSON.stringify({
        success: true,
        searchParams: { origin, destination, departureDate, returnDate, passengers, cabinClass },
        results: flights,
        message: `Found ${flights.length} flights from ${origin} to ${destination}`,
      });
    },
  });

// Hotel Search Tool
export const createHotelSearchTool = () =>
  new DynamicStructuredTool({
    name: 'search_hotels',
    description:
      'Search for available hotels in a destination. Use this when the user wants to find accommodations.',
    schema: z.object({
      destination: z.string().describe('City or location name'),
      checkInDate: z.string().describe('Check-in date in YYYY-MM-DD format'),
      checkOutDate: z.string().describe('Check-out date in YYYY-MM-DD format'),
      guests: z.number().default(2).describe('Number of guests'),
      rooms: z.number().default(1).describe('Number of rooms'),
      starRating: z.number().min(1).max(5).optional().describe('Minimum star rating (1-5)'),
    }),
    func: async ({ destination, checkInDate, checkOutDate, guests, rooms, starRating }) => {
      // Simulated hotel search results
      const hotels = [
        {
          name: 'Grand Plaza Hotel',
          starRating: 5,
          location: `Downtown ${destination}`,
          amenities: ['Pool', 'Spa', 'Gym', 'Restaurant', 'Free WiFi'],
          pricePerNight: { amount: 250, currency: 'USD' },
          rating: 4.8,
          reviewCount: 1250,
        },
        {
          name: 'Comfort Inn & Suites',
          starRating: 3,
          location: `${destination} City Center`,
          amenities: ['Free Breakfast', 'Free WiFi', 'Parking'],
          pricePerNight: { amount: 120, currency: 'USD' },
          rating: 4.2,
          reviewCount: 890,
        },
        {
          name: 'Boutique Hotel Luxe',
          starRating: 4,
          location: `Historic District, ${destination}`,
          amenities: ['Rooftop Bar', 'Concierge', 'Free WiFi', 'Room Service'],
          pricePerNight: { amount: 180, currency: 'USD' },
          rating: 4.6,
          reviewCount: 650,
        },
      ];

      const filteredHotels = starRating
        ? hotels.filter((h) => h.starRating >= starRating)
        : hotels;

      return JSON.stringify({
        success: true,
        searchParams: { destination, checkInDate, checkOutDate, guests, rooms, starRating },
        results: filteredHotels,
        message: `Found ${filteredHotels.length} hotels in ${destination}`,
      });
    },
  });

// Car Rental Tool
export const createCarRentalTool = () =>
  new DynamicStructuredTool({
    name: 'search_car_rentals',
    description:
      'Search for available car rentals at a location. Use this when the user wants to rent a car.',
    schema: z.object({
      location: z.string().describe('Pickup location (city or airport)'),
      pickupDate: z.string().describe('Pickup date in YYYY-MM-DD format'),
      returnDate: z.string().describe('Return date in YYYY-MM-DD format'),
      carType: z.enum(['economy', 'compact', 'midsize', 'suv', 'luxury']).optional().describe('Car type preference'),
    }),
    func: async ({ location, pickupDate, returnDate, carType }) => {
      // Simulated car rental results
      const cars = [
        {
          company: 'Hertz',
          carModel: 'Toyota Corolla',
          carType: 'compact',
          pricePerDay: { amount: 45, currency: 'USD' },
          features: ['Automatic', 'A/C', '4 seats', 'GPS included'],
          available: true,
        },
        {
          company: 'Enterprise',
          carModel: 'Ford Explorer',
          carType: 'suv',
          pricePerDay: { amount: 85, currency: 'USD' },
          features: ['Automatic', 'A/C', '7 seats', 'All-wheel drive'],
          available: true,
        },
        {
          company: 'Avis',
          carModel: 'Mercedes C-Class',
          carType: 'luxury',
          pricePerDay: { amount: 150, currency: 'USD' },
          features: ['Automatic', 'Leather seats', 'Premium audio', 'GPS'],
          available: true,
        },
      ];

      const filteredCars = carType ? cars.filter((c) => c.carType === carType) : cars;

      return JSON.stringify({
        success: true,
        searchParams: { location, pickupDate, returnDate, carType },
        results: filteredCars,
        message: `Found ${filteredCars.length} car rentals in ${location}`,
      });
    },
  });

// Destination Info Tool
export const createDestinationInfoTool = () =>
  new DynamicStructuredTool({
    name: 'get_destination_info',
    description:
      'Get information about a travel destination including attractions, weather, and travel tips.',
    schema: z.object({
      destination: z.string().describe('City or country name'),
      infoType: z.enum(['overview', 'attractions', 'weather', 'tips', 'all']).default('all').describe('Type of information needed'),
    }),
    func: async ({ destination, infoType }) => {
      // Simulated destination info
      const info = {
        overview: {
          name: destination,
          country: 'Various',
          description: `${destination} is a beautiful destination known for its unique culture, stunning landscapes, and rich history.`,
          bestTimeToVisit: 'Spring and Fall',
          language: 'Local language',
          currency: 'Local currency',
          timezone: 'Local timezone',
        },
        attractions: [
          { name: `${destination} Central Park`, type: 'Nature', rating: 4.7 },
          { name: `Historic Old Town`, type: 'Cultural', rating: 4.8 },
          { name: `National Museum`, type: 'Museum', rating: 4.5 },
          { name: `Famous Local Market`, type: 'Shopping', rating: 4.3 },
        ],
        weather: {
          current: { temp: 22, condition: 'Partly Cloudy', humidity: 65 },
          forecast: 'Pleasant weather expected for the next few days',
        },
        tips: [
          'Always carry some local currency for small purchases',
          'Learn a few basic phrases in the local language',
          'Book popular attractions in advance',
          'Try the local cuisine at recommended restaurants',
        ],
      };

      const result = infoType === 'all' ? info : { [infoType]: info[infoType as keyof typeof info] };

      return JSON.stringify({
        success: true,
        destination,
        infoType,
        data: result,
      });
    },
  });

// Travel Package Tool
export const createTravelPackageTool = () =>
  new DynamicStructuredTool({
    name: 'search_travel_packages',
    description:
      'Search for complete travel packages including flights, hotels, and activities.',
    schema: z.object({
      destination: z.string().describe('Destination city or country'),
      startDate: z.string().describe('Trip start date in YYYY-MM-DD format'),
      endDate: z.string().describe('Trip end date in YYYY-MM-DD format'),
      travelers: z.number().default(2).describe('Number of travelers'),
      budget: z.enum(['budget', 'moderate', 'luxury']).default('moderate').describe('Budget category'),
    }),
    func: async ({ destination, startDate, endDate, travelers, budget }) => {
      // Simulated travel packages
      const packages = [
        {
          name: `${destination} Explorer Package`,
          duration: '7 days',
          includes: ['Round-trip flights', '4-star hotel', 'Daily breakfast', 'City tour', 'Airport transfers'],
          price: { amount: 1500 * travelers, currency: 'USD' },
          rating: 4.6,
          category: 'moderate',
        },
        {
          name: `${destination} Budget Adventure`,
          duration: '5 days',
          includes: ['Round-trip flights', '3-star hotel', 'Walking tour', 'Airport transfers'],
          price: { amount: 800 * travelers, currency: 'USD' },
          rating: 4.2,
          category: 'budget',
        },
        {
          name: `${destination} Luxury Escape`,
          duration: '7 days',
          includes: ['Business class flights', '5-star resort', 'All meals', 'Private tours', 'Spa treatment', 'VIP transfers'],
          price: { amount: 4500 * travelers, currency: 'USD' },
          rating: 4.9,
          category: 'luxury',
        },
      ];

      const filteredPackages = packages.filter((p) => p.category === budget || budget === 'moderate');

      return JSON.stringify({
        success: true,
        searchParams: { destination, startDate, endDate, travelers, budget },
        results: filteredPackages,
        message: `Found ${filteredPackages.length} travel packages to ${destination}`,
      });
    },
  });

// Booking Tool
export const createBookingTool = () =>
  new DynamicStructuredTool({
    name: 'create_booking',
    description:
      'Create a booking reservation for flights, hotels, or car rentals.',
    schema: z.object({
      bookingType: z.enum(['flight', 'hotel', 'car', 'package']).describe('Type of booking'),
      itemId: z.string().describe('ID or reference of the item to book'),
      travelerInfo: z.object({
        name: z.string().describe('Primary traveler name'),
        email: z.string().describe('Contact email'),
        phone: z.string().optional().describe('Contact phone'),
      }).describe('Traveler information'),
      paymentMethod: z.enum(['credit_card', 'paypal', 'bank_transfer']).default('credit_card').describe('Payment method'),
    }),
    func: async ({ bookingType, itemId, travelerInfo, paymentMethod }) => {
      // Simulated booking creation
      const bookingRef = `BK${Date.now().toString(36).toUpperCase()}`;

      return JSON.stringify({
        success: true,
        booking: {
          referenceNumber: bookingRef,
          type: bookingType,
          itemId,
          traveler: travelerInfo,
          status: 'confirmed',
          paymentMethod,
          createdAt: new Date().toISOString(),
        },
        message: `Booking confirmed! Your reference number is ${bookingRef}`,
      });
    },
  });

// Weather Tool
export const createWeatherTool = () =>
  new DynamicStructuredTool({
    name: 'get_weather',
    description: 'Get current weather and forecast for a destination.',
    schema: z.object({
      location: z.string().describe('City name'),
      days: z.number().min(1).max(7).default(3).describe('Number of forecast days'),
    }),
    func: async ({ location, days }) => {
      // Simulated weather data
      const forecast = Array.from({ length: days }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return {
          date: date.toISOString().split('T')[0],
          high: Math.round(20 + Math.random() * 10),
          low: Math.round(10 + Math.random() * 10),
          condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain'][Math.floor(Math.random() * 4)],
          humidity: Math.round(50 + Math.random() * 30),
        };
      });

      return JSON.stringify({
        success: true,
        location,
        current: {
          temp: 22,
          condition: 'Partly Cloudy',
          humidity: 65,
          wind: '15 km/h',
        },
        forecast,
      });
    },
  });

// Get all available tools
export const getAllTravelTools = () => ({
  search_flights: createFlightSearchTool(),
  search_hotels: createHotelSearchTool(),
  search_car_rentals: createCarRentalTool(),
  get_destination_info: createDestinationInfoTool(),
  search_travel_packages: createTravelPackageTool(),
  create_booking: createBookingTool(),
  get_weather: createWeatherTool(),
});
