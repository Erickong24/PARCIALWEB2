import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const DashboardLayout = ({ role = 'client' }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-light overflow-hidden">
      <Sidebar role={role} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col w-full lg:pl-64 overflow-hidden">
        {/* Top Header for mobile/tablet */}
        <header className="h-16 bg-white border-b border-gray-light flex items-center justify-between px-4 lg:hidden">
          <div className="flex items-center gap-2 text-primary font-bold">
            <i className="bi bi-dribbble text-secondary"></i>
            <span>SportReserve</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-dark hover:text-primary focus:outline-none"
          >
            <i className="bi bi-list text-2xl"></i>
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
