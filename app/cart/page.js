import dynamic from "next/dynamic";
import ChatbotPopup from "../../components/ChatbotPopup";

const CartClient = dynamic(() => import("../../components/CartClient"), { ssr: false });

export default function CartPage() {
  return (
    <main className="min-h-screen bg-amber-50 px-8 py-16">
      <div className="max-w-5xl mx-auto">
        <CartClient />
      </div>
      <ChatbotPopup />
    </main>
  );
}
