
export const wedding = {
  bride: 'LakshmiPrabha M',
  groom: 'ArunKumar G',

  muhurtham: '2027-02-11T07:45:00+05:30',

  story: 'Two families, one cup of filter coffee, and a conversation that never quite ended.',

  ceremony: {
    name: 'Sri Valli deivanai samethe sri murugan thirukovil.',
    city: 'Hosur',
    time: '11 February 2027, 7:45 am - 8.30 am',
    address: 'Sri Valli deivanai samethe sri murugan thirukovil, Brindavan nagar, Hosur, Tamil Nadu'
  },

  reception: {
    name: 'Ashwin Mahal',
    city: 'Hosur',
    time: '12 February 2027, 7 pm onwards',
    address: 'Ashwin Mahal, Golden Enclave Road, Near Nexa Car Showroom, Hosur, Tamil Nadu'
  }
}

export const mapsUrl = (venue) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.address)}`
