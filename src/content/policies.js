// src/content/policies.js
// Text for the policy pages. EDIT HERE: one place, plain strings.
//
// IMPORTANT: this wording only restates what the storefront already promises (free delivery,
// 7-day returns, verified sellers, COD/UPI/card payments). Refund timelines, courier names,
// company legal name/address and data-protection clauses are NOT included because they are
// business facts. Have the owner/legal adviser review and extend this text before launch.

export const POLICIES = {
  shipping: {
    title: 'Shipping & delivery',
    eyebrow: 'Help',
    intro: 'How your order reaches you.',
    sections: [
      {
        heading: 'Delivery charges',
        body: ['Delivery is free on every order.'],
      },
      {
        heading: 'Estimated delivery date',
        body: [
          'Enter your pincode on any product page to see whether we deliver to you and an estimated delivery date before you order.',
        ],
      },
      {
        heading: 'Orders from different sellers',
        body: [
          'LA Style is a marketplace of independent sellers. If your cart has items from more than one seller, they may be delivered separately.',
        ],
      },
      {
        heading: 'Tracking your order',
        body: ['Sign in and open Orders to see the status of every order you have placed.'],
      },
    ],
  },
  returns: {
    title: 'Returns & refunds',
    eyebrow: 'Help',
    intro: 'Changed your mind or something is not right? We have a 7-day returns policy.',
    sections: [
      {
        heading: 'Return window',
        body: ['You can return an item within 7 days of receiving it.'],
      },
      {
        heading: 'How to start a return',
        body: [
          'Use the contact form and include your order number and the item you want to return. We will reply with the next steps.',
        ],
      },
      {
        heading: 'Refunds',
        body: [
          'Once your return is approved, we will tell you how and when your refund will be processed.',
        ],
      },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    eyebrow: 'Company',
    intro: 'What we collect and why.',
    sections: [
      {
        heading: 'Information we collect',
        body: [
          'Your account details (such as your email address), delivery addresses, order history, wishlist, and any messages you send us through the contact form.',
        ],
      },
      {
        heading: 'How we use it',
        body: [
          'To create and secure your account, process and deliver your orders, show your order and wishlist history, and reply to your messages.',
        ],
      },
      {
        heading: 'Information stored on your device',
        body: [
          'We store your sign-in session and display preferences (such as light or dark mode) in your browser so the site works as you expect.',
        ],
      },
      {
        heading: 'Questions or requests',
        body: ['If you have a question about your information, please contact us through the contact form.'],
      },
    ],
  },
  terms: {
    title: 'Terms of service',
    eyebrow: 'Company',
    intro: 'The basics of using LA Style.',
    sections: [
      {
        heading: 'About LA Style',
        body: [
          'LA Style is a marketplace that connects independent sellers with shoppers. Every seller is verified before their products go live.',
        ],
      },
      {
        heading: 'Prices and availability',
        body: [
          'Prices are shown in Indian rupees (₹). Products are subject to availability, and stock shown on a product page is updated as orders are placed.',
        ],
      },
      {
        heading: 'Your account',
        body: ['You are responsible for keeping your sign-in details safe and for activity on your account.'],
      },
      {
        heading: 'Returns',
        body: ['Returns are handled as described in our Returns & refunds page.'],
      },
    ],
  },
};

export const POLICY_SLUGS = Object.keys(POLICIES);
