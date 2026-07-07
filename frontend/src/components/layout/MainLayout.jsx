import React from 'react'; 
import Navbar from './Navbar';
import Footer from './Footer';

const MainLayout = ({children}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FD]">
      <Navbar />
      <main className="flex-1 flex flex-col w-full pb-24">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;