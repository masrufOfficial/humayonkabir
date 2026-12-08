import type { Metadata } from 'next';
import { Hind_Siliguri, Noto_Sans_Bengali, Inter } from 'next/font/google';
import './globals.css';

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-bengali',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://bonparapouroshava.com'),
  title: 'হুমায়ুন কবীর | মেয়র প্রার্থী - বনপাড়া পৌরসভা',
  description: 'চলো একসাথে গড়ি বনপাড়া পৌরসভা — একটি পরিচ্ছন্ন, পরিকল্পিত, নাগরিকবান্ধব ও উন্নয়নমুখী বনপাড়া গড়ার প্রত্যয়ে মো: হুমায়ুন কবীর।',
  keywords: [
    'হুমায়ুন কবীর',
    'বনপাড়া পৌরসভা',
    'মেয়র প্রার্থী বনপাড়া',
    'বনপাড়া নির্বাচন',
    'Humayon Kabir',
    'Bonpara Pourashava',
    'Mayor Candidate Bonpara'
  ],
  authors: [{ name: 'হুমায়ুন কবীর নির্বাচনি মিডিয়া সেল' }],
  openGraph: {
    title: 'হুমায়ুন কবীর | মেয়র প্রার্থী, বনপাড়া পৌরসভা',
    description: 'চলো একসাথে গড়ি বনপাড়া পৌরসভা — জনসম্পৃক্ততা, স্বচ্ছতা এবং দায়িত্বশীল পৌরসেবার অঙ্গীকার।',
    url: 'https://humayonkabir.com',
    siteName: 'হুমায়ুন কবীর নির্বাচনি প্রচারণা',
    images: [
      {
        url: '/images/humayonkabir.png',
        width: 1200,
        height: 630,
        alt: 'হুমায়ুন কবীর - মেয়র প্রার্থী, বনপাড়া পৌরসভা',
      },
    ],
    locale: 'bn_BD',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'হুমায়ুন কবীর | মেয়র প্রার্থী, বনপাড়া পৌরসভা',
    description: 'চলো একসাথে গড়ি বনপাড়া পৌরসভা — জনসম্পৃক্ততা, স্বচ্ছতা এবং দায়িত্বশীল পৌরসেবার অঙ্গীকার।',
    images: ['/images/humayonkabir.png'],
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${notoSansBengali.variable} ${inter.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#003B24" />
      </head>
      <body className="font-heading bg-[#F5F8F4] text-[#173B2A] antialiased selection:bg-[#D71920] selection:text-white">
        {children}
      </body>
    </html>
  );
}
