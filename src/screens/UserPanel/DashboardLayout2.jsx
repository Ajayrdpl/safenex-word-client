import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import bgImage from '/bg.webp'; 
import Sidebar from '../../components/Screen/UserPanel/Sidebar';
import Header3 from '../../components/Screen/UserPanel/Header3';
import PendingPaymentNotice from '../../components/Screen/UserPanel/PendingPaymentNotice';
import Breadcrumb from '../../components/Screen/UserPanel/BreadCrumb';
import ThailandTripModal from '../../components/Global/ThailandTripModal';

const DashboardLayout2 = () => {
    // State to manage the sidebar's visibility on mobile
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [showTripModal, setShowTripModal] = useState(false);
    const role = useSelector((state) => state?.isLoggedUser?.role);
    const userId = useSelector((state) => state?.isLoggedUser?.userId);

    // Show Thailand Trip popup automatically after User Panel login / entry (wait briefly if SweetAlert is active)
    useEffect(() => {
        if (String(role || '').toUpperCase() !== 'USER') return undefined;

        let cancelled = false;
        let openTimer = null;

        const checkAndOpen = () => {
            if (cancelled) return;
            const swalOpen = Boolean(document.querySelector('.swal2-container'));
            if (swalOpen) {
                openTimer = setTimeout(checkAndOpen, 250);
                return;
            }
            setShowTripModal(true);
        };

        openTimer = setTimeout(checkAndOpen, 350);

        return () => {
            cancelled = true;
            if (openTimer) clearTimeout(openTimer);
        };
    }, [role, userId]);

    return (
        <div
            style={{ '--bg-image-url': `url(${bgImage})` }}
            className="bg-rich-black text-hero-primary flex h-[100dvh] min-h-screen overflow-hidden main-bg-image"
        >
            <ThailandTripModal
                open={showTripModal}
                onClose={() => setShowTripModal(false)}
                variant="user"
            />
            <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div 
                onClick={() => setSidebarOpen(false)}
                className={`fixed inset-0 bg-rich-black/60 z-20 lg:hidden ${isSidebarOpen ? 'block' : 'hidden'}`}
            ></div>

            <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
                <div className="px-3 sm:px-6 shrink-0">
                    <Header3 onMenuClick={() => setSidebarOpen(true)} />
                    <Breadcrumb />
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 sm:px-6 pb-8">
                    <PendingPaymentNotice />
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout2;