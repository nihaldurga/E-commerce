import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsappButton from "@/components/WhatsappButton";
import CartDrawer from "@/components/CartDrawer";
import StoreProviders from "@/components/providers/StoreProviders";

export const metadata = {
  title: "Sri Durga Traders",
  description: "Construction Materials & Painting Solutions",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">
        <StoreProviders>
          <Navbar />
          <main>{children}</main>
          <CartDrawer />
          <WhatsappButton />
          <Footer />
        </StoreProviders>
      </body>
    </html>
  );
}
