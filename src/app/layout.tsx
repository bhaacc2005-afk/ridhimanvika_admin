import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Employee Management Portal | M/S Ridhimanvika Enterprises",
    template: "%s | M/S Ridhimanvika Enterprises",
  },
  description:
    "Enterprise workforce, attendance, leave, site deployment, and compliance management portal for M/S Ridhimanvika Enterprises.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F5F6F7] text-[#343A40] antialiased">
        {children}
      </body>
    </html>
  );
}
