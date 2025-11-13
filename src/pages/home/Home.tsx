import Header from "@/components/ui/Header/Header";
import ChatBotFloat from "@/components/chatbot/ChatBot";
import { Outlet } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 ">
      <Header />
      <main>
        <Outlet />
      </main>
      <ChatBotFloat />
    </div>
  );
}
