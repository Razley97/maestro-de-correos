import HeaderBackgroundImage from '/public/Header/background.png';
import LogoImage from '/public/Header/logo.png';
import Image from 'next/image';

const Header = () => {
  //Header with background image containing an image using tailwindcss and next/image
  return (
    <header className="relative">
      <Image
        className="bg-contain"
        src={HeaderBackgroundImage}
        alt="Background image"
        fill
        priority
      />
      <div className="relative h-44 grid grid-cols-12">
        <div className="col-start-2 col-span-8 mt-8">
          <a href={process.env.NEXT_PUBLIC_PSS_FRONT_URL}>
            <Image
              src={LogoImage}
              alt="Logo"
              width={100}
              height={100}
              className="w-auto"
            />
          </a>

          <a href={process.env.NEXT_PUBLIC_PSS_FRONT_URL}>
            <h1 className="text-primary text-lg sm:text-4xl font-bold mt-10">
              Portal de Siniestros y Seguros{' '}
              <span className="text-white font-light">/ Aviso de robo</span>
            </h1>
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;
