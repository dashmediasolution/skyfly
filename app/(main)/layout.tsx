 import { Footer } from '@/components/main_components/Footer';
 import Navbar from '@/components/homePage/Navbar';
// import FlightSupportChatbot from '@/components/FlightSupportChatbot';
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#FFF5EB]/50">
      <Navbar /> 
      <main className="flex-grow ">
        {children}
         {/* <FlightSupportChatbot /> */}
      </main>
       <Footer />
    </div>
  );
}
