export const UserRole = Object.freeze({
  CUSTOMER: 'CUSTOMER',
  KITCHEN: 'KITCHEN',
  OWNER: 'OWNER',
});

export const OrderStatus = Object.freeze({
  PLACED: 'PLACED',
  ACCEPTED: 'ACCEPTED',
  PREPARING: 'PREPARING',
  READY: 'READY',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
});

export const PrepStage = Object.freeze({
  ON_STOVE: 'On Stove',
  PLATING: 'Plating',
});

export const PaymentMethod = Object.freeze({
  UPI: 'UPI',
  CARD: 'CARD',
  CASH: 'CASH',
});

export const IMAGES = Object.freeze({
  heroFeast:
    'https://lh3.googleusercontent.com/aida/ALJJyrDoEguCt-GZX-vUKnzJDKBur_Tbyn29mSybqFzs1Ooht8jcqZ7mLQYVxmot8il_34He4JqtQUOmnzSdQiIy9H2lOeOrMsBXJttmlsMPbvMlmx51jLZiLvvLkCWFu08ZQoGVLCSbgomg0vA99M0lhlZz5abQSqXeo-myPWnHY6WfOECTERpZRl4MGtWYZzZkk9JgqccRChgpH0p2uKRZaRuR0fNKcFaE0-ZKq7QAhw2CPyDw-d4nagdiS4QrbA',
  avatarCustomer:
    'https://lh3.googleusercontent.com/aida/ALJJyrD4ePEWUL-ZDD6JCLcKpN8Q7mDAQh58PUSW9vYjpR-sNI2ybYsyWNtqdrjfwjLOaUynHdkjUjG9NJSMB24hsQQmRccUW3tBEa9807LLjX9iNoWIbWjZNDR2WCkberbZtueiDkRWEF5ZyC6wS5gl1dszjps94gg_bOOErJLJ1HR0HMYUQCTQRVYsiBmonzzUrjWXGEYjcjB9Wu4YJ-sKqb35JkwqZAPyKCFo8FOwB6oofar2BBjP8hjJyps',
  avatarOwner:
    'https://lh3.googleusercontent.com/aida/ALJJyrDsQ2TfH38Nes46YOV_PrxIqYFF0YtmkxuE7QWlmYVlh9u7sm3rPF8JO9CO6bVwXoNNcZvBeiAGMkZ_lYjVQYGHhkWhmEPr62T3Dcr3rD_LIoypRvqH0pWCidyqwXUt9P7jEESy-KEjcdrM5ICaZdL7YhczjPcmfDZdrCzVwBcjCE2Wuyc3lHEUkFNJIBj73KCRfwL6q1qWtKQ80wMFacFdGvUL3xkBaza-pNr20PPCUltY0jpbeQ',
  dishBiryani:
    'https://lh3.googleusercontent.com/aida/ALJJyrDMSaelvk2ka-vK8BYor6pTyMe6A8xtKPZSZvPAhKSirz82l7JP9gYEmDiY0jkTDw0rV9ubjOoFHHTOxaQKUL3RDSn5lePPqQ1pZyaRq_KtNVpyJCx1p8gyzZmnhv8jb-UL6fIDSXy91cWaiTxX-WmKtlxpeynnYcLZd-BSVbpYyIqPCT-_uxr45wkh6Q_yxm74VSnov0yDRf0emuewtR6r6X1S_BNn0othE2_Ql_2DV4kpswqfdQ',
  dishDosa:
    'https://lh3.googleusercontent.com/aida/ALJJyrB9T8c_gllFL7vGP_Ta4p1cxR5FnaHkOh-V0H4o3BaIoob9NKyRt4yLtRNF7YMMbnsNmmEJn5Lu6SQbPV-ac7t6wFNH1ThZcnLcD50p0mnJ576TO8pxvYlp29mIHENg7uz6r4BCcJG412mheCy1CMU5c-8WrXKCIx0QDu1Oz--pVAmtO4MYgeWZT4GzIXhKI6AgIpXl8a7zxVQSPJafNA5UCGVekda9wcJaELk3YA-0v7uOgw',
  dishPaneer:
    'https://lh3.googleusercontent.com/aida/ALJJyrDnMmXzpuUednZNjvlefkE7hwdQw3vUuJOTNHaqJ94ut6QCC4_mPt9YZCup3Ms1FLRtaP3rRsMReAWvftxaQUYpJkPpH635abKnRaVjsoruzltm15WXpb2D5waclXNNEXWacqrTk8HNw0r59OVl5XfyfsXPYTeTicR1G1dPMi1QyL4H4yFxuXnc_k5zWbDZY84gpZEpFe_FDRKlhOvE-HybAE0rLxECsb9Maj3TlBh91w9xMU9Q',
  dishPizza:
    'https://lh3.googleusercontent.com/aida/ALJJyrDz83wO3RPKW9VScYWHK-Nfzl3aWEj7MZIIHBFoD3SCAaOi5IlAyAJR1DscpA9nUOGZfU1YaKfvmgQcvgrDDt5NorO0Jb35277Pr349aGwJ3w0jmVbd4g_cBc1HJxYnGoEqP5JcFUxa30CA7J126nNctq84xy9y36aiPDLrLQ_cyG-YA1nIwcGl9FKSmE3WsDObKLz8gZEQkj7KURWpewDQJnC6U6HFjAuHKMeIoZagCGSdqyM',
  dishBurger:
    'https://lh3.googleusercontent.com/aida/ALJJyrCAwE5kb8OC_-4QpXPBqBi8qiekhWNVA7FROeU4yAYxPKNUpLDBIcf8M0bu4PUGsN_uvOsgDXVLEG_9E-C7gktAfj6YYMpdjxWfNNlgkLM6uQ3E8IdRKtfFyG1IpgJg3Wi0BtNC3e2RMCPTOKhmLvXL0lqWHPcUg9A7ixckHFa8ssMmYq4t6LNzFhf2AUdK1c32x6PHjiojTdDA1YiDLOxBESCuwy9LFWpQlpEHliwUp9AVt-H9',
  dishFriedRice:
    'https://lh3.googleusercontent.com/aida/ALJJyrD64Jyraf82edRhCHmvMys4f7G5kIK52JEHeyDigtHElL0uEZdjHvyVQ4h57X7Waahvnh3Q9I6mL5Cu6prn61gfRU3VZDDHJa9LXRB2ht3K-B-QI6yAOGSMNZ_sSIoojTdV_bnBmaTINQwhU16np4yzixlCHqWP4Vls5dlzg8m13q1bv8GTlLu2Z2TVFL6TquYXHJKUHU797kShwVn6_-mBt6u_9_Q1S61Uc4-AKjn1ov_vC3YGYE_L-Bs',
});

export const DISH_IMAGE_PRESETS = [
  { label: 'Biryani', url: IMAGES.dishBiryani },
  { label: 'Masala Dosa', url: IMAGES.dishDosa },
  { label: 'Paneer Curry', url: IMAGES.dishPaneer },
  { label: 'Tandoori Pizza', url: IMAGES.dishPizza },
  { label: 'Crunch Burger', url: IMAGES.dishBurger },
  { label: 'Fried Rice', url: IMAGES.dishFriedRice },
];

// Deterministic local demo password digest (for client-only localStorage auth; no backend).
export function hashLocalPassword(raw) {
  const salted = `foodhub_local_v1::${String(raw)}`;
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i += 1) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fh1_${(4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)}`;
}

export const DEMO_PASSCODE = 'foodhub2026';

export const SEED_USERS = [
  {
    id: 'usr-customer-ananya',
    name: 'Ananya Verma',
    email: 'ananya.verma@foodhub.in',
    passwordHash: hashLocalPassword(DEMO_PASSCODE),
    role: UserRole.CUSTOMER,
    enabled: true,
    avatarUrl: IMAGES.avatarCustomer,
    createdAt: '2026-09-12T10:00:00Z',
  },
  {
    id: 'usr-kitchen-arjun',
    name: 'Chef Arjun Nair',
    email: 'arjun.kitchen@foodhub.in',
    passwordHash: hashLocalPassword(DEMO_PASSCODE),
    role: UserRole.KITCHEN,
    enabled: true,
    shiftLabel: 'Lunch Service',
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'usr-kitchen-kavita',
    name: 'Kavita Joshi',
    email: 'kavita.kitchen@foodhub.in',
    passwordHash: hashLocalPassword(DEMO_PASSCODE),
    role: UserRole.KITCHEN,
    enabled: true,
    shiftLabel: 'Evening Service',
    createdAt: '2026-08-18T08:00:00Z',
  },
  {
    id: 'usr-kitchen-deepak',
    name: 'Deepak Verma',
    email: 'deepak.kitchen@foodhub.in',
    passwordHash: hashLocalPassword(DEMO_PASSCODE),
    role: UserRole.KITCHEN,
    enabled: false,
    shiftLabel: 'Off Shift',
    createdAt: '2026-09-05T08:00:00Z',
  },
  {
    id: 'usr-owner-rohan',
    name: 'Rohan Kulkarni',
    email: 'rohan.owner@foodhub.in',
    passwordHash: hashLocalPassword(DEMO_PASSCODE),
    role: UserRole.OWNER,
    enabled: true,
    avatarUrl: IMAGES.avatarOwner,
    createdAt: '2026-06-01T08:00:00Z',
  },
];

export const SEED_CATEGORIES = [
  {
    id: 'cat-biryani',
    name: 'Biryani',
    description: 'Slow-cooked Hyderabadi and regional dum biryanis served with raita.',
    imageUrl: IMAGES.dishBiryani,
    active: true,
  },
  {
    id: 'cat-south-indian',
    name: 'South Indian',
    description: 'Crispy masala dosas, idlis, and fresh chutneys made daily.',
    imageUrl: IMAGES.dishDosa,
    active: true,
  },
  {
    id: 'cat-curries',
    name: 'Curries',
    description: 'Rich North Indian gravies including Paneer Butter Masala and Dal Makhani.',
    imageUrl: IMAGES.dishPaneer,
    active: true,
  },
  {
    id: 'cat-pizza',
    name: 'Pizza',
    description: 'Hand-stretched wood-fired pizzas with bold tandoori and artisan toppings.',
    imageUrl: IMAGES.dishPizza,
    active: true,
  },
  {
    id: 'cat-burgers',
    name: 'Burgers',
    description: 'Crispy spiced fillets and house patties served on toasted brioche buns.',
    imageUrl: IMAGES.dishBurger,
    active: true,
  },
  {
    id: 'cat-fried-rice',
    name: 'Fried Rice',
    description: 'High-flame wok-tossed Indo-Asian rice bowls with house sauces.',
    imageUrl: IMAGES.dishFriedRice,
    active: true,
  },
  {
    id: 'cat-desserts',
    name: 'Desserts',
    description: 'Traditional Gulab Jamun, Rasmalai, and Kulfi specials.',
    imageUrl: IMAGES.dishPaneer,
    active: false,
  },
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-biryani',
    name: 'Hyderabadi Dum Biryani',
    description:
      'Aromatic basmati rice slow-cooked with saffron, mint, and tender spiced chicken, served with raita.',
    shortDescription:
      'Saffron-infused basmati rice layered with spiced chicken, mint, and crispy onions.',
    price: 15.99,
    category: 'Biryani',
    imageUrl: IMAGES.dishBiryani,
    available: true,
    rating: 4.9,
    reviewCount: 240,
    section: 'popular',
  },
  {
    id: 'prod-dosa',
    name: 'Crispy Masala Dosa',
    description:
      'Golden fermented rice crepe filled with spiced potato masala, coconut chutney, and hot sambar.',
    shortDescription:
      'Golden rice-lentil crepe stuffed with spiced potato masala, coconut chutney, and sambar.',
    price: 11.49,
    category: 'South Indian',
    imageUrl: IMAGES.dishDosa,
    available: true,
    rating: 4.8,
    reviewCount: 185,
    section: 'popular',
  },
  {
    id: 'prod-paneer',
    name: 'Paneer Butter Masala',
    description:
      'Soft cottage cheese cubes simmered in a velvety tomato-cashew gravy finished with butter and fenugreek.',
    shortDescription:
      'Fresh paneer cubes simmered in rich tomato-cashew butter gravy with aromatic spices.',
    price: 14.25,
    category: 'Curries',
    imageUrl: IMAGES.dishPaneer,
    available: true,
    rating: 4.9,
    reviewCount: 312,
    section: 'popular',
  },
  {
    id: 'prod-pizza',
    name: 'Tandoori Paneer Pizza',
    description:
      'Hand-stretched blistered crust topped with smoky tandoori paneer, red onions, and fresh mozzarella.',
    shortDescription:
      'Wood-fired crust topped with smoky tandoori paneer, roasted peppers, and mozzarella.',
    price: 16.5,
    category: 'Pizza',
    imageUrl: IMAGES.dishPizza,
    available: true,
    rating: 4.7,
    reviewCount: 128,
    section: 'recommended',
  },
  {
    id: 'prod-burger',
    name: 'Masala Crunch Burger',
    description:
      'Buttermilk-fried spiced chicken fillet, aged cheddar, mint mayo, and seasoned fries on toasted brioche.',
    shortDescription:
      'Crispy spiced chicken fillet with cheddar, mint mayo, and seasoned fries on brioche.',
    price: 12.99,
    category: 'Burgers',
    imageUrl: IMAGES.dishBurger,
    available: true,
    rating: 4.8,
    reviewCount: 164,
    section: 'recommended',
  },
  {
    id: 'prod-fried-rice',
    name: 'Schezwan Wok Fried Rice',
    description:
      'High-flame wok-tossed rice with roasted garlic, crunchy vegetables, scallions, and house chili oil.',
    shortDescription:
      'Wok-tossed aromatic rice with roasted garlic, crisp veggies, and house Schezwan chili oil.',
    price: 11.99,
    category: 'Fried Rice',
    imageUrl: IMAGES.dishFriedRice,
    available: false,
    rating: 4.7,
    reviewCount: 142,
    section: 'recommended',
  },
];

export const SEED_CART_ANANYA = [
  { productId: 'prod-biryani', quantity: 1 },
  { productId: 'prod-dosa', quantity: 1 },
  { productId: 'prod-paneer', quantity: 1 },
];

export const SEED_ADDRESSES_ANANYA = [
  {
    key: 'home',
    label: 'Home',
    recipientName: 'Ananya Verma',
    phone: '+91 98765 43210',
    street: '42 Indiranagar 100 Feet Road, Apt 4B',
    city: 'Bengaluru',
    state: 'Karnataka',
    pin: '560038',
    instructions: '',
  },
  {
    key: 'office',
    label: 'Office',
    recipientName: 'Ananya Verma',
    phone: '+91 98765 43210',
    street: 'Level 5, Prestige Tech Park, Outer Ring Rd',
    city: 'Bengaluru',
    state: 'Karnataka',
    pin: '560103',
    instructions: '',
  },
];

export const SEED_ORDERS = [
  {
    id: 'ord-2054',
    orderNumber: '#FH-2054',
    customerId: 'usr-guest-neha',
    customerName: 'Neha Kapoor',
    items: [
      { productId: 'prod-dosa', name: 'Crispy Masala Dosa', price: 11.49, quantity: 2 },
      { productId: 'side-coffee', name: 'Filter Coffee', price: 3.5, quantity: 1 },
    ],
    subtotal: 26.48,
    discount: 0,
    deliveryFee: 2.99,
    tax: 1.32,
    total: 30.79,
    address: {
      recipientName: 'Neha Kapoor',
      phone: '+91 98450 22109',
      street: '14 HSR Layout Sector 2, 19th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560102',
    },
    shortAddress: '14 HSR Layout Sector 2',
    paymentMethod: PaymentMethod.UPI,
    status: OrderStatus.ACCEPTED,
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '12:24 PM',
    placedFullLabel: 'Dec 17, 12:24 PM',
    isToday: true,
    timestamps: {
      placedAt: '12:24 PM',
      acceptedAt: '12:25 PM',
    },
  },
  {
    id: 'ord-2053',
    orderNumber: '#FH-2053',
    customerId: 'usr-guest-meera',
    customerName: 'Meera Krishnan',
    items: [
      { productId: 'prod-biryani', name: 'Hyderabadi Dum Biryani', price: 15.99, quantity: 1 },
      { productId: 'prod-paneer', name: 'Paneer Butter Masala', price: 14.25, quantity: 1 },
    ],
    subtotal: 30.24,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    total: 30.24,
    address: {
      recipientName: 'Meera Krishnan',
      phone: '+91 98801 77432',
      street: '18 Koramangala 4th Block, 80 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560034',
    },
    shortAddress: '18 Koramangala 4th Block',
    paymentMethod: PaymentMethod.CARD,
    status: OrderStatus.PLACED,
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '12:24 PM',
    placedFullLabel: 'Dec 17, 12:24 PM',
    isToday: true,
    timestamps: {
      placedAt: '12:24 PM',
    },
  },
  {
    id: 'ord-2052',
    orderNumber: '#FH-2052',
    customerId: 'usr-guest-vikram',
    customerName: 'Vikram Mehta',
    items: [
      { productId: 'prod-biryani', name: 'Hyderabadi Dum Biryani', price: 15.99, quantity: 2 },
      { productId: 'side-naan', name: 'Garlic Naan', price: 0, quantity: 1 },
    ],
    subtotal: 31.98,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    total: 31.98,
    address: {
      recipientName: 'Vikram Mehta',
      phone: '+91 99002 65120',
      street: '9 Whitefield Main Road, Palm Meadows',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560066',
    },
    shortAddress: '9 Whitefield Main Road',
    paymentMethod: PaymentMethod.UPI,
    status: OrderStatus.ACCEPTED,
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '12:22 PM',
    placedFullLabel: 'Dec 17, 12:22 PM',
    isToday: true,
    timestamps: {
      placedAt: '12:22 PM',
      acceptedAt: '12:23 PM',
    },
  },
  {
    id: 'ord-2051',
    orderNumber: '#FH-2051',
    customerId: 'usr-customer-ananya',
    customerName: 'Ananya Verma',
    items: [
      { productId: 'prod-biryani', name: 'Hyderabadi Dum Biryani', price: 15.99, quantity: 1 },
      { productId: 'prod-dosa', name: 'Crispy Masala Dosa', price: 11.49, quantity: 1 },
      { productId: 'prod-paneer', name: 'Paneer Butter Masala', price: 14.25, quantity: 1 },
    ],
    subtotal: 41.73,
    discount: 0,
    deliveryFee: 2.99,
    tax: 2.09,
    total: 46.81,
    address: {
      recipientName: 'Ananya Verma',
      phone: '+91 98765 43210',
      street: '42 Indiranagar 100 Feet Road, Apt 4B',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560038',
      instructions: 'Ring the bell twice.',
    },
    shortAddress: '42 Indiranagar 100 Ft Rd',
    paymentMethod: PaymentMethod.UPI,
    status: OrderStatus.PREPARING,
    prepStage: PrepStage.ON_STOVE,
    estimatedArrival: '12:48 PM',
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '12:18 PM',
    placedFullLabel: 'Dec 17, 12:18 PM',
    isToday: true,
    timestamps: {
      placedAt: '12:18 PM',
      acceptedAt: '12:20 PM',
      preparingAt: 'In kitchen now',
    },
  },
  {
    id: 'ord-2050',
    orderNumber: '#FH-2050',
    customerId: 'usr-guest-siddharth',
    customerName: 'Siddharth Rao',
    items: [
      { productId: 'prod-pizza', name: 'Tandoori Paneer Pizza', price: 16.5, quantity: 1 },
      { productId: 'prod-burger', name: 'Masala Crunch Burger', price: 12.99, quantity: 1 },
    ],
    subtotal: 29.49,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    total: 29.49,
    address: {
      recipientName: 'Siddharth Rao',
      phone: '+91 97410 33890',
      street: '72 Jayanagar 3rd Block, 11th Main',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560011',
    },
    shortAddress: '72 Jayanagar 3rd Block',
    paymentMethod: PaymentMethod.CARD,
    status: OrderStatus.READY,
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '11:58 AM',
    placedFullLabel: 'Dec 17, 11:58 AM',
    isToday: true,
    timestamps: {
      placedAt: '11:58 AM',
      acceptedAt: '12:00 PM',
      preparingAt: '12:03 PM',
      readyAt: '12:21 PM',
    },
  },
  {
    id: 'ord-2049',
    orderNumber: '#FH-2049',
    customerId: 'usr-guest-kabir',
    customerName: 'Kabir Sharma',
    items: [
      { productId: 'prod-burger', name: 'Masala Crunch Burger', price: 12.99, quantity: 2 },
      { productId: 'prod-fried-rice', name: 'Schezwan Fried Rice', price: 11.99, quantity: 1 },
    ],
    subtotal: 37.97,
    discount: 0,
    deliveryFee: 2.99,
    tax: 1.9,
    total: 42.86,
    address: {
      recipientName: 'Kabir Sharma',
      phone: '+91 96112 88214',
      street: '5 MG Road Residency Tower, Suite 902',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560001',
    },
    shortAddress: '5 MG Road Residency Tower',
    paymentMethod: PaymentMethod.CASH,
    status: OrderStatus.PREPARING,
    prepStage: PrepStage.PLATING,
    placedDateLabel: 'Dec 17, 2026',
    placedTimeLabel: '12:09 PM',
    placedFullLabel: 'Dec 17, 12:09 PM',
    isToday: true,
    timestamps: {
      placedAt: '12:09 PM',
      acceptedAt: '12:11 PM',
      preparingAt: '12:14 PM',
    },
  },
  {
    id: 'ord-2044',
    orderNumber: '#FH-2044',
    customerId: 'usr-customer-ananya',
    customerName: 'Ananya Verma',
    items: [
      { productId: 'prod-fried-rice', name: 'Schezwan Wok Fried Rice', price: 11.99, quantity: 2 },
    ],
    subtotal: 23.98,
    discount: 0,
    deliveryFee: 0,
    tax: 0,
    total: 23.98,
    address: {
      recipientName: 'Ananya Verma',
      phone: '+91 98765 43210',
      street: '42 Indiranagar 100 Feet Road, Apt 4B',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560038',
    },
    shortAddress: '42 Indiranagar 100 Ft Rd',
    paymentMethod: PaymentMethod.UPI,
    status: OrderStatus.REJECTED,
    rejectionReason:
      "Schezwan Wok Fried Rice sold out for today's lunch service. A full refund of $23.98 has been initiated.",
    placedDateLabel: 'Dec 15, 2026',
    placedTimeLabel: '1:12 PM',
    placedFullLabel: 'Dec 15, 1:12 PM',
    isToday: false,
    timestamps: {
      placedAt: '1:12 PM',
      rejectedAt: '1:15 PM',
    },
  },
  {
    id: 'ord-2031',
    orderNumber: '#FH-2031',
    customerId: 'usr-customer-ananya',
    customerName: 'Ananya Verma',
    items: [
      { productId: 'prod-pizza', name: 'Tandoori Paneer Pizza', price: 16.5, quantity: 1 },
      { productId: 'prod-burger', name: 'Masala Crunch Burger', price: 12.99, quantity: 1 },
    ],
    subtotal: 29.49,
    discount: 0,
    deliveryFee: 1.49,
    tax: 1.47,
    total: 32.45,
    address: {
      recipientName: 'Ananya Verma',
      phone: '+91 98765 43210',
      street: 'Level 5, Prestige Tech Park, Outer Ring Rd',
      city: 'Bengaluru',
      state: 'Karnataka',
      pin: '560103',
    },
    shortAddress: 'Prestige Tech Park, Outer Ring Rd',
    paymentMethod: PaymentMethod.CARD,
    status: OrderStatus.COMPLETED,
    placedDateLabel: 'Dec 11, 2026',
    placedTimeLabel: '7:42 PM',
    placedFullLabel: 'Dec 11, 7:42 PM',
    isToday: false,
    timestamps: {
      placedAt: '7:42 PM',
      acceptedAt: '7:44 PM',
      preparingAt: '7:48 PM',
      readyAt: '8:06 PM',
      completedAt: '8:22 PM',
    },
  },
];

export const SEED_SETTINGS = {
  restaurantName: 'FoodHub Kitchens',
  tagline: 'Freshly prepared, delivered with care.',
  supportPhone: '+91 80 4123 9800',
  address: '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
  deliveryFee: 2.99,
  taxRatePercent: 5,
  promoCode: 'FOODHUB10',
  promoDiscountPercent: 10,
  acceptingOrders: true,
  defaultEtaMinutes: '25–30 minutes',
};

export const SEED_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'New order #FH-2053',
    message: 'Meera Krishnan placed an order ($30.24) awaiting review.',
    timeLabel: '1 min ago',
    read: false,
    orderId: 'ord-2053',
  },
  {
    id: 'notif-2',
    title: 'Order #FH-2050 ready',
    message: 'Kitchen marked Siddharth Rao’s order ready for pickup.',
    timeLabel: '4 min ago',
    read: false,
    orderId: 'ord-2050',
  },
  {
    id: 'notif-3',
    title: 'Order #FH-2051 in progress',
    message: 'Chef Arjun Nair started preparing Ananya Verma’s order.',
    timeLabel: '7 min ago',
    read: true,
    orderId: 'ord-2051',
  },
];

export const BASELINE_KPI = {
  historicalTotalOrders: 3842 - SEED_ORDERS.length,
  historicalTodayOrders: 148 - SEED_ORDERS.filter((o) => o.isToday).length,
  historicalRevenue:
    68490 -
    SEED_ORDERS.filter((o) => o.status !== OrderStatus.REJECTED).reduce((s, o) => s + o.total, 0),
};

export const BASELINE_WEEKLY_SALES = [
  { day: 'Mon', revenue: 1290, orders: 42, tone: 'soft' },
  { day: 'Tue', revenue: 1580, orders: 51, tone: 'soft' },
  { day: 'Wed', revenue: 1430, orders: 47, tone: 'soft' },
  { day: 'Thu', revenue: 1870, orders: 61, tone: 'orange' },
  { day: 'Fri', revenue: 2180, orders: 72, tone: 'primary' },
  { day: 'Sat', revenue: 2310, orders: 78, tone: 'primary' },
  { day: 'Sun', revenue: 1820, orders: 59, tone: 'orange' },
];

export const BASELINE_POPULAR_COUNTS = {
  'Hyderabadi Dum Biryani': 34,
  'Paneer Butter Masala': 26,
  'Crispy Masala Dosa': 21,
  'Tandoori Paneer Pizza': 19,
};

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createInitialState() {
  return deepClone({
    version: 1,
    users: SEED_USERS,
    currentUserId: 'usr-customer-ananya',
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    orders: SEED_ORDERS,
    cartsByUser: {
      'usr-customer-ananya': SEED_CART_ANANYA,
    },
    savedAddressesByUser: {
      'usr-customer-ananya': SEED_ADDRESSES_ANANYA,
    },
    settings: SEED_SETTINGS,
    notifications: SEED_NOTIFICATIONS,
    nextOrderSeq: 2055,
  });
}
