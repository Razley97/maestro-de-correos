'use client';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import NotificationForm from '@/components/NotificationForm';
import { useSearchParams } from 'next/navigation';

const HomePage = () => {
  const searchParams = useSearchParams();
  const patent = searchParams.get('patent');
  return (
    <>
      <div className="flex flex-col min-h-screen overflow-x-hidden">
        <div className="flex-grow">
          <Header />
          <main className="grid grid-cols-12">
            <div className="col-start-1 px-4 sm:px-0 sm:col-start-4 sm:col-span-6 col-span-12 mt-14">
              <NotificationForm patent={patent} />
            </div>
          </main>
        </div>
        <Footer />
      </div>
    </>
  );
};

export default HomePage;
