export const companyInfo = {
  name: "Ridhimanvika Enterprises",
  registeredName: "M/S RIDHIMANVIKA ENTERPRISES",
  shortBrand: "M/S Ridhimanvika Enterprises",
  address: {
    full: "H.No. 7-3-169, Gangamma Nilayam, Thirumala Garden, Bandlaguda, Rajendranagar, Ranga Reddy, Telangana, India",
    line1: "H.No. 7-3-169, Gangamma Nilayam",
    line2: "Thirumala Garden, Bandlaguda",
    line3: "Rajendranagar, Ranga Reddy",
    state: "Telangana",
    country: "India",
  },
  phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || "+91 96768 98930",
  email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || "ridhimanvikaenterprises@gmail.com",
};
