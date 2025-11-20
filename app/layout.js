// app/layout.js
import "../styles/global.css";                // đường dẫn tương đối đến styles
import Navbar from "../components/Navbar";    // bỏ .js là được
import Footer from "../components/Footer";
import ChatbotPopup from "../components/ChatbotPopup";;

export const metadata = {
  title: "Handmade Soap Shop",
  description: "Natural handmade soap - crafted with love",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-amber-50 text-gray-800">
        <Navbar />
        <main className="min-h-screen px-6 py-10">{children}</main>
        <Footer />
        <ChatbotPopup />
      </body>
    </html>
  );
}
