export const seoPages = [
  {
    path: '/',
    title: 'Sant Complex | Shops and Commercial Spaces in Jandiala Manjki',
    description: 'Explore Sant Complex on Goraya Road, Jandiala Manjki. Browse local businesses, commercial spaces for rent, directions, and contact details.',
  },
  {
    path: '/about',
    title: 'About Sant Complex | Goraya Road, Jandiala Manjki',
    description: 'Learn about Sant Complex, a commercial hub on Goraya Road in Jandiala Manjki, Punjab, with local businesses and retail and office spaces.',
  },
  {
    path: '/businesses',
    title: 'Business Directory | Sant Complex, Jandiala Manjki',
    description: 'Browse businesses at Sant Complex in Jandiala Manjki. Search local shops and services by name, category, floor, or unit.',
  },
  {
    path: '/contact',
    title: 'Contact Sant Complex | Leasing and Enquiries',
    description: 'Contact Sant Complex on Goraya Road, Jandiala Manjki, about leasing a commercial unit, property management, or general enquiries.',
  },
  {
    path: '/location',
    title: 'Location and Directions | Sant Complex, Jandiala Manjki',
    description: 'Get directions to Sant Complex on Goraya Road, Jandiala Manjki, Punjab. View the map, address, and visitor information.',
  },
  {
    path: '/spaces',
    title: 'Commercial Spaces for Rent | Sant Complex, Jandiala Manjki',
    description: 'View commercial shops and office spaces listed for rent at Sant Complex, Goraya Road, Jandiala Manjki. Check unit details and enquire.',
  },
] as const;

export const pageTitles: Record<string, string> = {
  ...Object.fromEntries(seoPages.map(({ path, title }) => [path, title])),
  '/login': 'Admin Portal | Sant Complex',
  '/admin': 'Admin Portal | Sant Complex',
  '/admin/businesses': 'Manage Businesses | Sant Complex',
  '/admin/spaces': 'Manage Spaces | Sant Complex',
  '/admin/enquiries': 'Customer Enquiries | Sant Complex',
};

export const pageDescriptions: Record<string, string> = {
  ...Object.fromEntries(seoPages.map(({ path, description }) => [path, description])),
};
